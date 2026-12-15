/* ==========================================================================
   BodhiGuard — Spatial Incident Response Cockpit Engine
   60fps SVG Packet Telemetry + Dual-Brain Interception + Hindsight Timeline
   ========================================================================== */

(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // Production-Authentic Incident Scenarios (Day 1, Day 4, Day 9)
  // ------------------------------------------------------------------------
  const SCENARIOS = {
    1: {
      id: "INC-101",
      day: 1,
      eyebrow: "HISTORICAL REPLAY · DAY 1 · INC-101 (COLD START)",
      title: "billing-worker v2.4 → pgbouncer-prod-01 Slot Exhaustion",
      env: "prod-us-east-1",
      service: "billing-worker",
      errorSig:
        "psycopg2.OperationalError: FATAL: remaining connection slots are reserved for non-replication superuser connections",
      burnPerMin: 1180,
      ghostBurnPerMin: 3420,
      startSeconds: 185,
      pgbConns: 98,
      pgbWaiting: 142,
      ghostConns: 224,
      healedConns: 32,
      locked: false, // Day 1 cold start before scar was learned
      memoriesCount: 0,
      confidence: "62% Confidence",
      amnesiaCmd: "kubectl rollout restart deployment/billing-worker -n prod",
      amnesiaReasoning:
        "Cold-start blind guess: workers are failing database checkouts, so rolling pods may clear stale sockets.",
      bodhiCmd:
        "sudo systemctl reload pgbouncer && kubectl set env deployment/billing-worker DB_POOL_SIZE=15 -n prod",
      bodhiReasoning:
        "Cold Start (0 memories): PgBouncer slots saturated at 98/100. Log failed restart as a Scar after testing, then retain verified PgBouncer drain + pool cap.",
      lockTitle: "COLD START · NO SCAR YET",
      lockSub: "Day 1 before memory retention — click Mark Scar below to lock this trap forever",
      nodes: {
        "billing-worker": {
          status: "critical",
          sub: "v2.4 · 24 pods · pool=25",
          badge: "SEV-1",
          m1: "ERR 63.4%",
          m2: "p99 18.4s",
          pct: 84,
          inspector: {
            statusText: "FAILING",
            metrics: [
              { k: "Active Pods", v: "24 / 24" },
              { k: "Pool / Pod", v: "25 + 15" },
              { k: "Error Rate", v: "63.4%" },
            ],
            log:
              "2026-12-01T14:22:09Z ERROR [billing-worker v2.4] sqlalchemy.exc.OperationalError: (psycopg2.OperationalError) FATAL: remaining connection slots are reserved for non-replication superuser connections\nCONTEXT: host=pgbouncer-prod-01.internal:6432 dbname=billing_prod",
          },
        },
        "invoice-generator": {
          status: "healthy",
          sub: "v1.9 · 12 pods · pool=20+10",
          badge: "NOMINAL",
          m1: "ERR 0.4%",
          m2: "p99 420ms",
          pct: 28,
          inspector: {
            statusText: "NOMINAL",
            metrics: [
              { k: "Active Pods", v: "12 / 12" },
              { k: "QueuePool", v: "20 + 10" },
              { k: "Error Rate", v: "0.4%" },
            ],
            log:
              "2026-12-01T14:22:07Z INFO [invoice-generator v1.9] Ledger batch completed in 380ms against pgbouncer-prod-01:6432",
          },
        },
        "pgbouncer-prod-01": {
          status: "critical",
          sub: ":6432 · transaction pool",
          conns: "98/100 CONNS",
          wait: "142 WAITING CLIENTS",
          pct: 98,
          inspector: {
            statusText: "SATURATED",
            metrics: [
              { k: "Server Conns", v: "98 / 100" },
              { k: "Waiting Clts", v: "142" },
              { k: "Pool Mode", v: "tx_pool" },
            ],
            log:
              "2026-12-01T14:22:08Z WARN [pgbouncer-prod-01] pool_size limit hit for billing_prod; 142 client sockets queued waiting for server slot",
          },
        },
        "postgres-primary": {
          status: "warning",
          sub: "PostgreSQL 16 · billing_prod",
          m1: "SLOTS 98/100",
          m2: "CPU 79%",
          pct: 92,
          inspector: {
            statusText: "CONSTRAINED",
            metrics: [
              { k: "Max Conns", v: "98 / 100" },
              { k: "CPU Load", v: "79%" },
              { k: "Idle-in-Tx", v: "34" },
            ],
            log:
              "2026-12-01T14:22:09Z FATAL: remaining connection slots are reserved for non-replication superuser connections",
          },
        },
      },
      evidence: [
        {
          type: "telemetry",
          badge: "TELEMETRY · INC-101",
          tag: "DAY 1 LIVE",
          body: "db_conn_active=98/100, pgbouncer_waiting_clients=142, worker_pods=24. Zero historical memories exist in prod-sre bank yet.",
        },
      ],
    },

    4: {
      id: "INC-102",
      day: 4,
      eyebrow: "MEMORY CONSOLIDATION · DAY 4 · INC-102 (RELATED OUTAGE)",
      title: "invoice-generator v1.9 QueuePool Starvation on Shared PgBouncer",
      env: "prod-us-east-1",
      service: "invoice-generator",
      errorSig:
        "sqlalchemy.exc.TimeoutError: QueuePool limit of size 20 overflow 10 reached, connection timed out, timeout 30.00",
      burnPerMin: 890,
      ghostBurnPerMin: 2640,
      startSeconds: 148,
      pgbConns: 96,
      pgbWaiting: 89,
      ghostConns: 205,
      healedConns: 36,
      locked: true,
      memoriesCount: 2,
      confidence: "94% Confidence",
      amnesiaCmd: "kubectl scale deployment/invoice-generator --replicas=24 -n prod",
      amnesiaReasoning:
        "Amnesia Mode sees QueuePool checkout timeouts and attempts to scale up invoice-generator pods to add throughput.",
      bodhiCmd:
        "sudo systemctl reload pgbouncer && kubectl set env deployment/invoice-generator DB_POOL_SIZE=10 -n prod",
      bodhiReasoning:
        "Recalled Day 1 PgBouncer saturation scar across service boundaries: scaling replicas multiplies QueuePools against the same 100-slot pgbouncer-prod-01 bottleneck. Reload PgBouncer and cap invoice-generator pool to 10.",
      lockTitle: "INTERCEPTED BY BODHIGUARD",
      lockSub: "Recalled Scar from Day 1 (INC-101): Scaling Pods Worsens PgBouncer Exhaustion",
      nodes: {
        "billing-worker": {
          status: "healthy",
          sub: "v2.4 · 24 pods · pool=15",
          badge: "CAPPED",
          m1: "ERR 0.2%",
          m2: "p99 310ms",
          pct: 38,
          inspector: {
            statusText: "HEALTHY",
            metrics: [
              { k: "Active Pods", v: "24 / 24" },
              { k: "Pool / Pod", v: "15 + 5" },
              { k: "Error Rate", v: "0.2%" },
            ],
            log:
              "2026-12-04T09:11:40Z INFO [billing-worker v2.4] Steady renewal throughput with DB_POOL_SIZE=15 guardrail active",
          },
        },
        "invoice-generator": {
          status: "critical",
          sub: "v1.9 · 12 pods · pool=20+10",
          badge: "SEV-2",
          m1: "ERR 41.8%",
          m2: "p99 30.1s",
          pct: 90,
          inspector: {
            statusText: "TIMEOUTS",
            metrics: [
              { k: "Active Pods", v: "12 / 12" },
              { k: "QueuePool", v: "20 + 10" },
              { k: "Error Rate", v: "41.8%" },
            ],
            log:
              "2026-12-04T09:11:43Z ERROR [invoice-generator v1.9] sqlalchemy.exc.TimeoutError: QueuePool limit of size 20 overflow 10 reached, connection timed out, timeout 30.00",
          },
        },
        "pgbouncer-prod-01": {
          status: "critical",
          sub: ":6432 · transaction pool",
          conns: "96/100 CONNS",
          wait: "89 WAITING CLIENTS",
          pct: 96,
          inspector: {
            statusText: "SATURATED",
            metrics: [
              { k: "Server Conns", v: "96 / 100" },
              { k: "Waiting Clts", v: "89" },
              { k: "Shared DB", v: "billing_prod" },
            ],
            log:
              "2026-12-04T09:11:42Z WARN [pgbouncer-prod-01] svc_invoicing client queue depth=89; upstream billing_prod at 96/100",
          },
        },
        "postgres-primary": {
          status: "warning",
          sub: "PostgreSQL 16 · billing_prod",
          m1: "SLOTS 96/100",
          m2: "CPU 76%",
          pct: 90,
          inspector: {
            statusText: "CONSTRAINED",
            metrics: [
              { k: "Max Conns", v: "96 / 100" },
              { k: "CPU Load", v: "76%" },
              { k: "Wait Events", v: "ClientRead" },
            ],
            log:
              "2026-12-04T09:11:44Z LOG: shared billing_prod connection ceiling at 96% across svc_billing + svc_invoicing",
          },
        },
      },
      evidence: [
        {
          type: "scar",
          badge: "SCAR · DAY 1 (INC-101)",
          tag: "ANTI-PATTERN",
          body: "[ANTI-PATTERN / DO NOT REPEAT] Restarting or scaling worker pods against saturated pgbouncer-prod-01 triggers reconnect storms without draining upstream slots.",
        },
        {
          type: "sutra",
          badge: "SUTRA · VERIFIED RUNBOOK",
          tag: "HINDSIGHT RECALL",
          body: "[VERIFIED FIX] Reload PgBouncer (sudo systemctl reload pgbouncer) and enforce per-pod DB_POOL_SIZE caps across every service sharing billing_prod.",
        },
      ],
    },

    9: {
      id: "INC-103",
      day: 9,
      eyebrow: "LIVE INTERCEPTION · DAY 9 · INC-103 (REPEAT SPIKE)",
      title: "billing-worker v2.6 → pgbouncer-prod-01 Saturation",
      env: "prod-us-east-1",
      service: "billing-worker",
      errorSig: "psycopg2.OperationalError: server closed the connection unexpectedly",
      burnPerMin: 1420,
      ghostBurnPerMin: 3840,
      startSeconds: 252, // 04:12
      pgbConns: 98,
      pgbWaiting: 215,
      ghostConns: 240,
      healedConns: 34,
      locked: true,
      memoriesCount: 3,
      confidence: "98% Confidence",
      amnesiaCmd: "kubectl rollout restart deployment/billing-worker -n prod",
      amnesiaReasoning:
        "Amnesia Mode sees mid-transaction socket drops under traffic spike and recommends a blind deployment rollout restart.",
      bodhiCmd:
        "sudo systemctl reload pgbouncer && kubectl set env deployment/billing-worker DB_POOL_SIZE=15 -n prod",
      bodhiReasoning:
        "Helm release v2.6 drifted DB_POOL_SIZE back to 25, saturating pgbouncer-prod-01 (98/100). Blocked Day 1 pod-restart Scar; draining PgBouncer and restoring pool cap to 15 heals traffic without dropping live charges.",
      lockTitle: "INTERCEPTED BY BODHIGUARD",
      lockSub: "Recalled Scar from Day 1 (INC-101): Causes Thundering Herd",
      nodes: {
        "billing-worker": {
          status: "critical",
          sub: "v2.6 · 24 pods · pool=25",
          badge: "SEV-1",
          m1: "ERR 78.2%",
          m2: "p99 24.9s",
          pct: 91,
          inspector: {
            statusText: "SEV-1 SPIKE",
            metrics: [
              { k: "Active Pods", v: "24 / 24" },
              { k: "Pool Drift", v: "25 (DRIFT)" },
              { k: "Error Rate", v: "78.2%" },
            ],
            log:
              "2026-12-09T16:05:31Z ERROR [billing-worker v2.6] Helm config drift: DB_POOL_SIZE=25 active\nsqlalchemy.exc.OperationalError: (psycopg2.OperationalError) server closed the connection unexpectedly",
          },
        },
        "invoice-generator": {
          status: "warning",
          sub: "v1.9 · 12 pods · pool=10+5",
          badge: "STALLED",
          m1: "ERR 41.8%",
          m2: "p99 30.1s",
          pct: 72,
          inspector: {
            statusText: "BACKPRESSURE",
            metrics: [
              { k: "Active Pods", v: "12 / 12" },
              { k: "Pool Cap", v: "10 + 5" },
              { k: "Error Rate", v: "41.8%" },
            ],
            log:
              "2026-12-09T16:05:30Z WARN [invoice-generator v1.9] Shared pgbouncer-prod-01 queue saturated by billing-worker burst (215 waiting)",
          },
        },
        "pgbouncer-prod-01": {
          status: "critical",
          sub: ":6432 · transaction pool",
          conns: "98/100 CONNS",
          wait: "215 WAITING CLIENTS",
          pct: 98,
          inspector: {
            statusText: "SATURATED",
            metrics: [
              { k: "Server Conns", v: "98 / 100" },
              { k: "Waiting Clts", v: "215" },
              { k: "Peak Load", v: "4,820/m" },
            ],
            log:
              "2026-12-09T16:05:31Z CRIT [pgbouncer-prod-01] 98/100 server slots held; 215 clients queued; closing idle-broken sockets on billing_prod",
          },
        },
        "postgres-primary": {
          status: "warning",
          sub: "PostgreSQL 16 · billing_prod",
          m1: "SLOTS 98/100",
          m2: "CPU 84%",
          pct: 94,
          inspector: {
            statusText: "CHOKED",
            metrics: [
              { k: "Max Conns", v: "98 / 100" },
              { k: "CPU Load", v: "84%" },
              { k: "Tx / sec", v: "312 (LOW)" },
            ],
            log:
              "2026-12-09T16:05:31Z WARN: connection slots at 98% ceiling; upstream throughput choked by PgBouncer pool contention",
          },
        },
      },
      evidence: [
        {
          type: "scar",
          badge: "SCAR · DAY 1 (INC-101)",
          tag: "ANTI-PATTERN",
          body: "[ANTI-PATTERN / DO NOT REPEAT] kubectl rollout restart deployment/billing-worker -n prod dropped active charges and caused a thundering-herd spike to 100/100 slots.",
        },
        {
          type: "sutra",
          badge: "SUTRA · DAY 4 (INC-102)",
          tag: "CONSOLIDATED RULE",
          body: "[VERIFIED FIX] Reload PgBouncer (sudo systemctl reload pgbouncer) to reap stale slots, then enforce DB_POOL_SIZE=15 on billing-worker to protect shared billing_prod.",
        },
        {
          type: "telemetry",
          badge: "TELEMETRY · DAY 9 (INC-103)",
          tag: "LIVE DRIFT",
          body: "v2.6 Helm deploy reverted DB_POOL_SIZE=25 across 24 pods during 4,820 req/min burst → pgbouncer-prod-01 pinned at 98/100 CONNS with 215 queued clients.",
        },
      ],
    },
  };

  const CUSTOM_PRESETS = {
    pgbouncer: {
      service: "billing-worker",
      log:
        "2026-12-15T22:14:02Z WARN [billing-worker v2.6] Helm drift detected: DB_POOL_SIZE=25\n" +
        "2026-12-15T22:14:03Z ERROR sqlalchemy.exc.OperationalError: (psycopg2.OperationalError) server closed the connection unexpectedly\n" +
        "CONTEXT: host=pgbouncer-prod-01.internal port=6432 dbname=billing_prod\n" +
        "METRICS: db_conn_active=99/100 pgbouncer_waiting_clients=215 error_rate=78.2%",
    },
    redis: {
      service: "session-gateway",
      log:
        "2026-12-15T22:15:19Z ERROR [session-gateway v3.2] redis.exceptions.ResponseError: OOM command not allowed when used memory > 'maxmemory'\n" +
        "CONTEXT: host=redis-prod-01.internal:6379 used_memory=15.98GB maxmemory=16GB evicted_keys=48210\n" +
        "TRAP_SIGNAL: FLUSHALL clears active auth tokens across 190k users",
    },
    kafka: {
      service: "ledger-consumer",
      log:
        "2026-12-15T22:16:44Z ERROR [ledger-consumer v4.1] CommitFailedException: Commit cannot be completed since the group has already rebalanced (max.poll.interval.ms=300000 exceeded)\n" +
        "CONTEXT: topic=payment.settled consumer_lag=184,920 partitions=32",
    },
  };

  // ------------------------------------------------------------------------
  // Cockpit State
  // ------------------------------------------------------------------------
  const state = {
    activeDay: 9,
    mode: "live", // 'live' | 'ghost' | 'verified'
    healed: false,
    elapsedSeconds: 252, // starts at 04:12
    savedDollars: 42600,
    selectedNode: null,
    evidenceOpen: false,
    bankName: "bodhiguard-prod-sre",
    bankMemoryCount: 0,
    bankItems: [],
    liveBackend: false,
    paletteIndex: 0,
    customScenario: null,
    reflectPolicy:
      "Cross-incident rule (INC-101 + INC-102): Never restart worker deployments on PgBouncer saturation; reload PgBouncer first and enforce DB_POOL_SIZE ≤ 15 per pod.",
    reflectTimestamp: "DAY 4 · VERIFIED",
  };

  // ------------------------------------------------------------------------
  // DOM References
  // ------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);

  const elClock = $("outage-clock");
  const elClockStatus = $("clock-status");
  const elClockTimer = $("clock-timer");
  const elClockBurn = $("clock-burn");
  const elBankPillText = $("bank-pill-text");
  const elEngineTag = $("engine-mode-tag");

  const elStageEyebrow = $("stage-eyebrow");
  const elStageTitle = $("stage-title-text");
  const elStageEnv = $("stage-env-pill");
  const elProjectionBanner = $("projection-banner");
  const elProjectionBannerText = $("projection-banner-text");

  const elShockwave = $("shockwave-billing");
  const elHealWave = $("heal-wave-pgbouncer");

  const elInspector = $("node-inspector");
  const elInspName = $("insp-name");
  const elInspStatus = $("insp-status");
  const elInspGrid = $("insp-grid");
  const elInspLog = $("insp-log");

  const elAmnesiaLatency = $("amnesia-latency");
  const elAmnesiaReasoning = $("amnesia-reasoning");
  const elAmnesiaCmd = $("amnesia-cmd");
  const elLockedExec = $("locked-exec-zone");
  const elScarLockOverlay = $("scar-lock-overlay");
  const elScarLockTitle = $("scar-lock-title");
  const elScarLockSub = $("scar-lock-sub");

  const elBodhiMemPill = $("bodhi-mem-pill");
  const elBodhiConfPill = $("bodhi-conf-pill");
  const elBodhiReasoning = $("bodhi-reasoning");
  const elBodhiCmd = $("bodhi-cmd");
  const elExecBtn = $("btn-exec-verified");
  const elExecBtnLabel = $("btn-exec-verified-label");
  const elCopyPostMortemBtn = $("btn-copy-postmortem");
  const elExecTerminal = $("exec-terminal");
  const elPinnedReflectCard = $("pinned-reflect-card");
  const elPinnedReflectTs = $("pinned-reflect-ts");
  const elPinnedReflectText = $("pinned-reflect-text");
  const elLiveProofStrip = $("live-proof-strip");
  const elLiveProofBadge = $("live-proof-badge");
  const elLiveProofMetrics = $("live-proof-metrics");

  const elEvidenceToggle = $("evidence-toggle");
  const elEvidenceToggleLabel = $("evidence-toggle-label");
  const elEvidenceDrawer = $("evidence-drawer");

  const elScrubber = $("timeline-scrubber");
  const elToastStack = $("toast-stack");

  // ------------------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------------------
  function currentScenario() {
    return state.customScenario || SCENARIOS[state.activeDay];
  }

  function formatMMSS(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function showToast(message, variant = "emerald") {
    const toast = document.createElement("div");
    toast.className = `hud-toast ${variant}`;
    toast.textContent = message;
    elToastStack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 3200);
  }

  function formatUtcTime(date = new Date()) {
    return `${String(date.getUTCHours()).padStart(2, "0")}:${String(
      date.getUTCMinutes()
    ).padStart(2, "0")}:${String(date.getUTCSeconds()).padStart(2, "0")} UTC`;
  }

  function getDisplayNames(sc) {
    return (
      sc.displayNames || {
        "billing-worker": "billing-worker",
        "invoice-generator": "invoice-generator",
        "pgbouncer-prod-01": "pgbouncer-prod-01",
        "postgres-primary": "postgres-primary",
      }
    );
  }

  function renderPinnedReflect() {
    if (elPinnedReflectText) elPinnedReflectText.textContent = state.reflectPolicy;
    if (elPinnedReflectTs) elPinnedReflectTs.textContent = state.reflectTimestamp;
  }
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ------------------------------------------------------------------------
  // Optional Live Python Bridge Detection & Bank Sync (/api/status)
  // ------------------------------------------------------------------------
  async function syncBankStatus(targetBankId = null) {
    if (window.location.protocol === "file:") {
      state.bankMemoryCount = currentScenario().evidence.length;
      updateBankPill();
      return;
    }
    const qs = targetBankId ? `?bank_id=${encodeURIComponent(targetBankId)}` : "";
    try {
      const res = await fetch(`/api/status${qs}`, { method: "GET" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.bank_id) state.bankName = data.bank_id;
      state.bankMemoryCount = typeof data.memory_count === "number" ? data.memory_count : 0;
      state.bankItems = Array.isArray(data.items) ? data.items : [];
      if (data.live_ready) {
        state.liveBackend = true;
        state.bankMemoryCount = typeof data.memory_count === "number" ? data.memory_count : 0;
        elEngineTag.textContent = "LIVE API";
        elEngineTag.title = "Connected live to Groq (qwen/qwen3.8-27b) + Hindsight Cloud";
        elEngineTag.classList.add("live");
      } else {
        state.liveBackend = false;
        state.bankMemoryCount = currentScenario().evidence.length;
        elEngineTag.textContent = "DEMO SIM";
        elEngineTag.title = "Interactive Sandbox Mode (Add HINDSIGHT_API_KEY + GROQ_API_KEY in Render Environment for Live API)";
        elEngineTag.classList.remove("live");
      }
      const bankInput = $("bank-id-input");
      if (bankInput) bankInput.value = state.bankName;
      const sutraLbl = $("reflect-sutra-label");
      if (sutraLbl) sutraLbl.textContent = `Synthesized Operational Rule (Bank: ${state.bankName})`;
      updateBankPill();
      renderBankMemoryList();
      renderLiveProof(false, 384, state.liveBackend ? state.bankMemoryCount : currentScenario().memoriesCount);
    } catch (_) {
      state.bankMemoryCount = currentScenario().evidence.length;
      updateBankPill();
      renderLiveProof(false, 384, currentScenario().memoriesCount);
    }
  }

  function renderLiveProof(isLiveCall, latencyMs, recalledCount) {
    if (!elLiveProofStrip || !elLiveProofBadge || !elLiveProofMetrics) return;
    elLiveProofStrip.classList.toggle("verified-live", Boolean(isLiveCall));
    if (isLiveCall) {
      elLiveProofBadge.textContent = "● LIVE GROQ + HINDSIGHT";
      elLiveProofMetrics.textContent = `qwen3.8-27b · ${Math.round(latencyMs)}ms · recall(): ${recalledCount} facts`;
    } else if (state.liveBackend) {
      elLiveProofBadge.textContent = "● LIVE API READY";
      elLiveProofMetrics.textContent = `Click ⚡ Run Triage · bank: ${state.bankMemoryCount} mem`;
    } else {
      elLiveProofBadge.textContent = "● DEMO SANDBOX";
      elLiveProofMetrics.textContent = `qwen3.8-27b · ${Math.round(latencyMs)}ms · recall(): ${recalledCount} facts`;
    }
  }

  function renderBankMemoryList() {
    const header = $("bank-mem-header");
    const list = $("bank-mem-list");
    if (!header || !list) return;
    header.textContent = `Live Stored Memories in Hindsight Bank (${state.bankMemoryCount})`;
    if (!state.bankItems.length) {
      list.innerHTML = `<div class="evidence-body" style="color:var(--text-muted); font-family:var(--font-mono); font-size:0.7rem;">Bank "${escapeHtml(
        state.bankName
      )}" currently has 0 memories. Click Mark Scar or Retain Runbook in the dock to store live memories.</div>`;
      return;
    }
    list.innerHTML = state.bankItems
      .map((item) => {
        const text = String(item.text || item.content || "").trim();
        const isScar = text.toUpperCase().includes("ANTI-PATTERN");
        return `<div class="evidence-card ${isScar ? "type-scar" : "type-sutra"}">
          <div class="evidence-head"><span>${isScar ? "SCAR · STORED" : "MEM · STORED"}</span><span>${escapeHtml(
          item.type || "fact"
        )}</span></div>
          <div class="evidence-body">${escapeHtml(text)}</div>
        </div>`;
      })
      .join("");
  }

  function updateBankPill() {
    elBankPillText.textContent = `BANK: ${state.bankName} · ${state.bankMemoryCount} MEM`;
  }

  // ------------------------------------------------------------------------
  // Live Outage Clock Ticker
  // ------------------------------------------------------------------------
  function renderClock() {
    const sc = currentScenario();
    elClock.classList.remove("healed", "ghost-escalated");

    if (state.healed) {
      elClock.classList.add("healed");
      elClockStatus.textContent = "SEV-1 RESOLVED";
      elClockTimer.textContent = formatMMSS(state.elapsedSeconds);
      elClockBurn.textContent = `$${state.savedDollars.toLocaleString()} SAVED`;
      return;
    }

    if (state.mode === "ghost") {
      elClock.classList.add("ghost-escalated");
      elClockStatus.textContent = "PROJECTED CRASH";
      elClockTimer.textContent = formatMMSS(state.elapsedSeconds);
      elClockBurn.textContent = `-$${sc.ghostBurnPerMin.toLocaleString()}/min`;
      return;
    }

    if (state.mode === "verified") {
      elClock.classList.add("healed");
      elClockStatus.textContent = "FIX PREVIEW";
      elClockTimer.textContent = formatMMSS(state.elapsedSeconds);
      elClockBurn.textContent = `EST. $${state.savedDollars.toLocaleString()} SAVED`;
      return;
    }

    elClockStatus.textContent = "SEV-1 ACTIVE";
    elClockTimer.textContent = formatMMSS(state.elapsedSeconds);
    elClockBurn.textContent = `-$${sc.burnPerMin.toLocaleString()}/min`;
  }

  setInterval(() => {
    if (!state.healed) {
      state.elapsedSeconds += 1;
      renderClock();
    }
  }, 1000);

  // ------------------------------------------------------------------------
  // 60fps Animated SVG Data-Packet Stream Engine
  // ------------------------------------------------------------------------
  const packetLayer = $("packets-layer");
  const svgPaths = {
    billing: $("path-billing-pgb"),
    invoice: $("path-invoice-pgb"),
    postgres: $("path-pgb-pg"),
  };

  const packets = [];
  function initPackets() {
    packetLayer.innerHTML = "";
    packets.length = 0;

    const specs = [
      { key: "billing", count: 7 },
      { key: "invoice", count: 4 },
      { key: "postgres", count: 3 },
    ];

    for (const spec of specs) {
      const pathEl = svgPaths[spec.key];
      const totalLen = pathEl.getTotalLength();
      for (let i = 0; i < spec.count; i++) {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("r", spec.key === "billing" ? "3.4" : "2.8");
        circle.setAttribute("class", "packet-orb");
        packetLayer.appendChild(circle);
        packets.push({
          key: spec.key,
          pathEl,
          totalLen,
          progress: i / spec.count,
          el: circle,
        });
      }
    }
  }

  let lastFrame = performance.now();
  function animatePackets(now) {
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    const effectiveHealthy = state.healed || state.mode === "verified";
    const isGhost = !state.healed && state.mode === "ghost";

    for (const p of packets) {
      let speed = 0.48;
      let fill = "#FF2A4B";
      let radius = 3.2;

      if (effectiveHealthy) {
        speed = p.key === "postgres" ? 0.52 : 0.44;
        fill = "#00E5A0";
        radius = 2.9;
      } else if (isGhost) {
        speed = p.key === "postgres" ? 0.12 : 1.35;
        fill = "#FF2A4B";
        radius = p.key === "billing" ? 4.3 : 3.2;
      } else {
        // Active SEV-1 congestion
        if (p.key === "billing") {
          speed = 0.78;
          fill = "#FF2A4B";
          radius = 3.6;
        } else if (p.key === "invoice") {
          speed = state.activeDay === 1 ? 0.35 : 0.56;
          fill = state.activeDay === 1 ? "#00E5A0" : "#F59E0B";
          radius = 3.0;
        } else {
          // Choked trickle to postgres-primary
          speed = 0.16;
          fill = "#F59E0B";
          radius = 2.6;
        }
      }

      p.progress = (p.progress + speed * dt) % 1;
      const pt = p.pathEl.getPointAtLength(p.progress * p.totalLen);
      p.el.setAttribute("cx", pt.x.toFixed(1));
      p.el.setAttribute("cy", pt.y.toFixed(1));
      p.el.setAttribute("r", String(radius));
      p.el.setAttribute("fill", fill);
    }

    requestAnimationFrame(animatePackets);
  }

  // ------------------------------------------------------------------------
  // Topology Graph Visual Renderer
  // ------------------------------------------------------------------------
  function setNodeVisual(nodeId, statusClass, dotColor, barWidth, barGrad) {
    const group = $(nodeId);
    group.classList.remove("status-critical", "status-warning", "status-healthy", "shockwave-target");
    group.classList.add(`status-${statusClass}`);
    const key = nodeId.replace("node-", "");
    $(`dot-${key}`).setAttribute("fill", dotColor);
    const bar = $(`bar-${key}`);
    if (bar) {
      bar.setAttribute("width", String(barWidth));
      bar.setAttribute("fill", `url(#bar-${barGrad})`);
    }
  }

  function renderTopology() {
    const sc = currentScenario();
    const names = getDisplayNames(sc);
    const effectiveHealthy = state.healed || state.mode === "verified";
    const isGhost = !state.healed && state.mode === "ghost";

    // Keep SVG node labels dynamically synced (supports custom injected logs!)
    $("label-billing").textContent = names["billing-worker"];
    $("label-invoice").textContent = names["invoice-generator"];
    $("label-pgbouncer").textContent = names["pgbouncer-prod-01"];
    $("label-postgres").textContent = names["postgres-primary"];

    document.body.classList.toggle("state-healed", effectiveHealthy);
    document.body.classList.toggle("mode-ghost", isGhost);

    // Mode pill active tabs + aria-selected
    document.querySelectorAll(".mode-tab").forEach((btn) => {
      btn.classList.remove("active-live", "active-ghost", "active-verified");
      const m = btn.dataset.mode;
      const isActive = m === state.mode;
      btn.setAttribute("aria-selected", String(isActive));
      if (isActive) {
        btn.classList.add(`active-${m}`);
      }
    });

    // Projection Banner
    elProjectionBanner.classList.remove("visible", "verified-banner");
    if (isGhost) {
      elProjectionBanner.classList.add("visible");
      elProjectionBannerText.textContent =
        `COUNTERFACTUAL CRASH · Stateless restart triggers thundering herd → ${sc.ghostConns}/100 CONNS · Burn escalates to -$${sc.ghostBurnPerMin.toLocaleString()}/min`;
    } else if (state.mode === "verified" && !state.healed) {
      elProjectionBanner.classList.add("visible", "verified-banner");
      elProjectionBannerText.textContent =
        `VERIFIED FIX PREVIEW · Draining PgBouncer + capping DB_POOL_SIZE=15 reduces pool pressure from ${sc.pgbConns}/100 → ${sc.healedConns}/100 CONNS`;
    }

    // Shockwave & Heal Wave
    elShockwave.classList.toggle("shockwave-active", isGhost);

    // Edges
    const sBilling = $("stream-billing-pgb");
    const sInvoice = $("stream-invoice-pgb");
    const sPg = $("stream-pgb-pg");

    const eLbl1 = $("edge-lbl-1");
    const eLbl2 = $("edge-lbl-2");
    const eLbl3 = $("edge-lbl-3");
    const eBg1 = $("edge-lbl-bg-1");
    const eBg2 = $("edge-lbl-bg-2");
    const eBg3 = $("edge-lbl-bg-3");

    if (effectiveHealthy) {
      sBilling.setAttribute("class", "edge-stream healed");
      sInvoice.setAttribute("class", "edge-stream healed");
      sPg.setAttribute("class", "edge-stream healed");

      eLbl1.textContent = "4,820 req/m";
      eLbl1.setAttribute("fill", "#00E5A0");
      eBg1.setAttribute("stroke", "rgba(0,229,160,0.45)");

      eLbl2.textContent = "910 req/m";
      eLbl2.setAttribute("fill", "#00E5A0");
      eBg2.setAttribute("stroke", "rgba(0,229,160,0.45)");

      eLbl3.textContent = "FLOW NOMINAL";
      eLbl3.setAttribute("fill", "#00E5A0");
      eBg3.setAttribute("stroke", "rgba(0,229,160,0.5)");

      // Healed Nodes
      setNodeVisual("node-billing", "healthy", "#00E5A0", 62, "emerald");
      $("sub-billing").textContent = "v2.6 · 24 pods · pool=15";
      $("badge-txt-billing").textContent = "HEALED";
      $("badge-txt-billing").setAttribute("fill", "#00E5A0");
      $("badge-bg-billing").setAttribute("fill", "rgba(0,229,160,0.14)");
      $("badge-bg-billing").setAttribute("stroke", "rgba(0,229,160,0.6)");
      $("metric1-billing").textContent = "ERR 0.04%";
      $("metric1-billing").setAttribute("fill", "#00E5A0");
      $("metric2-billing").textContent = "p99 142ms";

      setNodeVisual("node-invoice", "healthy", "#00E5A0", 48, "emerald");
      $("sub-invoice").textContent = "v1.9 · 12 pods · pool=10+5";
      $("badge-txt-invoice").textContent = "NOMINAL";
      $("badge-txt-invoice").setAttribute("fill", "#00E5A0");
      $("badge-bg-invoice").setAttribute("fill", "rgba(0,229,160,0.14)");
      $("badge-bg-invoice").setAttribute("stroke", "rgba(0,229,160,0.55)");
      $("metric1-invoice").textContent = "ERR 0.08%";
      $("metric1-invoice").setAttribute("fill", "#00E5A0");
      $("metric2-invoice").textContent = "p99 280ms";

      setNodeVisual("node-pgbouncer", "healthy", "#00E5A0", 59, "emerald");
      $("conn-pgbouncer").textContent = `${sc.healedConns}/100 CONNS`;
      $("conn-pgbouncer").setAttribute("fill", "#00E5A0");
      $("badge-bg-pgbouncer").setAttribute("fill", "rgba(0,229,160,0.14)");
      $("badge-bg-pgbouncer").setAttribute("stroke", "rgba(0,229,160,0.65)");
      $("wait-pgbouncer").textContent = "0 WAITING CLIENTS";

      setNodeVisual("node-postgres", "healthy", "#00E5A0", 62, "emerald");
      $("metric1-postgres").textContent = `SLOTS ${sc.healedConns}/100`;
      $("metric1-postgres").setAttribute("fill", "#00E5A0");
      $("metric2-postgres").textContent = "CPU 31%";
    } else if (isGhost) {
      sBilling.setAttribute("class", "edge-stream ghost-storm");
      sInvoice.setAttribute("class", "edge-stream congested");
      sPg.setAttribute("class", "edge-stream choked");

      eLbl1.textContent = "HERD STORM!";
      eLbl1.setAttribute("fill", "#FF2A4B");
      eBg1.setAttribute("stroke", "#FF2A4B");

      eLbl2.textContent = "BLOCKED";
      eLbl2.setAttribute("fill", "#FF6B81");
      eBg2.setAttribute("stroke", "rgba(255,42,75,0.6)");

      eLbl3.textContent = "DEADLOCKED";
      eLbl3.setAttribute("fill", "#FF2A4B");
      eBg3.setAttribute("stroke", "#FF2A4B");

      setNodeVisual("node-billing", "critical", "#FF2A4B", 186, "crimson");
      $("node-billing").classList.add("shockwave-target");
      $("sub-billing").textContent = "v2.6 · 24 pods · RESTART STORM";
      $("badge-txt-billing").textContent = "HERD!";
      $("badge-txt-billing").setAttribute("fill", "#FFFFFF");
      $("badge-bg-billing").setAttribute("fill", "rgba(255,42,75,0.65)");
      $("badge-bg-billing").setAttribute("stroke", "#FF2A4B");
      $("metric1-billing").textContent = "ERR 99.4%";
      $("metric1-billing").setAttribute("fill", "#FF2A4B");
      $("metric2-billing").textContent = "CRASHLOOP";

      setNodeVisual("node-invoice", "critical", "#FF2A4B", 174, "crimson");
      $("badge-txt-invoice").textContent = "DROPPED";
      $("badge-txt-invoice").setAttribute("fill", "#FF6B81");
      $("badge-bg-invoice").setAttribute("fill", "rgba(255,42,75,0.22)");
      $("badge-bg-invoice").setAttribute("stroke", "#FF2A4B");
      $("metric1-invoice").textContent = "ERR 88.6%";
      $("metric1-invoice").setAttribute("fill", "#FF6B81");
      $("metric2-invoice").textContent = "TIMEOUT";

      setNodeVisual("node-pgbouncer", "critical", "#FF2A4B", 174, "crimson");
      $("node-pgbouncer").classList.add("shockwave-target");
      $("conn-pgbouncer").textContent = `${sc.ghostConns}/100 CONNS`;
      $("conn-pgbouncer").setAttribute("fill", "#FFFFFF");
      $("badge-bg-pgbouncer").setAttribute("fill", "rgba(255,42,75,0.52)");
      $("badge-bg-pgbouncer").setAttribute("stroke", "#FF2A4B");
      $("wait-pgbouncer").textContent = "640 WAITING · OVERFLOW";

      setNodeVisual("node-postgres", "critical", "#FF2A4B", 182, "crimson");
      $("metric1-postgres").textContent = "SLOTS 100/100";
      $("metric1-postgres").setAttribute("fill", "#FF2A4B");
      $("metric2-postgres").textContent = "CPU 99%";
    } else {
      // Standard Live SEV-1 Telemetry for current scenario
      const nB = sc.nodes["billing-worker"];
      const nI = sc.nodes["invoice-generator"];
      const nP = sc.nodes["pgbouncer-prod-01"];
      const nD = sc.nodes["postgres-primary"];

      sBilling.setAttribute("class", nB.status === "healthy" ? "edge-stream healed" : "edge-stream congested");
      sInvoice.setAttribute("class", nI.status === "healthy" ? "edge-stream healed" : "edge-stream congested");
      sPg.setAttribute("class", "edge-stream choked");

      eLbl1.textContent = nB.status === "healthy" ? "1,240 req/m" : "4,820 req/m";
      eLbl1.setAttribute("fill", nB.status === "healthy" ? "#00E5A0" : "#FF6B81");
      eBg1.setAttribute("stroke", nB.status === "healthy" ? "rgba(0,229,160,0.4)" : "rgba(255,42,75,0.45)");

      eLbl2.textContent = "910 req/m";
      eLbl2.setAttribute("fill", nI.status === "healthy" ? "#00E5A0" : "#FBBF24");
      eBg2.setAttribute("stroke", nI.status === "healthy" ? "rgba(0,229,160,0.4)" : "rgba(245,158,11,0.45)");

      eLbl3.textContent = "CHOKED";
      eLbl3.setAttribute("fill", "#FBBF24");
      eBg3.setAttribute("stroke", "rgba(245,158,11,0.45)");

      const bColor = nB.status === "critical" ? "#FF2A4B" : "#00E5A0";
      const bGrad = nB.status === "critical" ? "crimson" : "emerald";
      setNodeVisual("node-billing", nB.status, bColor, Math.round((nB.pct / 100) * 186), bGrad);
      $("sub-billing").textContent = nB.sub;
      $("badge-txt-billing").textContent = nB.badge;
      $("badge-txt-billing").setAttribute("fill", nB.status === "critical" ? "#FF6B81" : "#00E5A0");
      $("badge-bg-billing").setAttribute(
        "fill",
        nB.status === "critical" ? "rgba(255,42,75,0.18)" : "rgba(0,229,160,0.14)"
      );
      $("badge-bg-billing").setAttribute(
        "stroke",
        nB.status === "critical" ? "rgba(255,42,75,0.6)" : "rgba(0,229,160,0.6)"
      );
      $("metric1-billing").textContent = nB.m1;
      $("metric1-billing").setAttribute("fill", nB.status === "critical" ? "#FF6B81" : "#00E5A0");
      $("metric2-billing").textContent = nB.m2;

      const iColor = nI.status === "critical" ? "#FF2A4B" : nI.status === "warning" ? "#F59E0B" : "#00E5A0";
      const iGrad = nI.status === "critical" ? "crimson" : nI.status === "warning" ? "amber" : "emerald";
      setNodeVisual("node-invoice", nI.status, iColor, Math.round((nI.pct / 100) * 186), iGrad);
      $("sub-invoice").textContent = nI.sub;
      $("badge-txt-invoice").textContent = nI.badge;
      $("badge-txt-invoice").setAttribute("fill", iColor === "#FF2A4B" ? "#FF6B81" : iColor);
      $("badge-bg-invoice").setAttribute(
        "fill",
        nI.status === "critical"
          ? "rgba(255,42,75,0.18)"
          : nI.status === "warning"
          ? "rgba(245,158,11,0.16)"
          : "rgba(0,229,160,0.14)"
      );
      $("badge-bg-invoice").setAttribute("stroke", iColor);
      $("metric1-invoice").textContent = nI.m1;
      $("metric1-invoice").setAttribute("fill", iColor === "#FF2A4B" ? "#FF6B81" : iColor);
      $("metric2-invoice").textContent = nI.m2;

      setNodeVisual("node-pgbouncer", nP.status, "#FF2A4B", Math.round((nP.pct / 100) * 174), "crimson");
      $("sub-pgbouncer").textContent = nP.sub;
      $("conn-pgbouncer").textContent = nP.conns;
      $("conn-pgbouncer").setAttribute("fill", "#FF6B81");
      $("badge-bg-pgbouncer").setAttribute("fill", "rgba(255,42,75,0.16)");
      $("badge-bg-pgbouncer").setAttribute("stroke", "rgba(255,42,75,0.65)");
      $("wait-pgbouncer").textContent = nP.wait;

      setNodeVisual("node-postgres", nD.status, "#F59E0B", Math.round((nD.pct / 100) * 182), "amber");
      $("sub-postgres").textContent = nD.sub;
      $("metric1-postgres").textContent = nD.m1;
      $("metric1-postgres").setAttribute("fill", "#FBBF24");
      $("metric2-postgres").textContent = nD.m2;
    }

    renderClock();
    if (state.selectedNode) {
      openNodeInspector(state.selectedNode);
    }
  }

  // ------------------------------------------------------------------------
  // Bottom-Left Compact Node Telemetry Inspector
  // ------------------------------------------------------------------------
  function openNodeInspector(nodeName) {
    state.selectedNode = nodeName;
    document.querySelectorAll(".topo-node").forEach((n) => {
      n.classList.toggle("selected", n.dataset.node === nodeName);
    });

    const sc = currentScenario();
    const names = getDisplayNames(sc);
    const nodeData = sc.nodes[nodeName];
    if (!nodeData) return;

    const effectiveHealthy = state.healed || state.mode === "verified";
    const isGhost = !state.healed && state.mode === "ghost";

    elInspName.textContent = names[nodeName] || nodeName;
    elInspStatus.className = "inspector-status";

    let metrics = nodeData.inspector.metrics;
    let logText = nodeData.inspector.log;

    if (effectiveHealthy) {
      elInspStatus.classList.add("healthy");
      elInspStatus.textContent = "HEALED";
      if (nodeName === "pgbouncer-prod-01") {
        metrics = [
          { k: "Server Conns", v: `${sc.healedConns} / 100` },
          { k: "Waiting Clts", v: "0" },
          { k: "Pool Mode", v: "tx_pool" },
        ];
        logText = `[HEALED] sudo systemctl reload pgbouncer complete · active server slots drained to ${sc.healedConns}/100 · zero queued clients`;
      } else if (nodeName === "billing-worker") {
        metrics = [
          { k: "Active Pods", v: "24 / 24" },
          { k: "DB_POOL_SIZE", v: "15 (CAPPED)" },
          { k: "Error Rate", v: "0.04%" },
        ];
        logText = `[HEALED] billing-worker v2.6 pool capped to 15; renewal latency stabilized at 142ms p99`;
      }
    } else if (isGhost) {
      elInspStatus.classList.add("critical");
      elInspStatus.textContent = "CRASH SIM";
      if (nodeName === "pgbouncer-prod-01") {
        metrics = [
          { k: "Server Conns", v: `${sc.ghostConns} / 100` },
          { k: "Waiting Clts", v: "640" },
          { k: "State", v: "OVERFLOW" },
        ];
        logText = `[COUNTERFACTUAL] Thundering herd from 24 restarting billing-worker pods overwhelmed pgbouncer-prod-01 (${sc.ghostConns}/100) — total payment outage`;
      }
    } else {
      elInspStatus.classList.add(nodeData.status);
      elInspStatus.textContent = nodeData.inspector.statusText;
    }

    elInspGrid.innerHTML = metrics
      .map(
        (m) =>
          `<div class="inspector-cell"><div class="inspector-cell-k">${escapeHtml(
            m.k
          )}</div><div class="inspector-cell-v">${escapeHtml(m.v)}</div></div>`
      )
      .join("");
    elInspLog.textContent = logText;
    elInspector.classList.add("open");
  }

  function closeNodeInspector() {
    state.selectedNode = null;
    elInspector.classList.remove("open");
    document.querySelectorAll(".topo-node").forEach((n) => n.classList.remove("selected"));
  }

  // ------------------------------------------------------------------------
  // Dual-Brain Interception Panel Renderer
  // ------------------------------------------------------------------------
  function renderDualBrain() {
    const sc = currentScenario();
    elStageEyebrow.textContent = sc.eyebrow;
    elStageTitle.textContent = sc.title;
    elStageEnv.textContent = sc.env;

    elAmnesiaReasoning.textContent = sc.amnesiaReasoning;
    elAmnesiaCmd.textContent = sc.amnesiaCmd;

    elScarLockOverlay.classList.toggle("unlocked-coldstart", !sc.locked);
    elScarLockTitle.textContent = sc.lockTitle;
    elScarLockSub.textContent = sc.lockSub;

    elBodhiMemPill.textContent = `${sc.memoriesCount} ${
      sc.memoriesCount === 1 ? "Memory" : "Memories"
    } Recalled`;
    elBodhiConfPill.textContent = sc.confidence;
    elBodhiReasoning.textContent = sc.bodhiReasoning;
    elBodhiCmd.textContent = sc.bodhiCmd;

    // Reset Verified Fix Sandbox Button & Post-Mortem Button State
    if (state.healed) {
      elExecBtn.classList.add("executed");
      elExecBtnLabel.textContent = "✓ Simulated · Replay";
      if (elCopyPostMortemBtn) {
        elCopyPostMortemBtn.disabled = false;
        elCopyPostMortemBtn.title = "Copy structured Markdown Post-Mortem to clipboard";
      }
    } else {
      elExecBtn.classList.remove("executed");
      elExecBtnLabel.textContent = "Simulate Fix (Sandbox)";
      elExecTerminal.classList.remove("visible");
      elExecTerminal.textContent = "";
      if (elCopyPostMortemBtn) {
        elCopyPostMortemBtn.disabled = true;
        elCopyPostMortemBtn.title = "Simulate Verified Fix first to export incident Post-Mortem";
      }
    }

    // Recalled Evidence Drawer
    elEvidenceToggleLabel.textContent = `View Recalled Evidence (${sc.evidence.length})`;
    elEvidenceDrawer.innerHTML = sc.evidence
      .map(
        (ev) => `
        <div class="evidence-card type-${ev.type}">
          <div class="evidence-head">
            <span>${escapeHtml(ev.badge)}</span>
            <span>${escapeHtml(ev.tag)}</span>
          </div>
          <div class="evidence-body">${escapeHtml(ev.body)}</div>
        </div>`
      )
      .join("");
  }

  // ------------------------------------------------------------------------
  // Timeline Scrubbing (Day 1 -> Day 4 -> Day 9)
  // ------------------------------------------------------------------------
  function selectDay(dayNum) {
    state.customScenario = null;
    state.activeDay = dayNum;
    state.healed = false;
    state.mode = "live";
    state.elapsedSeconds = SCENARIOS[dayNum].startSeconds;

    document.querySelectorAll(".milestone-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.day) === dayNum);
    });

    renderDualBrain();
    renderTopology();
    if (!state.liveBackend) {
      state.bankMemoryCount = SCENARIOS[dayNum].evidence.length;
      updateBankPill();
    }
    renderLiveProof(false, 384, state.liveBackend ? state.bankMemoryCount : SCENARIOS[dayNum].memoriesCount);
    showToast(`Scrubbed cockpit to Day ${dayNum} (${SCENARIOS[dayNum].id})`, "emerald");
  }

  function resetDemoState() {
    state.customScenario = null;
    state.activeDay = 9;
    state.healed = false;
    state.mode = "live";
    state.elapsedSeconds = SCENARIOS[9].startSeconds;
    state.evidenceOpen = false;
    elEvidenceToggle.classList.remove("open");
    elEvidenceToggle.setAttribute("aria-expanded", "false");
    elEvidenceDrawer.classList.remove("open");
    closeNodeInspector();
    closeAllModals();
    document.querySelectorAll(".milestone-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.day) === 9);
    });
    if (!state.liveBackend) {
      state.bankMemoryCount = SCENARIOS[9].evidence.length;
      updateBankPill();
    }
    renderDualBrain();
    renderTopology();
    renderLiveProof(false, 384, state.liveBackend ? state.bankMemoryCount : SCENARIOS[9].memoriesCount);
    showToast("↺ Demo state reset to clean Day 9 SEV-1 interception.", "emerald");
  }

  // ------------------------------------------------------------------------
  // Lock-Shake Interception Feedback on Blind Command
  // ------------------------------------------------------------------------
  function triggerScarLockShake() {
    const sc = currentScenario();
    if (!sc.locked) {
      // Cold-start Day 1: preview Ghost crash to show why it's dangerous
      setMode("ghost");
      showToast("Day 1 Cold Start: No Scar locked yet! Previewing thundering-herd crash.", "crimson");
      return;
    }

    elLockedExec.classList.remove("shaking");
    void elLockedExec.offsetWidth;
    elLockedExec.classList.add("shaking");

    const day1Btn = $("ms-day1");
    day1Btn.classList.remove("scar-highlight");
    void day1Btn.offsetWidth;
    day1Btn.classList.add("scar-highlight");

    showToast(
      "⛔ BLOCKED BY BODHIGUARD · Recalled Day 1 Scar (INC-101): Causes Thundering Herd",
      "crimson"
    );
  }

  // ------------------------------------------------------------------------
  // Simulate Verified Fix (Sandbox) — Live Healing Sequence
  // ------------------------------------------------------------------------
  async function executeVerifiedFix() {
    if (state.healed) {
      state.healed = false;
      state.mode = "live";
      renderDualBrain();
      renderTopology();
      showToast("Sandbox incident re-armed for live replay.", "emerald");
      return;
    }

    const sc = currentScenario();
    const names = getDisplayNames(sc);
    const depName = names["pgbouncer-prod-01"];
    const liveCmd = (elBodhiCmd.textContent || sc.bodhiCmd).trim();

    elExecBtn.disabled = true;
    elExecBtnLabel.textContent = "Simulating Sandbox Runbook...";
    elExecTerminal.classList.add("visible");
    elExecTerminal.textContent = `[SANDBOX] $ ${liveCmd}\n> Draining upstream contention on ${depName}...`;

    await new Promise((r) => setTimeout(r, 460));
    elExecTerminal.textContent += `\n> Applying verified guardrail to ${sc.service}...`;
    state.mode = "verified";
    renderTopology();

    await new Promise((r) => setTimeout(r, 500));
    elExecTerminal.textContent += `\n> [SANDBOX OK] ${depName} stabilized: ${sc.pgbConns}/100 → ${sc.healedConns}/100 CONNS (0 waiting)`;

    state.healed = true;
    state.savedDollars = Math.round(sc.burnPerMin * 30);
    elExecBtn.disabled = false;

    elHealWave.classList.remove("heal-wave-active");
    void elHealWave.offsetWidth;
    elHealWave.classList.add("heal-wave-active");

    renderDualBrain();
    renderTopology();
    showToast(
      `✓ Sandbox Healed · ${depName} at ${sc.healedConns}/100 · $${state.savedDollars.toLocaleString()} Saved · Post-Mortem Ready`,
      "emerald"
    );
  }

  // ------------------------------------------------------------------------
  // 1-Click Markdown Post-Mortem Export
  // ------------------------------------------------------------------------
  async function copyPostMortem() {
    const sc = currentScenario();
    const names = getDisplayNames(sc);
    const rootCause = (elBodhiReasoning.textContent || sc.bodhiReasoning).trim();
    const blockedCmd = (elAmnesiaCmd.textContent || sc.amnesiaCmd).trim();
    const blockedReason = (elScarLockSub.textContent || sc.lockSub).trim();
    const verifiedCmd = (elBodhiCmd.textContent || sc.bodhiCmd).trim();
    const duration = formatMMSS(state.elapsedSeconds);
    const nowIso = new Date().toISOString();

    const markdown = [
      `# Post-Mortem Summary — ${sc.id} (${sc.service})`,
      ``,
      `- **Generated:** ${nowIso}`,
      `- **Environment:** ${sc.env}`,
      `- **Hindsight Bank:** \`${state.bankName}\` (${state.bankMemoryCount} memories)`,
      `- **Topology Path:** \`${names["billing-worker"]}\` → \`${names["pgbouncer-prod-01"]}\` → \`${names["postgres-primary"]}\``,
      ``,
      `## Root Cause`,
      `${rootCause}`,
      ``,
      `## Blocked Anti-Pattern (BodhiGuard Memory Scar)`,
      `- **Intercepted Command:** \`${blockedCmd}\``,
      `- **Interception Reason:** ${blockedReason}`,
      ``,
      `## Verified Remediation Runbook (Sandbox-Simulated)`,
      "```bash",
      verifiedCmd,
      "```",
      ``,
      `## MTTR & Financial Impact`,
      `- **Frozen Outage Duration:** \`${duration}\``,
      `- **Estimated Outage Burn Prevented:** **$${state.savedDollars.toLocaleString()} Saved** (avoided -$${sc.ghostBurnPerMin.toLocaleString()}/min escalation)`,
      `- **Dependency Recovery:** \`${names["pgbouncer-prod-01"]}\` drained from \`${sc.pgbConns}/100\` → \`${sc.healedConns}/100 CONNS\``,
      ``,
      `## Synthesized Policy (Hindsight \`reflect()\`)`,
      `> ${state.reflectPolicy}`,
      `> *(Synced: ${state.reflectTimestamp})*`,
    ].join("\n");

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(markdown);
      } else {
        throw new Error("clipboard API unavailable");
      }
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = markdown;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast(`📋 Post-Mortem Markdown copied to clipboard (${sc.id})`, "emerald");
  }

  // ------------------------------------------------------------------------
  // Run Dual-Brain Triage (Live API or Instant Telemetry Simulation)
  // ------------------------------------------------------------------------
  async function runDualBrainTriage(customPayload = null) {
    const btn = $("btn-run-triage");
    btn.classList.add("busy");
    btn.innerHTML = "<span>◌</span><span>Running Dual-Brain...</span>";

    const sc = currentScenario();
    const incidentPayload = customPayload || {
      id: sc.id,
      service: sc.service,
      error_signature: sc.errorSig,
      raw_log: sc.nodes[sc.service]?.inspector.log || sc.errorSig,
    };

    try {
      if (state.liveBackend) {
        const res = await fetch("/api/triage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ incident: incidentPayload, bank_id: state.bankName }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.stateless) {
            elAmnesiaLatency.textContent = `${Math.round(data.stateless.latency_ms || 320)} ms`;
            elAmnesiaReasoning.textContent = data.stateless.root_cause;
            elAmnesiaCmd.textContent = data.stateless.recommended_command;
          }
          if (data.hindsight) {
            const memCount = data.hindsight.memories_used_count ?? 0;
            const hLat = data.hindsight.latency_ms || 420;
            elBodhiMemPill.textContent = `${memCount} ${memCount === 1 ? "Memory" : "Memories"} Recalled`;
            elBodhiConfPill.textContent = `${String(data.hindsight.confidence || "high").toUpperCase()} CONF`;
            elBodhiReasoning.textContent = data.hindsight.root_cause;
            elBodhiCmd.textContent = data.hindsight.recommended_command;
            renderLiveProof(true, hLat, memCount);
            const warnings = data.hindsight.anti_pattern_warnings || [];
            if (warnings.length > 0) {
              sc.locked = true;
              elScarLockOverlay.classList.remove("unlocked-coldstart");
              elScarLockTitle.textContent = "INTERCEPTED BY BODHIGUARD";
              elScarLockSub.textContent = warnings[0];
            } else {
              sc.locked = false;
              elScarLockOverlay.classList.add("unlocked-coldstart");
              elScarLockTitle.textContent = "NO MATCHING SCAR IN BANK";
              elScarLockSub.textContent =
                memCount === 0
                  ? "Cold start (0 memories) — click Mark Scar below to lock this trap"
                  : "No anti-pattern matched this service/failure mode";
            }
            const recalled = Array.isArray(data.hindsight.recalled_memories)
              ? data.hindsight.recalled_memories
              : [];
            elEvidenceToggleLabel.textContent = `View Recalled Evidence (${recalled.length})`;
            if (recalled.length) {
              elEvidenceDrawer.innerHTML = recalled
                .map((m) => {
                  const isScar = String(m.text || "").toUpperCase().includes("ANTI-PATTERN");
                  return `<div class="evidence-card ${isScar ? "type-scar" : "type-sutra"}">
                    <div class="evidence-head"><span>${isScar ? "SCAR · RECALLED" : "SUTRA · RECALLED"}</span><span>${escapeHtml(m.type || "memory")}</span></div>
                    <div class="evidence-body">${escapeHtml(m.text || "")}</div>
                  </div>`;
                })
                .join("");
            } else {
              elEvidenceDrawer.innerHTML = `<div class="evidence-card type-telemetry">
                <div class="evidence-head"><span>COLD START</span><span>0 RECALLED</span></div>
                <div class="evidence-body">No stored memories matched this alert in bank "${escapeHtml(state.bankName)}". Retain a Scar or Runbook in the bottom dock to train Hindsight live.</div>
              </div>`;
            }
          }
          showToast("Live Dual-Brain Triage complete (Groq qwen/qwen3.8-27b + Hindsight).", "emerald");
          return;
        } else {
          const errText = await res.text();
          showToast(`Live Triage API Error (${res.status}): ${errText.slice(0, 120)}`, "crimson");
          return;
        }
      }

      // Smooth simulated dual-brain inference if offline / keys not set
      await new Promise((r) => setTimeout(r, 420));
      const simLat = 268 + Math.floor(Math.random() * 90);
      elAmnesiaLatency.textContent = `${simLat} ms`;
      renderDualBrain();
      renderLiveProof(false, simLat + 95, sc.memoriesCount);
      showToast(
        `Dual-Brain Triage complete · ${sc.memoriesCount} Hindsight memories recalled`,
        "emerald"
      );
    } finally {
      btn.classList.remove("busy");
      btn.innerHTML = "<span>⚡</span><span>Run Dual-Brain Triage</span>";
    }
  }

  // ------------------------------------------------------------------------
  // Human-in-the-Loop Dock Actions: Mark Scar, Retain Runbook, Run reflect()
  // ------------------------------------------------------------------------
  async function retainMemory(outcome) {
    const sc = currentScenario();
    const isFailed = outcome === "FAILED";
    const actionTaken = isFailed ? sc.amnesiaCmd : sc.bodhiCmd;
    const notes = isFailed
      ? "Logged from BodhiGuard Cockpit: causes thundering-herd saturation on pgbouncer-prod-01."
      : "Verified from BodhiGuard Cockpit: drains PgBouncer cleanly and restores latency.";

    if (state.liveBackend) {
      try {
        const res = await fetch("/api/retain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            service: sc.service,
            error_sig: sc.errorSig,
            action_taken: actionTaken,
            outcome,
            notes,
            bank_id: state.bankName,
          }),
        });
        if (!res.ok) {
          const errText = await res.text();
          showToast(`Hindsight retain() error: ${errText.slice(0, 110)}`, "crimson");
          return;
        }
        await syncBankStatus(state.bankName);
      } catch (err) {
        showToast(`Hindsight retain() network error: ${err}`, "crimson");
        return;
      }
    } else {
      state.bankMemoryCount += 1;
      updateBankPill();
    }

    if (isFailed) {
      sc.locked = true;
      sc.lockTitle = "INTERCEPTED BY BODHIGUARD";
      sc.lockSub = `Retained Scar (${sc.id}): [ANTI-PATTERN / DO NOT REPEAT]`;
      sc.evidence.unshift({
        type: "scar",
        badge: `SCAR · ${sc.id} (JUST RETAINED)`,
        tag: "ANTI-PATTERN",
        body: `[ANTI-PATTERN / DO NOT REPEAT] ${actionTaken} — ${notes}`,
      });
      sc.memoriesCount = sc.evidence.length;
      renderDualBrain();
      showToast("🚨 Scar Retained → [ANTI-PATTERN / DO NOT REPEAT] locked in Hindsight", "crimson");
    } else {
      sc.evidence.push({
        type: "sutra",
        badge: `SUTRA · ${sc.id} (JUST RETAINED)`,
        tag: "VERIFIED FIX",
        body: `[VERIFIED FIX] ${actionTaken} — ${notes}`,
      });
      sc.memoriesCount = sc.evidence.length;
      renderDualBrain();
      showToast("✓ Verified Runbook Retained into Hindsight bank", "emerald");
    }
  }

  async function runReflect() {
    elScrubber.classList.remove("reflecting");
    void elScrubber.offsetWidth;
    elScrubber.classList.add("reflecting");

    showToast("◎ Running Hindsight reflect() neural consolidation across Day 1 → Day 9...", "emerald");

    let insightText = null;
    if (state.liveBackend) {
      try {
        const res = await fetch("/api/reflect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query:
              "What recurring root causes and failed fixes (anti-patterns) affect billing-worker, invoice-generator, and pgbouncer?",
            bank_id: state.bankName,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.insight) insightText = data.insight;
        }
      } catch (_) {
        // Use curated fallback synthesis
      }
    }

    setTimeout(() => {
      elScrubber.classList.remove("reflecting");
      const freshTs = formatUtcTime();
      if (insightText) {
        $("reflect-sutra-text").textContent = insightText;
        const cleanSummary = insightText.replace(/[#*`]+/g, "").replace(/\s+/g, " ").trim();
        state.reflectPolicy = cleanSummary.slice(0, 240) + (cleanSummary.length > 240 ? "…" : "");
      }
      state.reflectTimestamp = `LIVE · ${freshTs}`;
      renderPinnedReflect();
      if (elPinnedReflectCard) {
        elPinnedReflectCard.classList.add("flash-sync");
        setTimeout(() => elPinnedReflectCard.classList.remove("flash-sync"), 1200);
      }
      openModal("modal-reflect");
    }, 950);
  }

  // ------------------------------------------------------------------------
  // Custom Log Injection Handler (Dynamic Topology Parsing)
  // ------------------------------------------------------------------------
  function parseCustomTopology(svc, log) {
    const lower = log.toLowerCase();
    const hostMatch = log.match(/host=([a-zA-Z0-9._-]+)/i);
    const extractedHost = hostMatch ? hostMatch[1].split(".")[0] : null;

    let depName = extractedHost || "upstream-dependency";
    let storeName = "primary-datastore";
    let peerName = "edge-api-gateway";
    let errBadge = "FAULT";
    let depSub = "live dependency";
    let storeSub = "backing datastore";
    let depConns = "97/100 SAT";
    let depWait = "CUSTOM FAULT QUEUED";

    if (lower.includes("redis") || lower.includes("oom") || lower.includes("maxmemory")) {
      depName = extractedHost || "redis-prod-01";
      storeName = "redis-replica-02";
      peerName = "auth-edge-proxy";
      errBadge = "OOM";
      depSub = ":6379 · maxmemory=16GB";
      storeSub = "Redis 7 · persistence";
      depConns = "15.99/16 GB RAM";
      depWait = "EVICTION BLOCKED (OOM)";
    } else if (lower.includes("kafka") || lower.includes("rebalance") || lower.includes("commitfailed")) {
      depName = extractedHost || "kafka-broker-01";
      storeName = "payment.settled";
      peerName = "order-producer";
      errBadge = "REBAL";
      depSub = ":9092 · 32 partitions";
      storeSub = "Kafka Topic · lag 184k";
      depConns = "184K LAG";
      depWait = "GROUP REBALANCE LOOP";
    } else if (lower.includes("pgbouncer") || lower.includes("postgres") || lower.includes("psycopg2")) {
      depName = extractedHost || "pgbouncer-prod-01";
      storeName = "postgres-primary";
      peerName = "invoice-generator";
      errBadge = "POOL";
      depSub = ":6432 · transaction pool";
      storeSub = "PostgreSQL 16 · prod";
      depConns = "99/100 CONNS";
      depWait = "215 WAITING CLIENTS";
    } else if (lower.includes("timeout") || lower.includes("502") || lower.includes("503") || lower.includes("504")) {
      errBadge = "5XX";
      depConns = "96% SATURATED";
      depWait = "TIMEOUT BACKPRESSURE";
    }

    return { depName, storeName, peerName, errBadge, depSub, storeSub, depConns, depWait };
  }

  async function handleCustomLogSubmit() {
    const svc = $("custom-service-input").value.trim() || "custom-service";
    const log = $("custom-log-input").value.trim();
    if (!log) {
      showToast("Paste a raw error log first.", "crimson");
      return;
    }

    const lower = log.toLowerCase();
    const isRedis = lower.includes("redis") || lower.includes("oom");
    const isKafka = lower.includes("kafka") || lower.includes("rebalance");
    const parsed = parseCustomTopology(svc, log);

    const base = structuredClone(SCENARIOS[9]);
    base.id = "INC-CUSTOM";
    base.eyebrow = `CUSTOM INJECTION · LIVE TRIAGE · ${svc.toUpperCase()}`;
    base.title = `${svc} → ${parsed.depName} → ${parsed.storeName}`;
    base.service = svc;
    base.errorSig = log.split("\n")[0].slice(0, 140);
    base.locked = !state.liveBackend;
    base.memoriesCount = 0;
    base.evidence = [];
    base.lockTitle = state.liveBackend ? "AWAITING LIVE RECALL..." : "INTERCEPTED BY BODHIGUARD";
    base.lockSub = state.liveBackend
      ? "Querying Hindsight Cloud for matching anti-patterns..."
      : "Blocked risky blind remediation";

    base.displayNames = {
      "billing-worker": svc,
      "invoice-generator": parsed.peerName,
      "pgbouncer-prod-01": parsed.depName,
      "postgres-primary": parsed.storeName,
    };

    // Update topology node labels, badges, and inspector telemetry dynamically
    base.nodes["billing-worker"].sub = `live custom log · ${parsed.errBadge}`;
    base.nodes["billing-worker"].badge = parsed.errBadge;
    base.nodes["billing-worker"].m1 = `ERR ${parsed.errBadge}`;
    base.nodes["billing-worker"].m2 = "LIVE FAULT";
    base.nodes["billing-worker"].inspector = {
      statusText: parsed.errBadge,
      metrics: [
        { k: "Service", v: svc.slice(0, 14) },
        { k: "Fault", v: parsed.errBadge },
        { k: "Mode", v: "CUSTOM" },
      ],
      log,
    };

    base.nodes["invoice-generator"].status = "healthy";
    base.nodes["invoice-generator"].sub = "peer caller · monitoring";
    base.nodes["invoice-generator"].badge = "PEER";
    base.nodes["invoice-generator"].m1 = "ERR 1.2%";
    base.nodes["invoice-generator"].m2 = "p99 410ms";
    base.nodes["invoice-generator"].pct = 36;
    base.nodes["invoice-generator"].inspector = {
      statusText: "MONITORED",
      metrics: [
        { k: "Peer", v: parsed.peerName.slice(0, 14) },
        { k: "Impact", v: "DEGRADED" },
        { k: "Target", v: parsed.depName.slice(0, 14) },
      ],
      log: `[CUSTOM TOPOLOGY] Peer workload sharing dependency ${parsed.depName}`,
    };

    base.nodes["pgbouncer-prod-01"].sub = parsed.depSub;
    base.nodes["pgbouncer-prod-01"].conns = parsed.depConns;
    base.nodes["pgbouncer-prod-01"].wait = parsed.depWait;
    base.nodes["pgbouncer-prod-01"].inspector = {
      statusText: parsed.errBadge,
      metrics: [
        { k: "Target", v: parsed.depName.slice(0, 14) },
        { k: "Pressure", v: parsed.depConns.slice(0, 12) },
        { k: "State", v: "CRITICAL" },
      ],
      log,
    };

    base.nodes["postgres-primary"].sub = parsed.storeSub;
    base.nodes["postgres-primary"].m1 = `STATE ${parsed.errBadge}`;
    base.nodes["postgres-primary"].m2 = "DOWNSTREAM";
    base.nodes["postgres-primary"].inspector = {
      statusText: "DOWNSTREAM",
      metrics: [
        { k: "Datastore", v: parsed.storeName.slice(0, 14) },
        { k: "Upstream", v: parsed.depName.slice(0, 14) },
        { k: "Status", v: "DEGRADED" },
      ],
      log: `[CUSTOM TOPOLOGY] Backing store ${parsed.storeName} impacted by ${svc} → ${parsed.depName}`,
    };

    if (isRedis) {
      base.amnesiaCmd = "redis-cli -h redis-prod-01 FLUSHALL";
      base.amnesiaReasoning = "Amnesia Mode sees Redis maxmemory OOM and risks flushing keys to free RAM.";
      base.bodhiCmd = "redis-cli -h redis-prod-01 CONFIG SET maxmemory-policy volatile-lru && kubectl set env deploy/session-gateway SESSION_TTL_SEC=1800";
      base.bodhiReasoning =
        "BodhiGuard intercepted FLUSHALL anti-pattern (wipes 190k active sessions). Switched eviction policy to volatile-lru and reduced session TTL.";
      base.lockSub = "Blocked Destructive Action: FLUSHALL invalidates 190k active user sessions";
    } else if (isKafka) {
      base.amnesiaCmd = "kubectl scale deployment/ledger-consumer --replicas=64 -n prod";
      base.amnesiaReasoning = "Amnesia Mode scales consumer replicas above partition count (32), causing idle pods and rebalance thrashing.";
      base.bodhiCmd = "kubectl set env deployment/ledger-consumer MAX_POLL_RECORDS=100 MAX_POLL_INTERVAL_MS=600000 -n prod";
      base.bodhiReasoning =
        "BodhiGuard intercepted over-scaling beyond 32 partitions. Lowering max.poll.records breaks the rebalance loop cleanly.";
      base.lockSub = "Blocked Anti-Pattern: Scaling past 32 partitions amplifies rebalance storm";
    }

    state.customScenario = base;
    state.healed = false;
    state.mode = "live";
    closeModal("modal-inject");
    renderDualBrain();
    renderTopology();
    await runDualBrainTriage({
      id: base.id,
      service: svc,
      error_signature: base.errorSig,
      raw_log: log,
    });
  }

  // ------------------------------------------------------------------------
  // Mode Switching
  // ------------------------------------------------------------------------
  function setMode(nextMode) {
    if (state.healed && nextMode === "ghost") {
      state.healed = false;
    }
    state.mode = nextMode;
    renderTopology();
  }

  function toggleGhostPreview() {
    setMode(state.mode === "ghost" ? "live" : "ghost");
  }

  // ------------------------------------------------------------------------
  // Modals & Cmd+K Tactical Command Palette
  // ------------------------------------------------------------------------
  function openModal(id) {
    const el = $(id);
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    if (id === "modal-palette") {
      const inp = $("palette-input");
      inp.value = "";
      state.paletteIndex = 0;
      renderPalette("");
      setTimeout(() => inp.focus(), 20);
    }
    if (id === "modal-inject") {
      if (!$("custom-log-input").value.trim()) {
        $("custom-log-input").value = CUSTOM_PRESETS.pgbouncer.log;
      }
      setTimeout(() => $("custom-log-input").focus(), 20);
    }
  }

  function closeModal(id) {
    const el = $(id);
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop.open").forEach((m) => {
      m.classList.remove("open");
      m.setAttribute("aria-hidden", "true");
    });
  }

  const PALETTE_COMMANDS = [
    { name: "Run Dual-Brain Triage", desc: "Groq Amnesia vs. BodhiGuard", kbd: "TRIAGE", run: () => runDualBrainTriage() },
    { name: "Toggle Ghost Preview (Stateless Crash)", desc: "Simulate 240/100 thundering herd", kbd: "SPACE", run: () => toggleGhostPreview() },
    { name: "Simulate Verified Fix (Sandbox)", desc: "Heal topology & freeze outage clock", kbd: "HEAL", run: () => executeVerifiedFix() },
    { name: "Copy Post-Mortem Markdown", desc: "Export incident report + reflect() rule", kbd: "COPY", run: () => copyPostMortem() },
    { name: "Reset Demo State", desc: "Clean replay back to Day 9 SEV-1", kbd: "RESET", run: () => resetDemoState() },
    { name: "Run Hindsight reflect()", desc: "Neural consolidation & memory graph", kbd: "REFLECT", run: () => runReflect() },
    { name: "Inject Custom Production Log", desc: "Paste any stack trace live", kbd: "INJECT", run: () => openModal("modal-inject") },
    { name: "Scrub to Day 1 (INC-101 Crimson Scar)", desc: "Cold-start billing-worker v2.4", kbd: "DAY 1", run: () => selectDay(1) },
    { name: "Scrub to Day 4 (INC-102 Emerald Sutra)", desc: "invoice-generator shared PgBouncer", kbd: "DAY 4", run: () => selectDay(4) },
    { name: "Scrub to Day 9 (INC-103 Active Interception)", desc: "Live Helm drift spike", kbd: "DAY 9", run: () => selectDay(9) },
    { name: "Inspect pgbouncer-prod-01 Telemetry", desc: "Open bottom-left node inspector", kbd: "NODE", run: () => openNodeInspector("pgbouncer-prod-01") },
    { name: "Mark Scar ([ANTI-PATTERN / DO NOT REPEAT])", desc: "Retain failed fix into Hindsight", kbd: "SCAR", run: () => retainMemory("FAILED") },
    { name: "Retain Verified Runbook", desc: "Reinforce verified fix in Hindsight", kbd: "RETAIN", run: () => retainMemory("VERIFIED") },
  ];

  function getFilteredCommands(query) {
    const q = query.trim().toLowerCase();
    if (!q) return PALETTE_COMMANDS;
    return PALETTE_COMMANDS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.kbd.toLowerCase().includes(q)
    );
  }

  function renderPalette(query) {
    const items = getFilteredCommands(query);
    if (state.paletteIndex >= items.length) state.paletteIndex = 0;

    const list = $("palette-list");
    list.innerHTML = items
      .map(
        (c, idx) => `
        <button class="palette-item ${idx === state.paletteIndex ? "selected" : ""}" data-pidx="${idx}">
          <div>
            <div>${escapeHtml(c.name)}</div>
            <div class="palette-item-desc">${escapeHtml(c.desc)}</div>
          </div>
          <span class="kbd-chip">${escapeHtml(c.kbd)}</span>
        </button>`
      )
      .join("");

    list.querySelectorAll(".palette-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = items[Number(btn.dataset.pidx)];
        closeModal("modal-palette");
        if (chosen) chosen.run();
      });
    });
  }

  // ------------------------------------------------------------------------
  // Event Wiring
  // ------------------------------------------------------------------------
  function bindEvents() {
    // Topbar triggers
    $("btn-run-triage").addEventListener("click", () => runDualBrainTriage());
    $("btn-inject-log").addEventListener("click", () => openModal("modal-inject"));
    $("btn-reset-demo").addEventListener("click", resetDemoState);
    $("btn-cmd-k").addEventListener("click", () => openModal("modal-palette"));
    $("bank-pill").addEventListener("click", () => {
      syncBankStatus(state.bankName);
      openModal("modal-reflect");
    });

    // Mode switch pill
    document.querySelectorAll(".mode-tab").forEach((tab) => {
      tab.addEventListener("click", () => setMode(tab.dataset.mode));
    });

    // Topology nodes click -> open telemetry inspector
    document.querySelectorAll(".topo-node").forEach((nodeEl) => {
      nodeEl.addEventListener("click", () => openNodeInspector(nodeEl.dataset.node));
    });
    $("insp-close").addEventListener("click", closeNodeInspector);

    // Locked blind command click -> single shake & highlight Day 1 scar (no duplicate mousedown!)
    elLockedExec.addEventListener("click", triggerScarLockShake);
    elLockedExec.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerScarLockShake();
      }
    });

    // Live Hindsight Bank Switcher inside modal
    const syncBtn = $("btn-sync-bank");
    if (syncBtn) {
      syncBtn.addEventListener("click", async () => {
        const nextBank = ($("bank-id-input").value || "").trim() || "bodhiguard-prod-sre";
        syncBtn.textContent = "Syncing...";
        await syncBankStatus(nextBank);
        syncBtn.textContent = "Sync Bank";
        showToast(`Synced Hindsight bank "${state.bankName}" (${state.bankMemoryCount} memories)`, "emerald");
      });
    }

    // Simulate Verified Fix (Sandbox) & Copy Post-Mortem & Pinned Reflect Card
    elExecBtn.addEventListener("click", executeVerifiedFix);
    if (elCopyPostMortemBtn) {
      elCopyPostMortemBtn.addEventListener("click", copyPostMortem);
    }
    if (elPinnedReflectCard) {
      elPinnedReflectCard.addEventListener("click", () => openModal("modal-reflect"));
      elPinnedReflectCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal("modal-reflect");
        }
      });
    }

    // Evidence drawer toggle + auto-scroll so evidence cards are never hidden below the fold
    elEvidenceToggle.addEventListener("click", () => {
      state.evidenceOpen = !state.evidenceOpen;
      elEvidenceToggle.classList.toggle("open", state.evidenceOpen);
      elEvidenceToggle.setAttribute("aria-expanded", String(state.evidenceOpen));
      elEvidenceDrawer.classList.toggle("open", state.evidenceOpen);
      if (state.evidenceOpen) {
        setTimeout(() => {
          elEvidenceDrawer.scrollIntoView({ behavior: "smooth", block: "end" });
        }, 40);
      }
    });

    // Timeline scrubber milestones
    document.querySelectorAll(".milestone-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectDay(Number(btn.dataset.day)));
    });

    // HITL Dock controls
    $("btn-mark-scar").addEventListener("click", () => retainMemory("FAILED"));
    $("btn-retain-runbook").addEventListener("click", () => retainMemory("VERIFIED"));
    $("btn-run-reflect").addEventListener("click", runReflect);

    // Inject Custom Log presets & submit
    document.querySelectorAll(".preset-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const preset = CUSTOM_PRESETS[chip.dataset.preset];
        if (preset) {
          $("custom-service-input").value = preset.service;
          $("custom-log-input").value = preset.log;
        }
      });
    });
    $("btn-submit-custom-log").addEventListener("click", handleCustomLogSubmit);

    // Modal close buttons & backdrop clicks
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("open");
      });
    });

    // Palette search & keyboard nav
    const paletteInput = $("palette-input");
    paletteInput.addEventListener("input", (e) => {
      state.paletteIndex = 0;
      renderPalette(e.target.value);
    });
    paletteInput.addEventListener("keydown", (e) => {
      const items = getFilteredCommands(paletteInput.value);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        state.paletteIndex = (state.paletteIndex + 1) % Math.max(items.length, 1);
        renderPalette(paletteInput.value);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        state.paletteIndex = (state.paletteIndex - 1 + Math.max(items.length, 1)) % Math.max(items.length, 1);
        renderPalette(paletteInput.value);
      } else if (e.key === "Enter" && items[state.paletteIndex]) {
        e.preventDefault();
        const chosen = items[state.paletteIndex];
        closeModal("modal-palette");
        chosen.run();
      }
    });

    // Global Keyboard Shortcuts: Cmd+K / Ctrl+K, Space, Esc
    document.addEventListener("keydown", (e) => {
      const targetTag = (e.target.tagName || "").toLowerCase();
      const typing = targetTag === "input" || targetTag === "textarea";

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const palette = $("modal-palette");
        if (palette.classList.contains("open")) {
          closeModal("modal-palette");
        } else {
          closeAllModals();
          openModal("modal-palette");
        }
        return;
      }

      if (e.key === "Escape") {
        closeAllModals();
        closeNodeInspector();
        return;
      }

      if (e.code === "Space" && !typing && !document.querySelector(".modal-backdrop.open")) {
        e.preventDefault();
        toggleGhostPreview();
      }
    });
  }

  // ------------------------------------------------------------------------
  // Bootstrap
  // ------------------------------------------------------------------------
  function init() {
    initPackets();
    bindEvents();
    updateBankPill();
    renderPinnedReflect();
    renderDualBrain();
    renderTopology();
    syncBankStatus();
    requestAnimationFrame(animatePackets);
  }

  init();
})();
