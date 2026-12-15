"""Hindsight Cloud memory wrapper for BodhiGuard.

Provides bank initialization, memory retention (with explicit anti-pattern tagging),
contextual recall, service-level reflection, and memory listing via hindsight-client.
"""

import logging
import os
import threading
from typing import Any, Dict, List, Optional, Set

from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

logger = logging.getLogger(__name__)

DEFAULT_BASE_URL = "https://api.hindsight.ai"
DEFAULT_BANK_ID = "bodhiguard-prod-sre"

_initialized_banks: Set[str] = set()
_bank_lock = threading.Lock()


def get_bank_id(bank_id: Optional[str] = None) -> str:
    """Resolve the target Hindsight bank ID from argument or environment."""
    return bank_id or os.getenv("HINDSIGHT_BANK_ID", DEFAULT_BANK_ID)


def get_hindsight_client() -> Hindsight:
    """Create a thread-safe Hindsight client initialized from environment variables.

    A fresh client instance is returned per call (and closed via context manager)
    so aiohttp sessions are never shared across worker threads or event loops.
    """
    base_url = os.getenv("HINDSIGHT_BASE_URL", DEFAULT_BASE_URL)
    api_key = os.getenv("HINDSIGHT_API_KEY")
    if not api_key:
        raise ValueError(
            "HINDSIGHT_API_KEY is not set. Add it to your .env file or environment."
        )
    return Hindsight(base_url=base_url, api_key=api_key)


def ensure_bank_exists(bank_id: Optional[str] = None) -> str:
    """Create the BodhiGuard SRE bank if it does not already exist."""
    resolved_bank_id = get_bank_id(bank_id)
    with _bank_lock:
        if resolved_bank_id in _initialized_banks:
            return resolved_bank_id

    with get_hindsight_client() as client:
        try:
            client.create_bank(
                bank_id=resolved_bank_id,
                name="BodhiGuard SRE Bank",
                background=(
                    "Tracks production incidents, verified runbooks, and FAILED fixes "
                    "(anti-patterns) to prevent repeat downtime."
                ),
                disposition={"skepticism": 4, "literalism": 4, "empathy": 2},
            )
        except Exception as exc:
            # Bank already exists or server returned conflict; continue safely.
            logger.debug("create_bank skipped or already exists for %s: %s", resolved_bank_id, exc)

    with _bank_lock:
        _initialized_banks.add(resolved_bank_id)
    return resolved_bank_id


def recall_memories(query: str, bank_id: Optional[str] = None) -> List[Dict[str, Any]]:
    """Recall relevant SRE memories and anti-patterns for an incident query."""
    resolved_bank_id = ensure_bank_exists(bank_id)
    with get_hindsight_client() as client:
        result = client.recall(
            bank_id=resolved_bank_id,
            query=query,
            budget="mid",
            include_entities=True,
        )

    memories: List[Dict[str, Any]] = []
    for memory in getattr(result, "results", None) or []:
        memories.append(
            {
                "type": getattr(memory, "type", "unknown"),
                "text": getattr(memory, "text", ""),
            }
        )
    return memories


def retain_incident_outcome(
    service: str,
    error_sig: str,
    action_taken: str,
    outcome: str,
    notes: str,
    bank_id: Optional[str] = None,
) -> Dict[str, Any]:
    """Store an incident resolution or failed anti-pattern into Hindsight memory."""
    resolved_bank_id = ensure_bank_exists(bank_id)

    normalized_outcome = outcome.strip().upper()
    is_failed = normalized_outcome == "FAILED"

    body = (
        f"Service: {service} | Error: {error_sig} | "
        f"Action Taken: {action_taken} | Outcome: {normalized_outcome} | Notes: {notes}"
    )
    if is_failed:
        content = f"[ANTI-PATTERN / DO NOT REPEAT] {body}"
    else:
        content = f"[VERIFIED RUNBOOK] EXACT_COMMAND: {action_taken} | {body}"

    with get_hindsight_client() as client:
        response = client.retain(
            bank_id=resolved_bank_id,
            content=content,
            context=f"SRE Incident Resolution | Outcome: {normalized_outcome}",
            metadata={"service": service, "outcome": normalized_outcome},
        )

    return {
        "bank_id": resolved_bank_id,
        "service": service,
        "outcome": normalized_outcome,
        "anti_pattern": is_failed,
        "content": content,
        "response": response,
    }


def reflect_on_service(query: str, bank_id: Optional[str] = None) -> Dict[str, Any]:
    """Synthesize patterns and recurring risks across past incidents using Hindsight reflect."""
    resolved_bank_id = ensure_bank_exists(bank_id)
    with get_hindsight_client() as client:
        response = client.reflect(bank_id=resolved_bank_id, query=query)
    return {
        "insight": getattr(response, "text", ""),
        "based_on": getattr(response, "based_on", []),
    }


def _serialize_memory_item(item: Any) -> Dict[str, Any]:
    """Normalize an SDK memory object into a JSON-friendly dictionary."""
    if isinstance(item, dict):
        return item
    if hasattr(item, "model_dump"):
        return item.model_dump()
    if hasattr(item, "dict"):
        return item.dict()
    return {
        "id": getattr(item, "id", None),
        "type": getattr(item, "type", None),
        "text": getattr(item, "text", str(item)),
        "context": getattr(item, "context", None),
        "metadata": getattr(item, "metadata", None),
        "created_at": getattr(item, "created_at", None),
    }


def list_all_memories(bank_id: Optional[str] = None) -> Dict[str, Any]:
    """List up to 50 stored memories in the bank along with the total count."""
    resolved_bank_id = ensure_bank_exists(bank_id)
    with get_hindsight_client() as client:
        response = client.list_memories(bank_id=resolved_bank_id, limit=50)
    raw_items = getattr(response, "items", None)
    if raw_items is None and isinstance(response, list):
        raw_items = response
    raw_items = raw_items or []

    serialized = [_serialize_memory_item(item) for item in raw_items]
    total = getattr(response, "total", len(serialized))
    return {
        "total": total,
        "items": serialized,
    }
