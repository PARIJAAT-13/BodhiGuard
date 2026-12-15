# Why Stateless AI Agents Fail at 3 AM: Building Anti-Pattern Memory for Incident Response with Hindsight

## The Problem with Amnesiac AI in DevOps

When a `SEV-1` page fires at 3 AM, engineering teams rarely fail because they lack log parsers. They fail because institutional knowledge disappears under pressure.

Most AI incident-response copilots today are stateless wrappers around an LLM. You feed them a stack trace, and they generate a plausible-sounding shell command from pretraining priors. That works for syntax errors, but it breaks catastrophically in distributed systems where the "obvious" remediation makes the outage worse.

Take a classic PostgreSQL and PgBouncer failure: `billing-worker` starts throwing `psycopg2.OperationalError: FATAL: remaining connection slots are reserved` with `db_conn_active` sitting at `98/100`. A stateless LLM sees crashing workers and reflexively recommends `kubectl rollout restart deployment/billing-worker -n prod`. In production, restarting 24 pods drops in-flight transactions without draining PgBouncer's upstream server slots and triggers a thundering herd of simultaneous reconnects, pinning the database at `100/100`.

Nine days later, a Helm release drifts `DB_POOL_SIZE` back to `25`. The alert fires again—and a stateless assistant confidently recommends the exact same destructive restart.

## Introducing Anti-Pattern Memory (Negative Learning)

Runbooks normally document what worked. Experienced Site Reliability Engineers also remember what **burned them**—and make sure nobody runs it twice.

For **HackWithHyderabad 4.0**, we built **BodhiGuard**, an autonomous incident-response agent built around **Anti-Pattern Memory**: structured negative learning that explicitly persists failed remediation attempts alongside verified fixes. Instead of treating every historical record as generic RAG text, BodhiGuard separates dangerous dead ends (`[ANTI-PATTERN / DO NOT REPEAT]`) from proven runbooks (`[VERIFIED FIX]`), then enforces that distinction during live triage.

## Under the Hood: Wiring Hindsight Cloud with Groq `qwen/qwen3.8-27b`

We implemented a dual-engine Python backend powered by **Hindsight Cloud** (`hindsight-client`) and **Groq** (`qwen/qwen3.8-27b` at `temperature=0.2`), bridged via [`bodhiguard_server.py`](../bodhiguard_server.py) (`http://127.0.0.1:8080/`) to a 60fps OLED-black spatial cockpit HUD (alongside an alternate Streamlit view in `app.py`).

First, we provision a dedicated SRE memory bank using thread-safe `create_bank()` calls with a high-skepticism, high-literalism disposition (`skepticism: 4`, `literalism: 4`, `empathy: 2`) so the memory engine stays conservative about risky fixes and exact about shell commands:

```python
client.create_bank(
    bank_id=resolved_bank_id,
    name="BodhiGuard SRE Bank",
    background=(
        "Tracks production incidents, verified runbooks, and FAILED fixes "
        "(anti-patterns) to prevent repeat downtime."
    ),
    disposition={"skepticism": 4, "literalism": 4, "empathy": 2},
)
```

When an engineer resolves an alert via our **Human-in-the-Loop Learning Gate**, `retain_incident_outcome()` writes structured metadata and explicitly tags failed actions as anti-patterns:

```python
if is_failed:
    content = f"[ANTI-PATTERN / DO NOT REPEAT] {body}"
else:
    content = f"[VERIFIED FIX] {body}"

response = client.retain(
    bank_id=resolved_bank_id,
    content=content,
    context=f"SRE Incident Resolution | Outcome: {normalized_outcome}",
    metadata={"service": service, "outcome": normalized_outcome},
)
```

During live triage (`run_hindsight_triage()`), the agent performs three steps in sequence:

1. **Contextual Recall (`recall()`)**: Queries Hindsight with the service name and error signature using `budget="mid"` and `include_entities=True`.
2. **Guardrailed Inference**: Injects recalled memories into the `qwen/qwen3.8-27b` system prompt with a strict rule: any `[ANTI-PATTERN / DO NOT REPEAT]` entry must populate `anti_pattern_warnings` and must never appear in `recommended_command`. We also strip Qwen `<think>` blocks and validate outputs with Pydantic plus regex fallbacks so malformed JSON never crashes triage.
3. **Cross-Service Consolidation (`reflect()`)**: With one click in the sidebar, `reflect_on_service()` synthesizes a single operational rule spanning `billing-worker`, `invoice-generator`, and `pgbouncer`, while `list_memories()` keeps the live memory bank viewer in sync.

## The Side-by-Side Proof (`INC-101` → `INC-103`)

To prove the value of memory without hand-waving, BodhiGuard executes **Standard Groq (Amnesia Mode)** and **BodhiGuard (Hindsight Mode)** concurrently in a split-screen UI across a three-stage outage progression:

- **`INC-101` (Day 1 — Cold Start):** Both engines start with zero memories on a `billing-worker v2.4` connection-slot outage. After triage, the engineer logs the failed `kubectl rollout restart` as an anti-pattern and confirms the verified fix (`sudo systemctl reload pgbouncer && kubectl set env deployment/billing-worker DB_POOL_SIZE=15 DB_MAX_OVERFLOW=5 -n prod`).
- **`INC-102` (Day 4 — Related Outage):** A second microservice, `invoice-generator v1.9`, hits `QueuePool` timeouts against the same `pgbouncer-prod-01` cluster. Hindsight recalls the Day 1 context across service boundaries, and `reflect()` consolidates the shared root cause.
- **`INC-103` (Day 9 — Repeat Spike):** Traffic hits 4,820 req/min on `billing-worker v2.6` with `db_conn_active: 99/100`. On the left, **Amnesia Mode** sees `0 Memories Used` and falls back to generic troubleshooting. On the right, **BodhiGuard** recalls the Day 1 anti-pattern, flashes a red **⛔ ANTI-PATTERN BLOCKED — DO NOT RUN** banner explicitly prohibiting the pod restart, and outputs the verified PgBouncer reload and pool cap.

## Key Takeaways

1. **Negative memory matters as much as positive runbooks.** Blocking a known-bad command at 3 AM saves more downtime than writing a verbose root-cause paragraph.
2. **Structured memory beats raw prompt stuffing.** Separating `retain()`, `recall()`, and `reflect()` in Hindsight turns isolated incident logs into durable operational rules.
3. **Side-by-side evaluation makes memory undeniable.** Running stateless vs. memory-augmented inference on the exact same alert proves the difference in seconds.

Explore the full source code, dataset, and OLED-black BodhiGuard Spatial Cockpit on GitHub: **[github.com/PARIJAAT-13/BodhiGuard](https://github.com/PARIJAAT-13/BodhiGuard)**
