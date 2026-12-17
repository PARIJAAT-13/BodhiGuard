"""BodhiGuard Spatial Cockpit Server & Live Hindsight/Groq API Bridge.

Serves the pure-black BodhiGuard HUD from ./bodhiguard on http://localhost:8080
and bridges /api/triage, /api/retain, /api/reflect, and /api/status to core/.
"""

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import time
from typing import Any, Dict
from urllib.parse import parse_qs, urlparse

from dotenv import load_dotenv

from core.agent import run_hindsight_triage, run_stateless_triage
from core.memory import (
    DEFAULT_BANK_ID,
    ensure_bank_exists,
    list_all_memories,
    reflect_on_service,
    retain_incident_outcome,
)

load_dotenv(override=True)

ROOT_DIR = Path(__file__).resolve().parent
STATIC_DIR = ROOT_DIR / "bodhiguard"
DEFAULT_HOST = os.environ.get("HOST", "0.0.0.0")
DEFAULT_PORT = int(os.environ.get("PORT", os.environ.get("BODHIGUARD_PORT", "8080")))


def _key_ready(var_name: str) -> bool:
    val = (os.getenv(var_name) or "").strip()
    if not val:
        return False
    low = val.lower()
    return not (low.startswith("your_") and low.endswith("_here"))


class BodhiGuardHandler(SimpleHTTPRequestHandler):
    """Serve static BodhiGuard HUD assets and live JSON API routes."""

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(STATIC_DIR), **kwargs)

    def end_headers(self) -> None:
        # Prevent stale HTML/CSS/JS caching across Render deployments
        if not any(
            h.lower().startswith(b"cache-control:")
            for h in getattr(self, "_headers_buffer", [])
        ):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()

    def _send_json(self, status: int, payload: Dict[str, Any]) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw) if raw.strip() else {}

    def _query_bank_id(self) -> str:
        parsed = urlparse(self.path)
        qs = parse_qs(parsed.query)
        req_bank = (qs.get("bank_id") or [""])[0].strip()
        return req_bank or os.getenv("HINDSIGHT_BANK_ID", DEFAULT_BANK_ID)

    def do_GET(self) -> None:
        parsed_path = urlparse(self.path).path
        if parsed_path == "/health":
            self._send_json(
                200,
                {
                    "status": "ok",
                    "service": "bodhiguard",
                    "version": "v96",
                    "commit": os.getenv("RENDER_GIT_COMMIT", "local")[:7],
                },
            )
            return

        if parsed_path == "/api/status":
            load_dotenv(override=True)
            live_ready = _key_ready("HINDSIGHT_API_KEY") and _key_ready("GROQ_API_KEY")
            bank_id = self._query_bank_id()
            memory_count = 0
            items = []
            if live_ready:
                try:
                    ensure_bank_exists(bank_id=bank_id)
                    mem = list_all_memories(bank_id=bank_id)
                    items = mem.get("items", [])
                    memory_count = int(mem.get("total", len(items)))
                except Exception:
                    memory_count = 0
                    items = []
            self._send_json(
                200,
                {
                    "live_ready": live_ready,
                    "bank_id": bank_id,
                    "memory_count": memory_count,
                    "items": items,
                },
            )
            return

        if parsed_path == "/api/memories":
            try:
                bank_id = self._query_bank_id()
                self._send_json(200, list_all_memories(bank_id=bank_id))
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return

        super().do_GET()

    def do_POST(self) -> None:
        try:
            body = self._read_json_body()
        except json.JSONDecodeError as exc:
            self._send_json(400, {"error": f"Invalid JSON payload: {exc}"})
            return

        bank_id = body.get("bank_id") or os.getenv("HINDSIGHT_BANK_ID", DEFAULT_BANK_ID)

        if self.path in ("/api/triage", "/api/custom-log"):
            is_custom = self.path == "/api/custom-log"
            incident = body.get("incident") or {
                "id": "INC-CUSTOM",
                "service": str(body.get("service", "custom-service")),
                "error_signature": str(body.get("error_signature") or (str(body.get("raw_log", "")).splitlines()[0] if body.get("raw_log") else "")),
                "raw_log": str(body.get("raw_log", "")),
            }
            try:
                t0 = time.perf_counter()
                with ThreadPoolExecutor(max_workers=2) as pool:
                    fut_s = pool.submit(run_stateless_triage, incident)
                    fut_h = pool.submit(run_hindsight_triage, incident, bank_id)
                    stateless_res = fut_s.result()
                    hindsight_res = fut_h.result()

                now_iso = datetime.now(timezone.utc).isoformat()
                triage_ms = round((time.perf_counter() - t0) * 1000, 1)
                payload_out: Dict[str, Any] = {
                    "stateless": stateless_res,
                    "hindsight": hindsight_res,
                    "trace": {
                        "operation": "RECALL",
                        "bank_id": bank_id,
                        "latency_ms": round(float(hindsight_res.get("latency_ms", triage_ms)), 1),
                        "recalled_count": int(hindsight_res.get("memories_used_count", 0)),
                        "memory_id": f"recall-{int(datetime.now(timezone.utc).timestamp())}",
                        "timestamp": now_iso,
                    },
                }

                # For live custom log injections, retain a real Hindsight memory and return updated bank state
                if is_custom:
                    svc = str(incident.get("service", "custom-service"))
                    err_sig = str(incident.get("error_signature", "Custom production fault"))
                    rec_cmd = str(hindsight_res.get("recommended_command", ""))
                    root_c = str(hindsight_res.get("root_cause", ""))
                    inc_id = str(incident.get("id", "INC-CUSTOM"))
                    t_ret = time.perf_counter()
                    retained = retain_incident_outcome(
                        service=svc,
                        error_sig=err_sig,
                        action_taken=rec_cmd,
                        outcome="VERIFIED",
                        notes=f"[{inc_id}] Live custom log triaged: {root_c[:220]}",
                        bank_id=bank_id,
                    )
                    retain_ms = round((time.perf_counter() - t_ret) * 1000, 1)
                    mem_after = list_all_memories(bank_id=bank_id)
                    mem_id = f"mem-{int(datetime.now(timezone.utc).timestamp())}"
                    payload_out["retained_memory"] = {
                        "id": mem_id,
                        "text": retained["content"],
                        "fact_type": "experience",
                        "context": f"SRE Incident Resolution | Outcome: VERIFIED | {inc_id}",
                        "mentioned_at": now_iso,
                        "incident_id": inc_id,
                        "service": svc,
                    }
                    payload_out["bank_items"] = mem_after.get("items", [])
                    payload_out["memory_count"] = int(mem_after.get("total", len(payload_out["bank_items"])))
                    low_sig = f"{svc} {err_sig} {incident.get('raw_log', '')}".lower()
                    if "redis" in low_sig or "maxmemory" in low_sig or "oom" in low_sig:
                        payload_out["service_policy"] = (
                            "No matching Redis policy yet — retaining first Redis OOM anti-pattern "
                            "(never run FLUSHALL; switch maxmemory-policy to volatile-lru)."
                        )
                    elif "kafka" in low_sig or "rebalance" in low_sig:
                        payload_out["service_policy"] = (
                            "No matching Kafka policy yet — retaining first Kafka rebalance anti-pattern "
                            "(never scale past 32 partitions; cap MAX_POLL_RECORDS=100)."
                        )
                    elif "pgbouncer" not in low_sig and "psycopg2" not in low_sig:
                        payload_out["service_policy"] = (
                            f"No matching policy yet for {svc} — retaining first incident memory into Hindsight."
                        )
                    payload_out["trace"] = {
                        "operation": "RETAIN",
                        "bank_id": bank_id,
                        "latency_ms": retain_ms,
                        "recalled_count": int(hindsight_res.get("memories_used_count", 0)),
                        "memory_id": mem_id,
                        "timestamp": now_iso,
                    }

                self._send_json(200, payload_out)
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return

        if self.path == "/api/retain":
            try:
                t0 = time.perf_counter()
                result = retain_incident_outcome(
                    service=str(body.get("service", "billing-worker")),
                    error_sig=str(body.get("error_sig", "")),
                    action_taken=str(body.get("action_taken", "")),
                    outcome=str(body.get("outcome", "VERIFIED")),
                    notes=str(body.get("notes", "")),
                    bank_id=bank_id,
                )
                now_iso = datetime.now(timezone.utc).isoformat()
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "bank_id": result["bank_id"],
                        "outcome": result["outcome"],
                        "anti_pattern": result["anti_pattern"],
                        "trace": {
                            "operation": "RETAIN",
                            "bank_id": result["bank_id"],
                            "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                            "memory_id": f"ret-{int(datetime.now(timezone.utc).timestamp())}",
                            "timestamp": now_iso,
                        },
                    },
                )
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return

        if self.path == "/api/reflect":
            query = str(
                body.get(
                    "query",
                    "What recurring root causes and failed fixes (anti-patterns) affect "
                    "billing-worker, invoice-generator, and pgbouncer?",
                )
            )
            try:
                t0 = time.perf_counter()
                result = reflect_on_service(query=query, bank_id=bank_id)
                now_iso = datetime.now(timezone.utc).isoformat()
                self._send_json(
                    200,
                    {
                        "insight": result.get("insight", ""),
                        "trace": {
                            "operation": "REFLECT",
                            "bank_id": bank_id,
                            "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                            "memory_id": f"ref-{int(datetime.now(timezone.utc).timestamp())}",
                            "timestamp": now_iso,
                        },
                    },
                )
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return

        self._send_json(404, {"error": "Unknown API route"})


def main() -> None:
    server = ThreadingHTTPServer((DEFAULT_HOST, DEFAULT_PORT), BodhiGuardHandler)
    print(f"BodhiGuard Spatial Cockpit running at http://{DEFAULT_HOST}:{DEFAULT_PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down BodhiGuard server.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
