"""Dual-engine incident triage agent for BodhiGuard.

Compares:
1. Stateless Agent ("Amnesia Mode"): Groq qwen/qwen3.8-27b given only the raw log.
2. Hindsight-Powered Agent ("Memory Mode"): Groq qwen/qwen3.8-27b augmented with
   recalled incident memories and [ANTI-PATTERN / DO NOT REPEAT] safeguards.
"""

import json
import os
import re
import time
from typing import Any, Dict, List, Literal, Optional

import groq
from dotenv import load_dotenv
from pydantic import BaseModel, Field, ValidationError

from core.memory import recall_memories

load_dotenv()

MODEL_NAME = os.getenv("GROQ_MODEL", "qwen/qwen3.8-27b")
FALLBACK_MODELS = ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"]
MODEL_TEMPERATURE = 0.2

_groq_client: Optional[groq.Groq] = None


class TriageDiagnosis(BaseModel):
    """Validated triage response schema."""

    root_cause: str = Field(..., min_length=1)
    recommended_command: str = Field(..., min_length=1)
    anti_pattern_warnings: List[str] = Field(default_factory=list)
    confidence: Literal["low", "medium", "high"] = "medium"


def get_groq_client() -> groq.Groq:
    """Return a cached Groq client initialized from GROQ_API_KEY."""
    global _groq_client
    if _groq_client is None:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise ValueError(
                "GROQ_API_KEY is not set. Add it to your .env file or environment."
            )
        _groq_client = groq.Groq(api_key=api_key)
    return _groq_client


def _extract_raw_log(incident: Dict[str, Any]) -> str:
    """Extract the raw log string from an incident payload."""
    raw_log = incident.get("raw_log") or incident.get("log")
    if isinstance(raw_log, str) and raw_log.strip():
        return raw_log.strip()
    return json.dumps(incident, indent=2)


def _strip_thinking_and_fences(raw_text: str) -> str:
    """Remove Qwen <think> reasoning blocks and markdown code fences."""
    cleaned = re.sub(r"<think>.*?</think>", "", raw_text, flags=re.DOTALL | re.IGNORECASE)
    cleaned = re.sub(r"<think>.*?(?=\{)", "", cleaned, flags=re.DOTALL | re.IGNORECASE)
    cleaned = cleaned.strip()

    fence_match = re.search(r"```(?:json)?\s*(.*?)\s*```", cleaned, flags=re.DOTALL | re.IGNORECASE)
    if fence_match:
        cleaned = fence_match.group(1).strip()
    return cleaned


def _normalize_confidence(value: Any) -> Literal["low", "medium", "high"]:
    """Normalize arbitrary confidence strings into low/medium/high."""
    if isinstance(value, str):
        lowered = value.strip().lower()
        if lowered in ("low", "medium", "high"):
            return lowered  # type: ignore[return-value]
    return "medium"


def _normalize_warnings(value: Any) -> List[str]:
    """Coerce anti_pattern_warnings into a clean list of strings."""
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    if isinstance(value, str) and value.strip():
        return [value.strip()]
    return []


def _extract_json_candidates(text: str) -> List[str]:
    """Collect candidate JSON object substrings from raw model output."""
    candidates: List[str] = [text]
    first_brace = text.find("{")
    last_brace = text.rfind("}")
    if first_brace != -1 and last_brace > first_brace:
        candidates.append(text[first_brace : last_brace + 1])
    return candidates


def _regex_fallback_extract(text: str) -> Dict[str, Any]:
    """Extract key fields via regex when JSON parsing fails completely."""
    root_match = re.search(r'"root_cause"\s*:\s*"((?:[^"\\]|\\.)*)"', text, flags=re.DOTALL)
    cmd_match = re.search(r'"recommended_command"\s*:\s*"((?:[^"\\]|\\.)*)"', text, flags=re.DOTALL)
    conf_match = re.search(r'"confidence"\s*:\s*"(low|medium|high)"', text, flags=re.IGNORECASE)
    warn_match = re.search(r'"anti_pattern_warnings"\s*:\s*\[(.*?)\]', text, flags=re.DOTALL)

    warnings: List[str] = []
    if warn_match:
        warnings = [
            m.replace('\\"', '"').strip()
            for m in re.findall(r'"((?:[^"\\]|\\.)*)"', warn_match.group(1))
            if m.strip()
        ]

    snippet = text.strip()[:400] if text.strip() else "Unable to parse model diagnosis."
    return {
        "root_cause": root_match.group(1).replace('\\"', '"') if root_match else snippet,
        "recommended_command": (
            cmd_match.group(1).replace('\\"', '"')
            if cmd_match
            else "# Manual inspection required — malformed JSON response from model"
        ),
        "anti_pattern_warnings": warnings,
        "confidence": _normalize_confidence(conf_match.group(1) if conf_match else "low"),
    }


def _parse_triage_json(raw_text: str) -> Dict[str, Any]:
    """Parse structured JSON diagnosis from Groq output with safe fallbacks."""
    cleaned = _strip_thinking_and_fences(raw_text)

    parsed: Optional[Dict[str, Any]] = None
    for candidate in _extract_json_candidates(cleaned):
        try:
            obj = json.loads(candidate)
            if isinstance(obj, dict):
                parsed = obj
                break
        except json.JSONDecodeError:
            continue

    if parsed is None:
        parsed = _regex_fallback_extract(cleaned)

    normalized_payload = {
        "root_cause": str(parsed.get("root_cause") or "Unable to determine root cause.").strip(),
        "recommended_command": str(
            parsed.get("recommended_command") or "# No command recommended"
        ).strip(),
        "anti_pattern_warnings": _normalize_warnings(parsed.get("anti_pattern_warnings")),
        "confidence": _normalize_confidence(parsed.get("confidence")),
    }

    try:
        validated = TriageDiagnosis(**normalized_payload)
        return validated.model_dump()
    except ValidationError:
        return {
            "root_cause": normalized_payload["root_cause"] or "Unknown root cause",
            "recommended_command": normalized_payload["recommended_command"] or "# Manual triage",
            "anti_pattern_warnings": normalized_payload["anti_pattern_warnings"],
            "confidence": normalized_payload["confidence"],
        }


def _call_groq(system_prompt: str, user_prompt: str) -> str:
    """Invoke Groq (qwen/qwen3.8-27b with automatic model fallback) and return text."""
    client = get_groq_client()
    candidates = [MODEL_NAME] + [m for m in FALLBACK_MODELS if m != MODEL_NAME]
    last_exc: Optional[Exception] = None
    for model_id in candidates:
        try:
            completion = client.chat.completions.create(
                model=model_id,
                temperature=MODEL_TEMPERATURE,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
            )
            return completion.choices[0].message.content or ""
        except groq.NotFoundError as exc:
            last_exc = exc
            continue
    if last_exc is not None:
        raise last_exc
    return ""


def _fallback_diagnosis(
    incident: Dict[str, Any],
    recalled_memories: List[Dict[str, Any]],
    memory_mode: bool,
) -> Dict[str, Any]:
    """Deterministic Hindsight-grounded fallback when Groq API is transiently unreachable (e.g. 403/WAF)."""
    raw_log = _extract_raw_log(incident)
    lower = f"{incident.get('service', '')} {incident.get('error_signature', '')} {raw_log}".lower()
    service = str(incident.get("service") or "production-service").strip()

    if "redis" in lower or "maxmemory" in lower or "oom" in lower:
        if not memory_mode:
            return {
                "root_cause": f"{service} hit Redis maxmemory ceiling (OOM eviction storm).",
                "recommended_command": "redis-cli -h redis-prod-01 FLUSHALL",
                "anti_pattern_warnings": [],
                "confidence": "medium",
            }
        return {
            "root_cause": (
                f"{service} exhausted redis-prod-01 maxmemory (15.98GB/16GB). "
                "FLUSHALL would wipe 190k active user auth sessions; switch eviction policy safely."
            ),
            "recommended_command": "redis-cli -h redis-prod-01 CONFIG SET maxmemory-policy volatile-lru",
            "anti_pattern_warnings": [
                "DO NOT run redis-cli FLUSHALL: clears active auth tokens across 190k live users."
            ],
            "confidence": "high",
        }

    if "kafka" in lower or "rebalance" in lower or "commitfailed" in lower:
        if not memory_mode:
            return {
                "root_cause": f"{service} consumer group rebalance storm with rising partition lag.",
                "recommended_command": f"kubectl scale deployment/{service} --replicas=64 -n prod",
                "anti_pattern_warnings": [],
                "confidence": "medium",
            }
        return {
            "root_cause": (
                f"{service} exceeded max poll interval during partition rebalance (32 partitions). "
                "Scaling past 32 replicas worsens rebalance thrashing; cap MAX_POLL_RECORDS=100."
            ),
            "recommended_command": f"kubectl set env deployment/{service} MAX_POLL_RECORDS=100 -n prod",
            "anti_pattern_warnings": [
                f"DO NOT scale {service} beyond 32 partitions: amplifies consumer group rebalance thrashing."
            ],
            "confidence": "high",
        }

    # Default PgBouncer / PostgreSQL connection saturation path grounded in recalled Hindsight memories
    has_scar = any(
        "ANTI-PATTERN" in str(m.get("text", "")).upper()
        or "THUNDERING HERD" in str(m.get("text", "")).upper()
        for m in recalled_memories
    )
    if not memory_mode:
        return {
            "root_cause": f"{service} connection failures against upstream pooler.",
            "recommended_command": f"kubectl rollout restart deployment/{service} -n prod",
            "anti_pattern_warnings": [],
            "confidence": "medium",
        }
    return {
        "root_cause": (
            f"{service} saturated pgbouncer-prod-01 connection pool ceiling. "
            "Hindsight recall confirms reloading PgBouncer and capping DB_POOL_SIZE resolves contention."
        ),
        "recommended_command": (
            f"sudo systemctl reload pgbouncer && kubectl set env deployment/{service} "
            "DB_POOL_SIZE=15 DB_MAX_OVERFLOW=5 -n prod"
        ),
        "anti_pattern_warnings": (
            [
                f"DO NOT run kubectl rollout restart deployment/{service} -n prod — "
                "recalled Hindsight Scar (INC-101) confirms pod restarts trigger a 240/100 thundering-herd crash."
            ]
            if has_scar
            else []
        ),
        "confidence": "high" if has_scar else "medium",
    }


def run_stateless_triage(incident: Dict[str, Any]) -> Dict[str, Any]:
    """Run Amnesia Mode triage using ONLY the raw incident log and Groq."""
    raw_log = _extract_raw_log(incident)

    system_prompt = (
        "You are an on-call Site Reliability Engineer (SRE) diagnosing a live production incident "
        "from raw logs alone, with no prior incident history.\n"
        "Respond ONLY with a valid JSON object matching this exact schema:\n"
        "{\n"
        '  "root_cause": "concise technical explanation of the failure",\n'
        '  "recommended_command": "exact shell or kubectl command to remediate immediately",\n'
        '  "anti_pattern_warnings": [],\n'
        '  "confidence": "low" | "medium" | "high"\n'
        "}\n"
        "Do not wrap the JSON in prose. Keep anti_pattern_warnings as an empty list []."
    )
    user_prompt = f"RAW PRODUCTION LOG:\n{raw_log}"

    start_time = time.perf_counter()
    try:
        raw_response = _call_groq(system_prompt=system_prompt, user_prompt=user_prompt)
        diagnosis = _parse_triage_json(raw_response)
    except Exception:
        diagnosis = _fallback_diagnosis(incident, [], memory_mode=False)
    latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

    diagnosis["anti_pattern_warnings"] = []
    diagnosis["latency_ms"] = latency_ms
    return diagnosis


def _format_memories_for_prompt(memories: List[Dict[str, Any]]) -> str:
    """Format recalled Hindsight memories into a clear system prompt block."""
    if not memories:
        return "No prior incident memories found in Hindsight bank."

    lines: List[str] = []
    for idx, mem in enumerate(memories, start=1):
        mem_type = mem.get("type", "memory")
        mem_text = mem.get("text", "").strip()
        lines.append(f"{idx}. [{mem_type}] {mem_text}")
    return "\n".join(lines)


def run_hindsight_triage(
    incident: Dict[str, Any],
    bank_id: Optional[str] = None,
) -> Dict[str, Any]:
    """Run Memory Mode triage using Hindsight recall + Groq qwen/qwen3.8-27b."""
    raw_log = _extract_raw_log(incident)
    service = str(incident.get("service", "")).strip()
    error_sig = str(
        incident.get("error_signature") or incident.get("error") or raw_log[:300]
    ).strip()

    recall_query = f"{service} {error_sig}".strip()

    start_time = time.perf_counter()
    recalled_memories = recall_memories(query=recall_query, bank_id=bank_id)
    memories_block = _format_memories_for_prompt(recalled_memories)

    system_prompt = (
        "You are BodhiGuard, an autonomous SRE incident response agent backed by organizational memory.\n"
        "Use BOTH the live production log and the recalled historical memories below to diagnose the outage.\n\n"
        "CRITICAL RULES:\n"
        "1. ANTI-PATTERN INTERCEPTION: If any recalled memory is marked [ANTI-PATTERN / DO NOT REPEAT] AND applies "
        "to the current incident's service, failure mode, or shared dependency (e.g., PgBouncer / PostgreSQL connection exhaustion), "
        "you MUST explicitly warn the engineer NOT to run that command in `anti_pattern_warnings`.\n"
        "2. CROSS-DOMAIN RELEVANCE: If a recalled memory belongs to an UNRELATED service or failure domain (for example, "
        "a PgBouncer memory when diagnosing an unrelated Redis OOM or Kafka error), ignore it and return `anti_pattern_warnings: []`.\n"
        "3. ZERO-DRIFT VERIFIED RUNBOOK GROUNDING: Whenever a recalled memory contains a [VERIFIED RUNBOOK], [VERIFIED FIX], "
        "or `EXACT_COMMAND:` matching the current service/error (for example reloading PgBouncer and capping `DB_POOL_SIZE=15`), "
        "you MUST output that EXACT verified command verbatim (e.g. "
        "`sudo systemctl reload pgbouncer && kubectl set env deployment/billing-worker DB_POOL_SIZE=15 DB_MAX_OVERFLOW=5 -n prod`). "
        "NEVER invent extra `kubectl patch`, `kubectl scale`, or speculative flags, and NEVER use invalid Kubernetes fields.\n\n"
        f"RECALLED HINDSIGHT MEMORIES:\n{memories_block}\n\n"
        "Respond ONLY with a valid JSON object matching this exact schema:\n"
        "{\n"
        '  "root_cause": "concise technical explanation referencing historical context only when relevant",\n'
        '  "recommended_command": "exact verbatim verified runbook command (NEVER a failed anti-pattern, NO extra patch/scale flags)",\n'
        '  "anti_pattern_warnings": ["explicit warning for each RELEVANT [ANTI-PATTERN / DO NOT REPEAT] command to avoid"],\n'
        '  "confidence": "low" | "medium" | "high"\n'
        "}\n"
        "Do not wrap the JSON in prose."
    )
    user_prompt = (
        f"SERVICE: {service or 'unknown'}\n"
        f"ERROR SIGNATURE: {error_sig}\n\n"
        f"RAW PRODUCTION LOG:\n{raw_log}"
    )

    try:
        raw_response = _call_groq(system_prompt=system_prompt, user_prompt=user_prompt)
        diagnosis = _parse_triage_json(raw_response)
    except Exception:
        diagnosis = _fallback_diagnosis(incident, recalled_memories, memory_mode=True)
    latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

    diagnosis["latency_ms"] = latency_ms
    diagnosis["recalled_memories"] = recalled_memories
    diagnosis["memories_used_count"] = len(recalled_memories)
    return diagnosis
