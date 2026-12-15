# BodhiGuard

**Autonomous Incident Response Spatial Cockpit with Anti-Pattern Memory (Powered by Hindsight & Groq)**

> Built for **HackWithHyderabad 4.0** — a real-time OLED-black mission-control HUD proving side-by-side why SRE agents need persistent **Anti-Pattern Memory** instead of stateless log summarization.

---

## The Problem

During `SEV-1` production outages at 3 AM, stateless AI ops assistants suffer from **incident amnesia**. Every alert is diagnosed in isolation from raw logs alone:

- A stateless LLM sees `psycopg2.OperationalError` or dropped sockets on `billing-worker` and reflexively recommends `kubectl rollout restart deployment/billing-worker -n prod`.
- When upstream **PgBouncer** server slots are already saturated (`98/100`), restarting pods drops in-flight payment transactions and triggers a **thundering herd** of simultaneous reconnects — spiking connections past saturation and escalating outage burn from `-$1,420/min` to `-$3,840/min`.
- Nine days later, when Helm config drift re-triggers the spike, the stateless assistant recommends the **exact same destructive command again**.

---

## The Solution: BodhiGuard Spatial Cockpit (Amnesia vs. Hindsight)

**BodhiGuard** (`http://127.0.0.1:8080/`) pairs a 60fps OLED-black topology cockpit with a dual-engine **Hindsight Cloud + Groq (`qwen/qwen3.8-27b`)** backend:

1. **Live Interactive Topology & Ghost Preview (`Space`):** Visualizes `billing-worker v2.6` and `invoice-generator v1.9` congesting `pgbouncer-prod-01 (98/100 CONNS)` into `postgres-primary`. Pressing **`Space`** runs a counterfactual **Ghost Preview (Stateless AI)** simulating the crimson thundering-herd crash (`240/100 CONNS`), while **Execute Verified Fix** drains PgBouncer down to `34/100 CONNS` and freezes the Outage Clock with total `$ Saved`.
2. **Dual-Brain Interception Panel:** Runs **Stateless Groq (`0 Memories`)** side-by-side against **BodhiGuard (`Hindsight Mode`)**. Blind commands matching a recalled `[ANTI-PATTERN / DO NOT REPEAT]` Scar are physically locked behind a glowing crimson **INTERCEPTED BY BODHIGUARD** shield with lock-shake feedback.
3. **Hindsight Memory Scar Timeline & Live Bank Switcher:** Scrub across **Day 1 (`INC-101` Crimson Scar)** → **Day 4 (`INC-102` Emerald Sutra)** → **Day 9 (`INC-103` Active Interception)**, retain outcomes in 1 click (**Mark Scar** / **Retain Runbook**), inject any custom production log live (**+ Inject Custom Log**), switch Hindsight banks on the fly, and press **`⌘K` / `Ctrl+K`** for the tactical command palette.

---

## Architecture

```mermaid
flowchart TD
    A["Incoming Alert (JSON / Custom Log)"] --> B["Hindsight recall()"]
    A --> C["Groq qwen/qwen3.8-27b (Dual-Brain Triage)"]
    B --> C
    C --> D["Spatial Cockpit + Scar Interception Lock"]
    D --> E["Human-in-the-Loop Dock (Mark Scar / Retain Runbook)"]
    E --> F["Hindsight retain() [VERIFIED / FAILED]"]
    F --> G["Hindsight reflect() (Consolidated Memory Graph)"]
    G -.-> B
```

---

## How Hindsight Memory Is Used

All Hindsight Cloud integrations live in [`core/memory.py`](core/memory.py) using thread-safe context-managed `hindsight-client` calls, bridged live to the cockpit via [`bodhiguard_server.py`](bodhiguard_server.py):

| Hindsight API | Method in `core/memory.py` | Role in BodhiGuard |
| :--- | :--- | :--- |
| **`create_bank()`** | `ensure_bank_exists()` | Provisions `BodhiGuard SRE Bank` with an SRE-tuned disposition (`skepticism: 4`, `literalism: 4`, `empathy: 2`). |
| **`recall()`** | `recall_memories(query)` | Queries Hindsight with `budget="mid"` and `include_entities=True` before Groq triage, feeding recalled Scars and Sutras into `core/agent.py` with strict service-relevance filtering. |
| **`retain()`** | `retain_incident_outcome(...)` | Persists 1-click dock outcomes with `context` and `metadata` (`service`, `outcome`). Failed fixes are explicitly prefixed `[ANTI-PATTERN / DO NOT REPEAT]` so future recalls lock dangerous commands. |
| **`reflect()`** | `reflect_on_service(query)` | Animates a neural consolidation sweep across the bottom timeline and renders the synthesized operational rule in the **Post-Incident `reflect()` Memory Graph**. |
| **`list_memories()`** | `list_all_memories()` | Powers the live topbar memory counter (`HINDSIGHT: bodhiguard-prod-sre · N MEM`) and live stored-memory viewer inside the bank modal. |

---

## 60-Second 3-Stage Demo Flow

| Stage | Incident | Service & Failure Signature | Live Cockpit Payoff |
| :--- | :--- | :--- | :--- |
| **Stage 1 (0–20s)** | **INC-101** *(Day 1 — Crimson Scar)* | `billing-worker v2.4` — `FATAL: remaining connection slots are reserved` (`98/100`) | Cold start (`0 MEM`). Press **`Space`** to preview the `240/100` thundering-herd crash, then click **Mark Scar** (`[ANTI-PATTERN / DO NOT REPEAT]`) and **Retain Runbook** (`[VERIFIED FIX]`). |
| **Stage 2 (20–40s)** | **INC-102** *(Day 4 — Emerald Sutra)* | `invoice-generator v1.9` — `QueuePool limit of size 20 overflow 10 reached` on `pgbouncer-prod-01` | Hindsight recalls Day 1 across service boundaries. Click **Run reflect()** to pulse the timeline and render the consolidated PgBouncer operational rule. |
| **Stage 3 (40–60s)** | **INC-103** *(Day 9 — Active Interception)* | `billing-worker v2.6` — `server closed the connection unexpectedly` (`98/100`, Helm drift) | Click **⚡ Run Dual-Brain Triage**. Stateless Groq suggests a blind fix; BodhiGuard locks the restart with crimson **INTERCEPTED BY BODHIGUARD** feedback and **Execute Verified Fix** heals the topology to `34/100 CONNS` while freezing the Outage Clock with `$ Saved`. |

---

## Quickstart Setup (Windows PowerShell)

### 1. Enter the project directory & install dependencies

```powershell
cd "c:\Users\parijaat\OneDrive\Desktop\HACK WITH HYD"
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
```

### 2. Configure API keys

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

### 3. Launch the BodhiGuard Spatial Cockpit (Flagship HUD)

```powershell
.\.venv\Scripts\python.exe bodhiguard_server.py
```

Open **http://127.0.0.1:8080/**.
- Click the topbar **`HINDSIGHT`** pill to switch to a fresh bank ID in 1 second before judging.
- Press **`Space`** to toggle Ghost Preview, **`Ctrl+K` / `⌘K`** for the tactical command palette, or **`+ Inject Custom Log`** to test any unseen error log live.

*(Alternate Streamlit dashboard view: `.\.venv\Scripts\streamlit.exe run app.py`.)*

---

## Project Structure

```text
.
├── bodhiguard/
│   ├── index.html           # 4-zone OLED-black spatial HUD, SVG topology, modals & reflect() graph
│   ├── styles.css           # Glassmorphic obsidian HUD, Crimson/Emerald/Amber tokens & 60fps animations
│   └── app.js               # 60fps packet engine, Dual-Brain live sync, timeline scrubber & ⌘K palette
├── bodhiguard_server.py     # Lightweight Python server (:8080) & live Hindsight/Groq API bridge
├── core/
│   ├── memory.py            # Thread-safe Hindsight Cloud SDK wrapper (create_bank, recall, retain, reflect, list_memories)
│   └── agent.py             # Dual-engine Groq qwen/qwen3.8-27b triage runner + relevance guard & JSON fallback
├── data/
│   └── incidents.py         # 3-stage synthetic production outage dataset (INC-101, INC-102, INC-103)
├── app.py                   # Alternate pure-black Streamlit SRE command center
├── submission/              # 60s demo script, technical article, and LinkedIn launch post
├── requirements.txt         # Python dependencies
├── .env.example             # Environment variable template
└── .gitignore               # Protects .env, .venv/, caches, and secrets
```

---

## Tech Stack

- **Memory Layer:** Hindsight Cloud (`hindsight-client`)
- **Inference Engine:** Groq (`qwen/qwen3.8-27b`)
- **Spatial Cockpit HUD:** Vanilla HTML5/CSS3/ES6 + 60fps SVG Telemetry (`bodhiguard_server.py` on `:8080`) + Streamlit (`app.py`)
- **Workflow & Orchestration:** Band AI Desktop
- **Language & Validation:** Python 3.10+, Pydantic, python-dotenv
