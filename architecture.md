# BodhiGuard — System Architecture

**BodhiGuard** is an autonomous Site Reliability Engineering (SRE) and incident response agent built around persistent operational memory. Instead of treating every production outage as an isolated event, BodhiGuard remembers past failure scars, synthesizes active guardrails using **Hindsight** (`retain` / `recall` / `reflect`), simulates blast radius via a counterfactual **Ghost Preview**, and intercepts unsafe restart actions before they cascade into a thundering herd.

- **Live Deployment:** https://bodhiguard.onrender.com/
- **Repository:** https://github.com/PARIJAAT-13/BodhiGuard
- **Memory Engine:** [Hindsight](https://github.com/vectorize-io/hindsight) ([Docs](https://hindsight.vectorize.io/) | [What Is Agent Memory](https://vectorize.io/what-is-agent-memory))
- **Fast Inference:** Groq (`qwen/qwen3.8-27b`)

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    subgraph UI["Spatial SRE Cockpit (Isometric 3D Digital Twin)"]
        Twin["Service Topology Canvas<br/>billing-worker / invoice-generator<br/>-> pgbouncer-prod-01 -> postgres-primary"]
        Strip["Story Timeline Strip<br/>Day 1 (INC-101) -> Day 4 (INC-102) -> Day 9 (INC-103)"]
        Ghost["Holographic Ghost Simulation<br/>Counterfactual Blast Radius & Ring Gauge"]
        Dual["Dual-Brain Triage Panels<br/>Stateless AI vs. BodhiGuard Memory Engine"]
        Modal["Hindsight Memory Bank & reflect() Graph Modal<br/>Bank Switcher & Live Retained Story Counter"]
    end

    subgraph CORE["BodhiGuard Agent Runtime"]
        Ingest["Telemetry & Incident Context<br/>conns/max_conns · req/s · Burn Rate · Latency"]
        BrainA["Stateless Baseline<br/>Zero Memory Path (Blind Restart Proposal)"]
        BrainB["Memory-Guided Reasoning (Groq qwen/qwen3.8-27b)<br/>Guardrail Check & Verified Runbook Selection"]
        Gate["Safety Interception Gate<br/>Blocks Unsafe Restarts Under Pool Saturation"]
        Fix["Verified Runbook Execution<br/>Pool Cap & Safe Topology Recovery"]
    end

    subgraph MEM["Hindsight Persistent Memory Layer"]
        Bank["Bank: bodhiguard-prod-sre<br/>(Multi-Bank Isolation)"]
        Retain["retain()<br/>Failure Scars & Verified Runbooks"]
        Recall["recall()<br/>Cross-Service Pattern Retrieval"]
        Reflect["reflect()<br/>Synthesizes Active Operational Policy"]
        Bank --- Retain
        Bank --- Recall
        Bank --- Reflect
    end

    Strip --> Ingest
    Ingest --> Twin
    Ingest --> BrainA
    Ingest --> BrainB
    BrainA --> Dual
    BrainB <--> Recall
    Reflect --> Gate
    BrainB --> Gate
    Gate -->|"Unsafe Action Blocked"| Dual
    Gate -->|"Counterfactual Preview"| Ghost
    Gate -->|"Verified Fix"| Fix
    Fix --> Twin
    Fix --> Retain
    Modal <--> Bank
```

---

## 2. Dual-Brain Triage & Memory Learning Loop

BodhiGuard runs two triage paths side by side so operators can directly compare a stateless recommendation against a memory-grounded decision:

| Component | Role | Behavior Under Pool Saturation |
| :--- | :--- | :--- |
| **Stateless AI — Zero Memory** | Baseline comparison path | Treats every alert in isolation; proposes `kubectl rollout restart`, risking a thundering herd storm |
| **BodhiGuard — Hindsight Memory Engine** | Persistent-memory SRE path | Recalls past failure scars and runbooks from `bodhiguard-prod-sre`, checks `reflect()` guardrails, intercepts unsafe restarts, and executes the verified fix |
| **Ghost Simulation (Counterfactual)** | Blast-radius preview before execution | Projects predicted connection storms (`conns/max_conns`) and downstream Postgres latency directly onto the 3D Digital Twin without touching production |

### Multi-Day Progression (`Day 1 → Day 4 → Day 9`)

```mermaid
flowchart LR
    D1["Day 1 · INC-101<br/>Cold Start (0 Memories)<br/>billing-worker v2.4<br/>pgbouncer 98/100 CONNS<br/>-$1,420/min"]
    R1["retain()<br/>Store Failure Scar<br/>+ Verified Runbook<br/>(0 -> 2 Memories)"]
    G1["reflect()<br/>Synthesize Policy:<br/>Block Worker Restarts<br/>Under Pool Saturation"]
    D4["Day 4 · INC-102<br/>Cross-Service Recall<br/>invoice-generator v1.9<br/>Ghost Preview: 192/100<br/>Queuepool Storm (480ms)"]
    D9["Day 9 · INC-103<br/>Interception & Recovery<br/>billing-worker v2.6<br/>Blocks 240/100 Herd (-$1,840/min)<br/>Heals to Emerald 34/100 (13ms)"]

    D1 --> R1 --> G1 --> D4 --> D9
```

1. **Day 1 (`INC-101` — Cold Start):**
   - `bodhiguard-prod-sre` begins genuinely empty (`0 memories recalled`).
   - `billing-worker v2.4` drives `pgbouncer-prod-01` to `98/100 CONNS` (`-$1,420/min`).
   - After root-cause resolution, the **Tools** menu retains both the **Failure Scar** and the **Verified Runbook** into Hindsight (`0 → 2` retained stories).
2. **Day 4 (`INC-102` — Cross-Service Recall & Ghost Preview):**
   - A separate service (`invoice-generator v1.9`) saturates the same shared `pgbouncer-prod-01` pool (`96/100 CONNS`).
   - BodhiGuard recalls the `INC-101` scar across services and activates the **Ghost Simulation**, projecting a **`192/100 QUEUEPOOL STORM`** and Postgres saturation (`480ms`) before any restart executes.
3. **Day 9 (`INC-103` — Interception & Safe Healing):**
   - `billing-worker v2.6` hits `96/100 CONNS` (`240 req/s`).
   - **Dual-Brain Triage** contrasts the stateless restart command (`240/100 THUNDERING HERD`, `-$1,840/min`) against BodhiGuard's active guardrail.
   - BodhiGuard **intercepts** the unsafe restart and executes the **Verified Runbook**, returning the topology to **Emerald healthy state**:
     - `billing-worker v2.6`: `34/100 CONNS · POOL CAPPED`
     - `pgbouncer-prod-01`: `34/100 CONNS · HEALTHY POOL (34%)`
     - `postgres-primary`: `HEALTHY · 13ms`

---

## 3. Hindsight Memory Bank Organization

BodhiGuard isolates operational knowledge into dedicated memory banks selectable from the **Bank Switcher & `reflect()` Graph** modal:

- **`bodhiguard-prod-sre`** *(primary active bank)* — Production connection-pool scars, verified runbooks, and synthesized operational guardrails.
- **`bodhiguard-payments`** — Isolated bank for payments service patterns.
- **`bodhiguard-k8s-staging`** — Staging environment experiment isolation.
- **`bodhiguard-cloud-infra`** — Infrastructure-level operational context.

**Strict Cold-Start Isolation:** On Day 1 (`INC-101`), UI headers, drawers, and reasoning context strictly reflect `0` recalled memories so no downstream Day 4/Day 9 policy leaks into the cold-start baseline.

---

## 4. UI State & Node Telemetry Encoding

| Visual State | Color Coding | Meaning |
| :--- | :--- | :--- |
| **Healthy / Recovered** | Emerald | Normal pool utilization (e.g., `34/100 CONNS`), healthy DB latency (`13ms`) |
| **Degraded / Warning** | Amber | Elevated load or approaching connection cap |
| **Critical / Blocked** | Crimson | Pool saturation (`96–98/100 CONNS`), intercepted unsafe action, or Ghost Simulation blast radius |

---

## 5. Deployment Architecture

- **Hosting:** Render (auto-deploying from the `main` branch of `PARIJAAT-13/BodhiGuard`)
- **Live URL:** https://bodhiguard.onrender.com/
- **Walkthrough Flow:** `Day 1 (Cold Start) → Tools (Retain Scar & Runbook) → Hindsight reflect() Graph → Day 4 (Ghost Simulation) → Day 9 (Dual-Brain Triage, Interception & Verified Fix)`

---

## 6. Team & Contributors

| Name | Role & Contribution | GitHub |
| :--- | :--- | :--- |
| **Parijaat Srivastava** | System architecture, Hindsight memory integration, Dual-Brain triage & deployment | [@PARIJAAT-13](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FPARIJAAT-13) |
| **Pooja** | Incident workflow design, intro walkthrough & technical documentation | *(add GitHub link)* |
| **Pavithra** | Cold-start analysis, Day 1 retain flow & technical documentation | *(add GitHub link)* |
| **Akshita** | Hindsight `reflect()` graph walkthrough, Day 4 Ghost Simulation & documentation | *(add GitHub link)* |

### Published Technical Articles & Social Posts

| Member | Article URL | LinkedIn Post URL |
| :--- | :--- | :--- |
| **Parijaat Srivastava** | *(add URL)* | *(add URL)* |
| **Pooja** | *(add URL)* | *(add URL)* |
| **Pavithra** | *(add URL)* | *(add URL)* |
| **Akshita** | *(add URL)* | *(add URL)* |
