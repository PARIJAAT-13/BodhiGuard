# BodhiGuard

**Autonomous Incident Response Spatial Cockpit with Anti-Pattern Memory (Powered by Hindsight & Groq)**

- **Live Demo:** https://bodhiguard.onrender.com/
- **Health Check:** https://bodhiguard.onrender.com/health (`v97` / `160bb10`)
- **Hackathon:** **HackWithHyderabad 4.0** — *"AI Agents That Learn Using Hindsight"* by Vectorize

> A real-time **Isometric 3D Digital Twin SRE War Room** proving side-by-side why autonomous incident response agents need persistent **Anti-Pattern Memory** (`retain` → `recall` → `reflect`) instead of stateless log summarization.

---

## The Problem

During `SEV-1` production outages at 3 AM, stateless AI ops assistants suffer from **incident amnesia**. Every alert is diagnosed in isolation from raw logs alone:

- A stateless LLM sees `psycopg2.OperationalError` or dropped sockets on `billing-worker` and reflexively recommends `kubectl rollout restart deployment/billing-worker -n prod`.
- When upstream **PgBouncer** server slots are already saturated (`98/100`), restarting pods drops in-flight payment transactions and triggers a **thundering herd** of simultaneous reconnects — spiking connections to `240/100` and escalating outage burn from `-$1,420/min` to `-$3,840/min`.
- Nine days later, when Helm config drift re-triggers the spike, the stateless assistant recommends the **exact same destructive command again**.

---

## The Solution: BodhiGuard Spatial Cockpit (Amnesia vs. Hindsight)

**BodhiGuard** ([https://bodhiguard.onrender.com/](https://bodhiguard.onrender.com/)) pairs a 60fps **Isometric 3D Digital Twin** war-room HUD with a dual-engine **Hindsight Cloud + Groq (`qwen/qwen3.8-27b`)** backend:

- **Watch 30s Loop Auto-Play:** One click beside the timeline walks through the full learning arc automatically — **Day 1 (`-$1,420/min`, cold start `0 MEM` → Scar retained)** → **Day 4 (`reflect()` transferred to `invoice-generator`, `192/100`, `-$890/min`)** → **Day 9 (`INC-103` Active Interception & Heal to `34/100 CONNS`)**, cancellable anytime via click or `Escape`.
- **Dual-Brain Interception Panel:** Runs **Stateless AI — Zero Memory** side-by-side against **BodhiGuard — Hindsight Memory Engine**. Commands matching a recalled `[ANTI-PATTERN / DO NOT REPEAT]` Scar are physically locked behind a glowing crimson **INTERCEPTED BY BODHIGUARD** shield with lock-shake feedback.
- **Hindsight Trace Chips & Honest Baseline Distinction:** Every operation exposes live trace chips (`RECALL` / `RETAIN` / `REFLECT`, `bank_id`, `memory_id`, `latency_ms`) inside the Evidence Drawer and Bank Switcher modal, paired with an explicit **`Scenario Evidence (baseline)` vs. `Live Retained Bank (N MEM)`** bar and synced header/footer counters (`Hindsight: N Facts · qwen3.8-27b · Ready` → live `ms`).
- **Dynamic Custom-Log Topology Swap:** Inject **`Redis OOM Eviction Storm`** (`session-gateway → redis-cache-01 → redis-replica-02`), **`Kafka Rebalance Loop`** (`ledger-consumer → kafka-broker-01 → payment.settled`), or any unseen production stack trace to dynamically rewrite the 3D canvas nodes, retain the new incident (`N MEM` / `N Facts` persisted across Bank Switcher switches), and isolate service-specific policies with **zero cross-domain PgBouncer policy leak**.
- **Cost of Amnesia Delta Badge on Heal:** Clicking **Execute Verified Fix** drains PgBouncer from `98/100` to `34/100 CONNS`, freezes the Outage Clock at **`SEV-1 RESOLVED | $42,600 SAVED`**, enables 1-click **Post-Mortem** Markdown export, and displays the side-by-side ROI delta directly on canvas:
  `Stateless AI: -$3,840/min · 78.2% loss · 240/100 crash` **VS** `BodhiGuard: $0 outage · 0.00% loss · 34/100 healed`.
- **Enterprise Integrations Blueprint (`PD · SLACK · K8S`):** Built-in preview for PagerDuty Events v3 webhooks, Slack `/bodhi` scar-lock commands, copyable Kubernetes **Read-Only RBAC** (`ClusterRole` `get/list/watch`), live **`Copy Incident JSON / API Proof`** (`POST /api/custom-log`), and an interactive **Monthly Outage ROI Calculator** (`1/mo` → `$57,600/mo`, `3/mo` → `$172,800/mo`, `10/mo` → `$576,000/mo` vs. `$50+/mo` Team Tier).
- **Tactical Keyboard Shortcuts:** `1` / `2` / `3` jump smoothly between Day 1 / Day 4 / Day 9, `Space` toggles the counterfactual **Ghost Preview** hologram, `⌘K` / `Ctrl+K` opens the Command Palette, and `Escape` closes all overlays globally (capture-phase, even after scrolling or focusing inputs).

---

## Architecture

```mermaid
flowchart TD
    A["Production Logs / PagerDuty / Custom Log"] --> B["bodhiguard_server.py (API + /health)"]
    B --> C["core/agent.py (Stateless Groq vs. BodhiGuard)"]
    C <--> D["core/memory.py (Hindsight Cloud: create_bank, recall, retain, reflect, list_memories)"]
    B --> E["bodhiguard/ (Isometric 3D Digital Twin HUD)"]
    C --> E
```

---

## How Hindsight Memory Is Used

All Hindsight Cloud integrations live in [`core/memory.py`](core/memory.py) using thread-safe context-managed `hindsight-client` calls, bridged live to the cockpit via [`bodhiguard_server.py`](bodhiguard_server.py):

| Hindsight API | Method in `core/memory.py` | Role in BodhiGuard |
| :--- | :--- | :--- |
| **`create_bank()`** | `ensure_bank_exists()` | Provisions `BodhiGuard SRE Bank` with an SRE-tuned disposition (`skepticism: 4`, `literalism: 4`, `empathy: 2`). |
| **`recall()`** | `recall_memories(query)` | Queries Hindsight with `budget="mid"` and `include_entities=True` before Groq triage, feeding recalled Scars and Sutras into `core/agent.py` with strict cross-domain relevance filtering. |
| **`retain()`** | `retain_incident_outcome(...)` | Persists 1-click outcomes (`Mark Scar`, `Retain Runbook`, and `Inject Custom Log`) with `context` and `metadata` (`service`, `outcome`). Failed fixes are prefixed `[ANTI-PATTERN / DO NOT REPEAT]` so future recalls lock dangerous commands. |
| **`reflect()`** | `reflect_on_service(query)` | Animates a neural consolidation sweep across the story rail and synthesizes cross-service operational guardrails in the **Post-Incident `reflect()` Memory Graph**. |
| **`list_memories()`** | `list_all_memories()` | Synchronizes the live topbar badge (`N MEM`), footer (`Hindsight: N Facts`), and Bank Switcher modal list (`SCAR` / `SUTRA` / `POLICY` cards with incident IDs and UTC timestamps). |

---

## 3-Stage Learning Arc (Day 1 → Day 4 → Day 9)

| Stage | Incident | Service & Failure Signature | Live Cockpit Payoff |
| :--- | :--- | :--- | :--- |
| **Day 1 (`1`)** | **INC-101** *(The Mistake)* | `billing-worker v2.4` — `FATAL: remaining connection slots are reserved` (`98/100`, `-$1,420/min`) | Cold start (`0 MEM` / `0 Facts`, zero policy leak). Press **`Space`** to preview the `240/100` thundering-herd crash at `-$1,420/min`, then retain the Scar (`[ANTI-PATTERN / DO NOT REPEAT]`) and verified runbook via `Tools ▾`. |
| **Day 4 (`2`)** | **INC-102** *(The Rule)* | `invoice-generator v1.9` — `QueuePool limit of size 20 overflow 10 reached` (`96/100`, `-$890/min`) | Hindsight recalls Day 1 across service boundaries, blocking `kubectl scale --replicas=24` (`192/100 QUEUEPOOL STORM`, `-$890/min`) and synthesizing a unified PgBouncer guardrail via `reflect()`. |
| **Day 9 (`3`)** | **INC-103** *(The Save)* | `billing-worker v2.6` — `server closed the connection unexpectedly` (`98/100`, Helm drift, `-$3,840/min`) | Stateless Groq suggests the blind restart again; **BodhiGuard** locks it behind the crimson interception shield. **Execute Verified Fix** drains PgBouncer to `34/100 CONNS`, freezes the clock (`$42,600 SAVED`), and reveals the **Cost of Amnesia** delta badge. |

---

## Quickstart Setup

### 1. Clone the repository & install dependencies

```bash
git clone https://github.com/PARIJAAT-13/BodhiGuard.git
cd BodhiGuard
python -m venv .venv
```

Install packages (Windows PowerShell):

```powershell
.\.venv\Scripts\pip.exe install -r requirements.txt
```

*(macOS / Linux: `source .venv/bin/activate && pip install -r requirements.txt`)*

### 2. Configure API keys (optional — runs in full interactive Sandbox Mode without keys)

```powershell
Copy-Item .env.example .env
```

Fill in `.env`:

```env
HINDSIGHT_API_KEY=your_hindsight_api_key_here
HINDSIGHT_BASE_URL=https://api.hindsight.ai
GROQ_API_KEY=your_groq_api_key_here
HINDSIGHT_BANK_ID=bodhiguard-prod-sre
GROQ_MODEL=qwen/qwen3.8-27b
```

### 3. Launch BodhiGuard locally

```powershell
.\.venv\Scripts\python.exe bodhiguard_server.py
```

Open `http://127.0.0.1:8080/` (or test the live cloud deployment immediately at **https://bodhiguard.onrender.com/**).

*(Alternate Streamlit dashboard view: `.\.venv\Scripts\streamlit.exe run app.py`.)*

---

## Project Structure

```text
.
├── bodhiguard/
│   ├── index.html           # Isometric 3D Digital Twin HUD, Dual-Brain cards, modals, ROI calc & Watch 30s Loop
│   ├── styles.css           # Midnight-navy war-room glass, solid #0B1120 overlays, 60fps SVG animations & mobile CSS
│   └── app.js               # 60fps packet engine, Hindsight trace chips, dynamic topology swap, 1/2/3/Space/Esc keys
├── bodhiguard_server.py     # Zero-cache Python HTTP server (:8080 / $PORT), /health (v97), & Hindsight/Groq API bridge
├── core/
│   ├── memory.py            # Thread-safe Hindsight Cloud SDK wrapper (create_bank, recall, retain, reflect, list_memories)
│   └── agent.py             # Dual-engine Groq qwen/qwen3.8-27b triage runner + cross-domain guard & resilient fallback
├── data/
│   └── incidents.py         # 3-stage synthetic production outage dataset (INC-101, INC-102, INC-103)
├── app.py                   # Alternate Streamlit SRE command center
├── Procfile                 # Production Render / Railway entrypoint (web: python bodhiguard_server.py)
├── submission/              # 60s demo script, technical article, and LinkedIn launch post
├── requirements.txt         # Python dependencies
├── .env.example             # Environment variable template
└── .gitignore               # Protects .env, .venv/, demo_assets/, caches, and secrets
```

---

## Tech Stack

- **Memory Layer:** Hindsight Cloud (`hindsight-client`) — `create_bank`, `recall`, `retain`, `reflect`, `list_memories`
- **Inference Engine:** Groq (`qwen/qwen3.8-27b`)
- **Spatial Cockpit HUD:** Vanilla HTML5/CSS3/ES6 + 60fps Isometric 3D SVG Telemetry (`bodhiguard_server.py`) + Streamlit (`app.py`)
- **Cloud Hosting:** Render (`https://bodhiguard.onrender.com/`)
- **Language & Validation:** Python 3.10+, Pydantic, python-dotenv
