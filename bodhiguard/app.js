/* ==========================================================================
   BodhiGuard — Isometric 3D "Digital Twin" SRE War Room Engine
   60fps Isometric Packet Lasers + Mathematical Hologram Ring + Live APIs
   ========================================================================== */

(function () {
  "use strict";

  // Inline SVG snippets for JS-rendered button labels (zero Unicode box glyphs)
  const ICO = {
    bolt: `<svg class="ui-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M9 1.5L3.5 9H8L7 14.5L12.5 7H8L9 1.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="currentColor" fill-opacity="0.22"/></svg>`,
    check: `<svg class="ui-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 8.4L6.4 11.6L12.8 4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    lock: `<svg class="ui-ico ui-ico-xs" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3.5" y="7.5" width="9" height="6.5" rx="1.6" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3" stroke="currentColor" stroke-width="1.4"/></svg>`,
    warn: `<svg class="ui-ico ui-ico-xs" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.2L14.2 13.2H1.8L8 2.2Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 6.2v3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11.3" r="0.8" fill="currentColor"/></svg>`,
    spin: `<svg class="ui-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.6" stroke-dasharray="22 12"/></svg>`,
    play: `<svg class="ui-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 3.2L12.8 8L4.5 12.8V3.2Z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    stop: `<svg class="ui-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="4" y="4" width="8" height="8" rx="1.2" fill="currentColor"/></svg>`,
  };

  // Exact SVG circumference for #holo-ring-gauge (r = 64 -> 2 * pi * 64 = 402.1238)
  const HOLO_RING_CIRCUMFERENCE = 402.12;

  // ------------------------------------------------------------------------
  // Production-Authentic 3-Stage Story Scenarios (Day 1 -> Day 4 -> Day 9)
  // ------------------------------------------------------------------------
  const SCENARIOS = {
    1: {
      id: "INC-101",
      day: 1,
      coldStart: true,
      stageContext: "DAY 1 · INC-101 (THE MISTAKE) · billing-worker v2.4 -> pgbouncer -> postgres-primary",
      service: "billing-worker",
      appLabel: "billing-worker v2.4",
      pgbLabel: "pgbouncer-prod-01",
      dbLabel: "postgres-primary",
      env: "prod-us-east-1",
      errorSig:
        "psycopg2.OperationalError: FATAL: remaining connection slots are reserved for non-replication superuser connections",
      burnPerMin: 1420,
      ghostBurnPerMin: 1420,
      startSeconds: 185,
      appLoadPct: 98,
      appBadges: "98/100 CONNS · 195 req/s",
      pgbConns: 98,
      pgbSatText: "CRITICAL POOL SATURATION (98%)",
      ghostConns: 240,
      ghostLossPct: "63.4%",
      ghostHeadline: "240/100 THUNDERING HERD",
      ghostSub: "kubectl rollout restart floods PgBouncer · -$1,420/min",
      healedConns: 32,
      dbBadges: "HEALTHY · 14ms · 32/100 CONNS",
      telemetryLive: "Telemetry: 1.1K req/s · Latency: 44ms · Loss: 0.06%",
      telemetryGhost: "GHOST CRASH: 3.4K req/s · Latency: 890ms · Loss: 63.4%",
      telemetryHealed: "Telemetry: 1.2K req/s · Latency: 14ms · Loss: 0.00%",
      locked: false,
      memoriesCount: 0,
      confidence: "62% CONF",
      amnesiaCmd: "kubectl rollout restart deployment/billing-worker -n prod",
      trapTitle: "COLD START · UNLOCKED TRAP",
      trapSub: "Day 1 before memory retention — restart triggers 240/100 herd (-$1,420/min)",
      interceptBanner: "COLD START (0 MEMORIES) // MARK SCAR TO LOCK TRAP",
      scarLabel: "DAY 1 INCIDENT TELEMETRY",
      scarTag: "0 PRIOR MEMORIES",
      bodhiReasoning:
        "Cold Start (0 memories): billing-worker v2.4 exhausted PgBouncer (98/100). Log the failed pod restart via Tools -> Mark Scar, then retain verified PgBouncer reload + pool cap.",
      bodhiCmd:
        "sudo systemctl reload pgbouncer && kubectl set env deployment/billing-worker DB_POOL_SIZE=15 DB_MAX_OVERFLOW=5 -n prod",
      execSub: "Set DB_POOL_SIZE=15 & drain connections",
      inspector: {
        app: {
          status: "amber",
          badge: "DEGRADED",
          metrics: [
            { k: "Pods", v: "24 / 24" },
            { k: "Pool / Pod", v: "25 + 15" },
            { k: "Err Rate", v: "63.4%" },
          ],
          log: "2026-12-01T14:22:09Z ERROR [billing-worker v2.4] psycopg2.OperationalError: FATAL: remaining connection slots are reserved\nCONTEXT: host=pgbouncer-prod-01.internal:6432 dbname=billing_prod",
        },
        pgbouncer: {
          status: "critical",
          badge: "SATURATED 98%",
          metrics: [
            { k: "Conns", v: "98 / 100" },
            { k: "Waiting", v: "142" },
            { k: "Burn", v: "-$1,420/m" },
          ],
          log: "2026-12-01T14:22:08Z CRIT [pgbouncer-prod-01] pool_size ceiling hit for billing_prod; 142 client sockets queued",
        },
        postgres: {
          status: "healthy",
          badge: "PROTECTED",
          metrics: [
            { k: "Latency", v: "14ms" },
            { k: "Conns", v: "32 / 100" },
            { k: "Status", v: "HEALTHY" },
          ],
          log: "2026-12-01T14:22:09Z INFO [postgres-primary] PostgreSQL 16 engine healthy; upstream contention isolated at PgBouncer",
        },
      },
      // Strictly ZERO recalled memories on Day 1 Cold Start (no Day 4 policy leak)
      evidence: [],
    },

    4: {
      id: "INC-102",
      day: 4,
      coldStart: false,
      stageContext: "DAY 4 · INC-102 (THE RULE) · invoice-generator v1.9 -> pgbouncer -> postgres-primary",
      service: "invoice-generator",
      appLabel: "invoice-generator v1.9",
      pgbLabel: "pgbouncer-prod-01",
      dbLabel: "postgres-primary",
      env: "prod-us-east-1",
      errorSig:
        "sqlalchemy.exc.TimeoutError: QueuePool limit of size 20 overflow 10 reached, connection timed out, timeout 30.00",
      burnPerMin: 890,
      ghostBurnPerMin: 890,
      startSeconds: 148,
      appLoadPct: 96,
      appBadges: "96/100 CONNS · 160 req/s",
      pgbConns: 96,
      pgbSatText: "SHARED POOL SATURATION (96%)",
      ghostConns: 192,
      ghostLossPct: "41.8%",
      ghostHeadline: "192/100 QUEUEPOOL STORM",
      ghostSub: "kubectl scale --replicas=24 floods PgBouncer · -$890/min",
      healedConns: 34,
      dbBadges: "HEALTHY · 13ms · 34/100 CONNS",
      telemetryLive: "Telemetry: 910 req/s · Latency: 41ms · Loss: 0.05%",
      telemetryGhost: "GHOST CRASH: 2.8K req/s · Latency: 920ms · Loss: 41.8%",
      telemetryHealed: "Telemetry: 980 req/s · Latency: 13ms · Loss: 0.00%",
      locked: true,
      memoriesCount: 2,
      confidence: "94% CONF",
      amnesiaCmd: "kubectl scale deployment/invoice-generator --replicas=24 -n prod",
      trapTitle: "BLIND SCALE TRAP (BLOCKED)",
      trapSub: "kubectl scale --replicas=24 triggers 192/100 QueuePool storm (-$890/min)",
      interceptBanner: "INTERCEPTED BY BODHIGUARD // SCALE-UP BLOCKED",
      scarLabel: "RECALLED SCAR · CROSS-SERVICE",
      scarTag: "HINDSIGHT REFLECT()",
      bodhiReasoning:
        "INC-101 (Day 1) — Scaling workloads against saturated pgbouncer-prod-01 multiplies reconnect storms. Reload PgBouncer & cap invoice-generator DB_POOL_SIZE=10.",
      bodhiCmd:
        "sudo systemctl reload pgbouncer && kubectl set env deployment/invoice-generator DB_POOL_SIZE=10 DB_MAX_OVERFLOW=5 -n prod",
      execSub: "Set DB_POOL_SIZE=10 & drain connections",
      inspector: {
        app: {
          status: "amber",
          badge: "TIMEOUTS",
          metrics: [
            { k: "Pods", v: "12 / 12" },
            { k: "QueuePool", v: "20 + 10" },
            { k: "Err Rate", v: "41.8%" },
          ],
          log: "2026-12-04T09:11:43Z ERROR [invoice-generator v1.9] sqlalchemy.exc.TimeoutError: QueuePool limit of size 20 overflow 10 reached",
        },
        pgbouncer: {
          status: "critical",
          badge: "SATURATED 96%",
          metrics: [
            { k: "Conns", v: "96 / 100" },
            { k: "Waiting", v: "89" },
            { k: "Burn", v: "-$890/m" },
          ],
          log: "2026-12-04T09:11:42Z WARN [pgbouncer-prod-01] svc_invoicing client queue depth=89 on shared billing_prod pool",
        },
        postgres: {
          status: "healthy",
          badge: "PROTECTED",
          metrics: [
            { k: "Latency", v: "13ms" },
            { k: "Conns", v: "34 / 100" },
            { k: "Status", v: "HEALTHY" },
          ],
          log: "2026-12-04T09:11:44Z INFO [postgres-primary] Database primary healthy; transaction pooler requires drain + cap",
        },
      },
      evidence: [
        {
          type: "scar",
          badge: "SCAR · DAY 1 (INC-101)",
          tag: "ANTI-PATTERN",
          body: "[ANTI-PATTERN / DO NOT REPEAT] Restarting or scaling worker pods against saturated pgbouncer-prod-01 triggers reconnect storms.",
        },
        {
          type: "sutra",
          badge: "RULE · CROSS-SERVICE REFLECT()",
          tag: "CONSOLIDATED",
          body: "[VERIFIED RUNBOOK] Reload PgBouncer and cap DB_POOL_SIZE across all workloads sharing billing_prod.",
        },
      ],
    },

    9: {
      id: "INC-103",
      day: 9,
      coldStart: false,
      stageContext: "DAY 9 · INC-103 (THE SAVE) · billing-worker v2.6 -> pgbouncer -> postgres-primary",
      service: "billing-worker",
      appLabel: "billing-worker v2.6",
      pgbLabel: "pgbouncer-prod-01",
      dbLabel: "postgres-primary",
      env: "prod-us-east-1",
      errorSig: "psycopg2.OperationalError: server closed the connection unexpectedly",
      burnPerMin: 3840,
      ghostBurnPerMin: 3840,
      startSeconds: 252, // 04:12
      appLoadPct: 98,
      appBadges: "98/100 CONNS · 240 req/s",
      pgbConns: 98,
      pgbSatText: "CRITICAL POOL SATURATION (98%)",
      ghostConns: 240,
      ghostLossPct: "78.2%",
      ghostHeadline: "240/100 THUNDERING HERD",
      ghostSub: "kubectl rollout restart floods PgBouncer · -$3,840/min",
      healedConns: 34,
      dbBadges: "HEALTHY · 12ms · 34/100 CONNS",
      telemetryLive: "Telemetry: 1.4K req/s · Latency: 38ms · Loss: 0.04%",
      telemetryGhost: "GHOST CRASH: 4.8K req/s · Latency: 1,420ms · Loss: 78.2%",
      telemetryHealed: "Telemetry: 1.4K req/s · Latency: 12ms · Loss: 0.00%",
      locked: true,
      memoriesCount: 7,
      confidence: "98% CONF",
      amnesiaCmd: "kubectl rollout restart deployment/billing-worker -n prod",
      trapTitle: "BLIND RESTART TRAP",
      trapSub: "Triggers 240/100 Thundering Herd Crash (click to test lock)",
      interceptBanner: "INTERCEPTED BY BODHIGUARD // RESTART BLOCKED",
      scarLabel: "RECALLED SCAR",
      scarTag: "ANTI-PATTERN MEMORY",
      bodhiReasoning:
        "INC-101 (Day 1) — Pod restart during saturation caused SEV-1 thundering-herd crash. Helm v2.6 drifted DB_POOL_SIZE=25; reload PgBouncer & cap pool to 15.",
      bodhiCmd:
        "sudo systemctl reload pgbouncer && kubectl set env deployment/billing-worker DB_POOL_SIZE=15 DB_MAX_OVERFLOW=5 -n prod",
      execSub: "Set DB_POOL_SIZE=15 & drain connections",
      inspector: {
        app: {
          status: "amber",
          badge: "POOL DRIFT",
          metrics: [
            { k: "Pods", v: "24 / 24" },
            { k: "Pool Drift", v: "25 (WARN)" },
            { k: "Throughput", v: "240 req/s" },
          ],
          log: "2026-12-09T16:05:31Z ERROR [billing-worker v2.6] Helm drift: DB_POOL_SIZE=25\nsqlalchemy.exc.OperationalError: server closed the connection unexpectedly",
        },
        pgbouncer: {
          status: "critical",
          badge: "SATURATED 98%",
          metrics: [
            { k: "Conns", v: "98 / 100" },
            { k: "Waiting", v: "215" },
            { k: "Burn", v: "-$3,840/m" },
          ],
          log: "2026-12-09T16:05:31Z CRIT [pgbouncer-prod-01] 98/100 server slots held; 215 waiting clients; dropping idle-broken sockets",
        },
        postgres: {
          status: "healthy",
          badge: "HEALTHY",
          metrics: [
            { k: "Latency", v: "12ms" },
            { k: "Conns", v: "34 / 100" },
            { k: "Status", v: "ONLINE" },
          ],
          log: "2026-12-09T16:05:31Z INFO [postgres-primary] PostgreSQL 16 engine healthy (12ms p95); pooler drain required upstream",
        },
      },
      evidence: [
        {
          type: "scar",
          badge: "SCAR · DAY 1 (INC-101)",
          tag: "ANTI-PATTERN",
          body: "[ANTI-PATTERN / DO NOT REPEAT] kubectl rollout restart deployment/billing-worker -n prod triggered a 240/100 thundering-herd crash.",
        },
        {
          type: "sutra",
          badge: "RULE · DAY 4 (INC-102)",
          tag: "VERIFIED RUNBOOK",
          body: "[VERIFIED RUNBOOK] sudo systemctl reload pgbouncer && kubectl set env deployment/billing-worker DB_POOL_SIZE=15 DB_MAX_OVERFLOW=5 -n prod.",
        },
        {
          type: "telemetry",
          badge: "TELEMETRY · DAY 9 (INC-103)",
          tag: "HELM DRIFT",
          body: "v2.6 deploy reverted DB_POOL_SIZE=25 across 24 pods -> pgbouncer-prod-01 saturated at 98/100 CONNS.",
        },
      ],
    },
  };

  const CUSTOM_PRESETS = {
    redis: {
      service: "session-gateway",
      log:
        "2026-12-16T22:15:19Z ERROR [session-gateway v3.2] redis.exceptions.ResponseError: OOM command not allowed when used memory > 'maxmemory'\n" +
        "CONTEXT: host=redis-cache-01.internal:6379 used_memory=15.98GB maxmemory=16GB evicted_keys=48210\n" +
        "TRAP_SIGNAL: FLUSHALL clears active auth tokens across 190k users",
    },
    kafka: {
      service: "ledger-consumer",
      log:
        "2026-12-16T22:16:44Z ERROR [ledger-consumer v4.1] CommitFailedException: Commit cannot be completed since the group has already rebalanced\n" +
        "CONTEXT: host=kafka-broker-01.internal:9092 topic=payment.settled consumer_lag=184920 partitions=32",
    },
    pgbouncer: {
      service: "billing-worker",
      log:
        "2026-12-16T22:14:02Z WARN [billing-worker v2.6] Helm drift detected: DB_POOL_SIZE=25\n" +
        "2026-12-16T22:14:03Z ERROR sqlalchemy.exc.OperationalError: (psycopg2.OperationalError) server closed the connection unexpectedly\n" +
        "CONTEXT: host=pgbouncer-prod-01.internal port=6432 dbname=billing_prod\n" +
        "METRICS: db_conn_active=99/100 pgbouncer_waiting_clients=215",
    },
  };

  // ------------------------------------------------------------------------
  // War-Room State (Single Source of Truth for Bank Memories)
  // ------------------------------------------------------------------------
  const state = {
    activeDay: 9,
    ghostMode: false,
    healed: false,
    elapsedSeconds: 252, // 04:12
    savedDollars: 42600,
    selectedNode: null,
    evidenceOpen: false,
    toolsOpen: false,
    bankName: "bodhiguard-prod-sre",
    bankMemoryCount: 0,
    bankItems: [],
    sandboxBanks: {},
    liveBackend: false,
    lastLatencyMs: 0,
    lastFactsCount: 0,
    paletteIndex: 0,
    customScenario: null,
    reflectPolicy:
      "Never restart worker pods during PgBouncer saturation; drain/reload PgBouncer first and enforce DB_POOL_SIZE <= 15 per pod.",
    reflectTimestamp: "DAY 4 · VERIFIED",
    queryingHindsight: false,
    loopRunning: false,
    loopRunId: 0,
    lastTrace: {
      operation: "RECALL",
      bank_id: "bodhiguard-prod-sre",
      memory_id: "baseline",
      latency_ms: 0,
      timestamp: "",
    },
    lastApiProof: {
      endpoint: "POST /api/custom-log",
      request: {
        bank_id: "bodhiguard-prod-sre",
        incident: {
          id: "INC-CUSTOM",
          service: "session-gateway",
          error_signature: "redis.exceptions.ResponseError: OOM command not allowed when used memory > 'maxmemory'",
        },
      },
      response: {
        status: "ready — submit Inject Custom Log or Dual-Brain Triage to capture live Hindsight memory_id",
      },
    },
  };

  const $ = (id) => document.getElementById(id);

  // DOM Handles
  const elBankPillText = $("bank-pill-text");
  const elBrandSub = $("brand-subtitle");
  const elOutageClock = $("outage-clock");
  const elClockStatus = $("clock-status-text");
  const elClockSaved = $("clock-saved-text");
  const elClockTimer = $("clock-timer");

  const elToolsBtn = $("btn-tools");
  const elToolsMenu = $("tools-dropdown");

  const elStageCtx = $("stage-context-text");
  const elGhostBtn = $("btn-ghost-toggle");
  const elGhostBtnLabel = $("ghost-pill-label");
  const elTeleStripText = $("telemetry-strip-text");
  const elStoryRail = $("story-rail");
  const elRailProgress = $("rail-progress");

  const elIsoHealWave = $("iso-heal-wave");
  const elInspector = $("node-inspector");
  const elInspName = $("insp-name");
  const elInspBadge = $("insp-badge");
  const elInspMetrics = $("insp-metrics");
  const elInspLog = $("insp-log");

  const elAmnesiaLatency = $("amnesia-latency");
  const elAmnesiaCmd = $("amnesia-cmd");
  const elLockedExec = $("locked-exec-zone");
  const elTrapTitle = $("trap-alert-title");
  const elTrapSub = $("trap-alert-sub");

  const elBodhiConf = $("bodhi-conf-pill");
  const elShieldGlow = $("hero-shield-glow");
  const elShieldOuter = $("shield-outer-path");
  const elShieldInner = $("shield-inner-path");
  const elShieldPadlock = $("shield-padlock");
  const elShieldCheck = $("shield-check");
  const elInterceptBanner = $("intercept-banner");
  const elScarLabel = $("scar-box-label");
  const elScarTag = $("scar-box-tag");
  const elBodhiReasoning = $("bodhi-reasoning");
  const elBodhiCmd = $("bodhi-cmd");
  const elExecBtn = $("btn-exec-verified");
  const elExecBtnLabel = $("btn-exec-verified-label");
  const elExecBtnSub = $("btn-exec-verified-sub");
  const elCopyPostMortem = $("btn-copy-postmortem");
  const elExecTerminal = $("exec-terminal");

  const elEvidenceToggle = $("evidence-toggle");
  const elEvidenceToggleLabel = $("evidence-toggle-label");
  const elEvidenceDrawer = $("evidence-drawer");
  const elEvidenceDistinction = $("evidence-distinction");
  const elEvidenceList = $("evidence-list");
  const elPinnedReflectCard = $("pinned-reflect-card");
  const elPinnedReflectTitle = $("pinned-reflect-title");
  const elPinnedReflectText = $("pinned-reflect-text");
  const elPinnedReflectTs = $("pinned-reflect-ts");
  const elLiveProofStrip = $("live-proof-strip");
  const elLiveProofMetrics = $("live-proof-metrics");
  const elToastStack = $("toast-stack");
  const elDeltaBadge = $("amnesia-delta-badge");
  const elDeltaStateless = $("delta-stateless-text");
  const elDeltaBodhi = $("delta-bodhi-text");
  const elLoopBtn = $("btn-learning-loop");
  const elLoopIco = $("loop-btn-ico");
  const elLoopTitle = $("loop-btn-title");
  const elLoopSub = $("loop-btn-sub");

  // ------------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------------
  function currentScenario() {
    return state.customScenario || SCENARIOS[state.activeDay];
  }

  function formatMMSS(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function formatUtcTime(d = new Date()) {
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(
      2,
      "0"
    )}:${String(d.getUTCSeconds()).padStart(2, "0")} UTC`;
  }

  function formatIsoShort(iso) {
    if (!iso) return formatUtcTime();
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return String(iso).slice(0, 16);
    const y = parsed.getUTCFullYear();
    const mo = String(parsed.getUTCMonth() + 1).padStart(2, "0");
    const day = String(parsed.getUTCDate()).padStart(2, "0");
    const hr = String(parsed.getUTCHours()).padStart(2, "0");
    const min = String(parsed.getUTCMinutes()).padStart(2, "0");
    return `${y}-${mo}-${day} ${hr}:${min} UTC`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setInterceptBanner(iconSvg, text) {
    elInterceptBanner.innerHTML = `${iconSvg}<span id="intercept-banner-text">${escapeHtml(text)}</span>`;
  }

  function setExecButtonLabel(iconSvg, text) {
    elExecBtnLabel.innerHTML = `${iconSvg}<span id="btn-exec-verified-text">${escapeHtml(text)}</span>`;
  }

  function showToast(msg, variant = "emerald") {
    const t = document.createElement("div");
    t.className = `hud-toast ${variant}`;
    t.textContent = msg;
    elToastStack.appendChild(t);
    setTimeout(() => {
      t.style.opacity = "0";
      t.style.transition = "opacity 0.25s ease";
      setTimeout(() => t.remove(), 260);
    }, 3200);
  }

  function pulseStoryRail() {
    elStoryRail.classList.remove("pulsing");
    void elStoryRail.offsetWidth;
    elStoryRail.classList.add("pulsing");
    setTimeout(() => elStoryRail.classList.remove("pulsing"), 2200);
  }

  // ------------------------------------------------------------------------
  // Bank Memory Normalization & Single-Source-of-Truth Sync
  // ------------------------------------------------------------------------
  function normalizeBankItem(raw) {
    const text = String(raw.text || raw.content || "").trim();
    const ctx = String(raw.context || "");
    const meta = raw.metadata && typeof raw.metadata === "object" ? raw.metadata : {};
    const outcome = String(meta.outcome || raw.outcome || "").toUpperCase();
    const upper = `${text} ${ctx} ${outcome}`.toUpperCase();

    let badge = "SUTRA";
    let badgeCls = "sutra";
    let cardCls = "type-sutra";

    if (
      upper.includes("ANTI-PATTERN") ||
      upper.includes("DO NOT REPEAT") ||
      outcome === "FAILED" ||
      upper.includes("THUNDERING HERD") ||
      upper.includes("OUTCOME: FAILED")
    ) {
      badge = "SCAR";
      badgeCls = "scar";
      cardCls = "type-scar";
    } else if (
      String(raw.fact_type || raw.type || "").toLowerCase() === "observation" ||
      upper.includes("POLICY") ||
      upper.includes("REFLECT")
    ) {
      badge = "POLICY";
      badgeCls = "policy";
      cardCls = "type-telemetry";
    }

    // Extract incident ID (INC-101, INC-102, INC-103, INC-CUSTOM, etc.)
    const incMatch = `${text} ${ctx} ${meta.incident_id || ""}`.match(/INC-[A-Z0-9_-]+/i);
    let incidentId = incMatch ? incMatch[0].toUpperCase() : "";
    if (!incidentId) {
      const svc = String(meta.service || "").toLowerCase();
      if (svc.includes("invoice")) incidentId = "INC-102";
      else if (svc.includes("session") || svc.includes("redis") || svc.includes("ledger") || svc.includes("kafka")) {
        incidentId = "INC-CUSTOM";
      } else if (svc.includes("billing")) {
        incidentId = "INC-101";
      } else {
        incidentId = "INC-LIVE";
      }
    }

    const tsRaw = raw.mentioned_at || raw.updated_at || raw.created_at || raw.timestamp || raw.var_date;
    const timestamp = formatIsoShort(tsRaw);
    const preview = text.length > 185 ? `${text.slice(0, 185).trim()}...` : text;

    return {
      id: raw.id || `${incidentId}-${preview.slice(0, 28)}`,
      badge,
      badgeCls,
      cardCls,
      incidentId,
      timestamp,
      preview: preview || "(Empty memory entry)",
    };
  }

  function updateBankPill() {
    if (state.queryingHindsight) {
      elBankPillText.textContent = `QUERYING HINDSIGHT... · ${state.bankName} (${state.bankMemoryCount} MEM)`;
      return;
    }
    const modePrefix = state.liveBackend ? "LIVE GROQ + HINDSIGHT" : "SANDBOX";
    elBankPillText.textContent = `${modePrefix} · ${state.bankName} (${state.bankMemoryCount} MEM)`;
    document.querySelectorAll(".bank-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.bank === state.bankName);
    });
  }

  function renderTraceChips(trace = null) {
    if (trace) {
      state.lastTrace = { ...state.lastTrace, ...trace };
    }
    const t = state.lastTrace;
    const op = String(t.operation || "RECALL").toUpperCase();
    const opCls = op === "RETAIN" ? "op-retain" : op === "REFLECT" ? "op-reflect" : "op-recall";
    const bankTxt = `bank: ${t.bank_id || state.bankName}`;
    const idTxt = `id: ${String(t.memory_id || "baseline").slice(0, 18)}`;
    const latTxt = t.latency_ms && t.latency_ms > 0 ? `${Math.round(t.latency_ms)}ms` : "Ready";

    const pairs = [
      ["trace-op", "trace-bank", "trace-id", "trace-lat"],
      ["modal-trace-op", "modal-trace-bank", "modal-trace-id", "modal-trace-lat"],
    ];
    for (const [opId, bId, iId, lId] of pairs) {
      const eOp = $(opId);
      const eB = $(bId);
      const eI = $(iId);
      const eL = $(lId);
      if (eOp) {
        eOp.className = `trace-chip ${opCls}`;
        eOp.textContent = op;
      }
      if (eB) eB.textContent = bankTxt;
      if (eI) eI.textContent = idTxt;
      if (eL) eL.textContent = latTxt;
    }
  }

  function renderApiProofPreview() {
    const pre = $("api-proof-json");
    if (pre) {
      pre.textContent = JSON.stringify(state.lastApiProof, null, 2);
    }
  }

  function updateEvidenceDistinction(liveRecalledCount = null) {
    if (!elEvidenceDistinction) return;
    const sc = currentScenario();
    const leftLabel =
      liveRecalledCount !== null
        ? `Live Hindsight recall() (${liveRecalledCount} matched)`
        : `Scenario Evidence (${sc.evidence.length} baseline)`;
    elEvidenceDistinction.textContent = `${leftLabel} · Live Retained Bank (${state.bankMemoryCount} MEM)`;
  }

  function renderLiveFooter(isLiveCall = false) {
    elLiveProofStrip.classList.toggle("verified-live", isLiveCall || state.liveBackend);
    // Single source of truth: always matches header N MEM pill and Bank Switcher modal count
    const factCount = state.bankMemoryCount;
    const factWord = factCount === 1 ? "Fact" : "Facts";
    const latLabel = state.queryingHindsight
      ? "Querying Hindsight..."
      : state.lastLatencyMs > 0
      ? `${Math.round(state.lastLatencyMs).toLocaleString()}ms`
      : "Ready";
    elLiveProofMetrics.textContent = `Hindsight: ${factCount} ${factWord} · qwen3.8-27b · ${latLabel}`;
    updateEvidenceDistinction();
  }

  function renderBankMemoryList() {
    const header = $("bank-mem-header");
    const list = $("bank-mem-list");
    if (!header || !list) return;

    const total = state.bankItems.length;
    header.textContent = `Live Stored Memories in Hindsight Bank (${total})`;

    if (!total) {
      list.innerHTML = `<div class="evidence-card type-telemetry">
        <div class="evidence-head"><span>EMPTY BANK</span><span>0 STORED</span></div>
        <div class="evidence-body">Bank "${escapeHtml(
          state.bankName
        )}" has 0 stored memories. Use Tools -> Mark Scar, Retain Runbook, or + Inject Custom Log to persist live memories.</div>
      </div>`;
      return;
    }

    list.innerHTML = state.bankItems
      .map((raw) => {
        const m = normalizeBankItem(raw);
        return `<div class="evidence-card ${m.cardCls}">
          <div class="mem-meta-row">
            <div class="mem-meta-left">
              <span class="mem-badge ${m.badgeCls}">${escapeHtml(m.badge)}</span>
              <span class="mem-inc-pill">${escapeHtml(m.incidentId)}</span>
            </div>
            <span class="mem-ts">${escapeHtml(m.timestamp)}</span>
          </div>
          <div class="evidence-body">${escapeHtml(m.preview)}</div>
        </div>`;
      })
      .join("");
  }

  function mergeRetainedMemoryIntoBank(retainedItem, apiItems = null, apiCount = null) {
    const prevCount = state.bankMemoryCount;
    if (Array.isArray(apiItems) && apiItems.length >= state.bankItems.length) {
      state.bankItems = apiItems.slice();
    }
    if (retainedItem) {
      const rText = String(retainedItem.text || "").slice(0, 72).toLowerCase();
      const exists = state.bankItems.some(
        (x) =>
          (retainedItem.id && x.id === retainedItem.id) ||
          String(x.text || "").slice(0, 72).toLowerCase() === rText
      );
      if (!exists) {
        state.bankItems.unshift(retainedItem);
      }
    }
    const nextCount = Math.max(
      state.bankItems.length,
      typeof apiCount === "number" ? apiCount : 0,
      retainedItem ? prevCount + 1 : prevCount
    );
    state.bankMemoryCount = state.bankItems.length || nextCount;
    state.lastFactsCount = state.bankMemoryCount;
    if (!state.liveBackend) {
      state.sandboxBanks[state.bankName] = state.bankItems.slice();
    }
    updateBankPill();
    renderBankMemoryList();
    renderLiveFooter(true);
    return { prevCount, nextCount: state.bankMemoryCount };
  }

  async function syncBankStatus(targetBankId = null) {
    if (window.location.protocol === "file:") {
      state.bankMemoryCount = state.bankItems.length;
      updateBankPill();
      renderBankMemoryList();
      renderLiveFooter(false);
      return;
    }
    const qs = targetBankId ? `?bank_id=${encodeURIComponent(targetBankId)}` : "";
    const t0 = performance.now();
    state.queryingHindsight = true;
    updateBankPill();
    renderLiveFooter(false);
    try {
      const res = await fetch(`/api/status${qs}`, { method: "GET" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.bank_id) state.bankName = data.bank_id;
      const fetchedItems = Array.isArray(data.items) ? data.items : [];

      if (data.live_ready) {
        state.liveBackend = true;
        state.bankItems = fetchedItems;
        // Keep header N MEM badge and Bank Switcher list count 100% identical
        state.bankMemoryCount = fetchedItems.length;
        state.lastFactsCount = state.bankMemoryCount;
      } else {
        state.liveBackend = false;
        const savedSandbox = state.sandboxBanks[state.bankName] || [];
        state.bankItems = savedSandbox.slice();
        state.bankMemoryCount = state.bankItems.length;
        state.lastFactsCount = state.bankMemoryCount;
      }

      const inp = $("bank-id-input");
      if (inp) inp.value = state.bankName;
      const lbl = $("reflect-sutra-label");
      if (lbl) lbl.textContent = `Synthesized Operational Policy (Bank: ${state.bankName})`;

      const latestId = fetchedItems[0]?.id ? String(fetchedItems[0].id).slice(0, 12) : "synced";
      renderTraceChips({
        operation: "RECALL",
        bank_id: state.bankName,
        memory_id: latestId,
        latency_ms: state.lastLatencyMs > 0 ? state.lastLatencyMs : Math.round(performance.now() - t0),
      });
    } catch (_) {
      state.liveBackend = false;
      state.bankMemoryCount = state.bankItems.length;
    } finally {
      state.queryingHindsight = false;
      updateBankPill();
      renderBankMemoryList();
      renderLiveFooter(false);
    }
  }

  // ------------------------------------------------------------------------
  // Live Outage Burn Clock (100% Scenario-Driven)
  // ------------------------------------------------------------------------
  function renderClock() {
    const sc = currentScenario();
    elOutageClock.classList.remove("healed", "ghost-escalated");
    elClockTimer.textContent = formatMMSS(state.elapsedSeconds);

    if (state.healed) {
      elOutageClock.classList.add("healed");
      elClockStatus.textContent = "SEV-1 RESOLVED";
      elClockSaved.textContent = `$${state.savedDollars.toLocaleString()} SAVED`;
      elBrandSub.textContent = "HINDSIGHT MEMORY VS. STATELESS AMNESIA · INCIDENT HEALED";
      return;
    }

    if (state.ghostMode) {
      elOutageClock.classList.add("ghost-escalated");
      elClockStatus.textContent = `GHOST CRASH: -$${sc.ghostBurnPerMin.toLocaleString()}/min`;
      elClockSaved.textContent = `${sc.ghostConns}/100 SPIKE`;
      elBrandSub.textContent = `COUNTERFACTUAL GHOST SIMULATION · ${sc.ghostConns}/100 SATURATION`;
      return;
    }

    elClockStatus.textContent = `OUTAGE BURNING: -$${sc.burnPerMin.toLocaleString()}/min`;
    elClockSaved.textContent = `$${state.savedDollars.toLocaleString()} SAVED`;
    elBrandSub.textContent = "HINDSIGHT MEMORY VS. STATELESS AMNESIA · SEV-1 ACTIVE INCIDENT";
  }

  setInterval(() => {
    if (!state.healed) {
      state.elapsedSeconds += 1;
      renderClock();
    }
  }, 1000);

  // ------------------------------------------------------------------------
  // 60fps Isometric Traveling Light Pulses along Laser Conduits
  // ------------------------------------------------------------------------
  const packetLayer = $("packets-layer");
  const conduitPaths = {
    appToPgb: $("path-app-pgb"),
    pgbToDb: $("path-pgb-db"),
  };

  const packets = [];
  function initPackets() {
    packetLayer.innerHTML = "";
    packets.length = 0;
    const specs = [
      { key: "appToPgb", count: 6 },
      { key: "pgbToDb", count: 4 },
    ];
    for (const s of specs) {
      const pathEl = conduitPaths[s.key];
      const len = pathEl.getTotalLength();
      for (let i = 0; i < s.count; i++) {
        const orb = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        orb.setAttribute("r", "3.6");
        packetLayer.appendChild(orb);
        packets.push({ key: s.key, pathEl, len, progress: i / s.count, el: orb });
      }
    }
  }

  let lastTs = performance.now();
  function tickPackets(now) {
    const dt = Math.min((now - lastTs) / 1000, 0.05);
    lastTs = now;

    for (const p of packets) {
      let speed = 0.55;
      let fill = "#F59E0B";
      let r = 3.6;

      if (state.healed) {
        speed = 0.36;
        fill = "#00E599";
        r = 3.1;
      } else if (state.ghostMode) {
        speed = p.key === "appToPgb" ? 1.45 : 0.22;
        fill = p.key === "appToPgb" ? "#FF3B5C" : "#F59E0B";
        r = p.key === "appToPgb" ? 4.5 : 3.0;
      } else {
        if (p.key === "appToPgb") {
          speed = 0.82;
          fill = "#F59E0B";
          r = 3.8;
        } else {
          speed = 0.42;
          fill = "#00E599";
          r = 3.1;
        }
      }

      p.progress = (p.progress + speed * dt) % 1;
      const pt = p.pathEl.getPointAtLength(p.progress * p.len);
      p.el.setAttribute("cx", pt.x.toFixed(1));
      p.el.setAttribute("cy", pt.y.toFixed(1));
      p.el.setAttribute("r", String(r));
      p.el.setAttribute("fill", fill);
    }
    requestAnimationFrame(tickPackets);
  }

  // ------------------------------------------------------------------------
  // Isometric 3D Digital Twin Renderer (100% State-Driven + Exact Ring Math)
  // ------------------------------------------------------------------------
  function renderIsometricStage() {
    const sc = currentScenario();
    const isGhost = state.ghostMode && !state.healed;

    document.body.classList.toggle("state-healed", state.healed);
    document.body.classList.toggle("mode-ghost", isGhost);

    elStageCtx.textContent = sc.stageContext;
    elGhostBtn.classList.toggle("active", isGhost);
    elGhostBtn.setAttribute("aria-pressed", String(isGhost));
    elGhostBtnLabel.textContent = isGhost ? "Exit Ghost Preview" : "Ghost Preview";

    // Node Names
    $("iso-app-name").textContent = sc.appLabel;
    $("iso-pgb-name").textContent = sc.pgbLabel;
    $("iso-db-name").textContent = sc.dbLabel;

    // Beams
    const beam1 = $("beam-app-pgb");
    const beam2 = $("beam-pgb-db");

    // Holographic Ring Gauge (exact math) & PgBouncer colors
    const holoGauge = $("holo-ring-gauge");
    const holoOuter = $("holo-ring-outer");
    const holoInner = $("holo-ring-inner");
    const pgbPad = $("pgb-pad");
    const pgbCore = $("pgb-core");
    const pgbPillBg = $("pgb-pill-bg");
    const pgbLblBox = $("pgb-lbl-box");
    const pgbConnsTxt = $("pgb-conns-txt");
    const pgbSatTxt = $("pgb-sat-txt");

    // App gauge
    const appGaugeArc = $("app-gauge-arc");
    const appGaugePct = $("app-gauge-pct");
    const appBadges = $("iso-app-badges");
    const dbBadges = $("iso-db-badges");

    // 100% State-Driven Ghost Billboard text
    $("ghost-bb-headline").textContent = sc.ghostHeadline || `${sc.ghostConns}/100 THUNDERING HERD`;
    $("ghost-bb-sub").textContent = sc.ghostSub || `Stateless command floods ${sc.pgbLabel} · -$${sc.ghostBurnPerMin.toLocaleString()}/min`;
    $("ghost-bb-cta").textContent = isGhost ? "SIMULATION ACTIVE" : "CLICK / SPACE";

    // Exact Mathematical Ring-Gauge Sync: stroke-dashoffset = C * (1 - clamp(conns/100))
    const activeConns = state.healed ? sc.healedConns : isGhost ? sc.ghostConns : sc.pgbConns;
    const fillRatio = Math.min(Math.max(activeConns, 0), 100) / 100;
    const ringOffset = (HOLO_RING_CIRCUMFERENCE * (1 - fillRatio)).toFixed(2);
    holoGauge.setAttribute("stroke-dasharray", String(HOLO_RING_CIRCUMFERENCE));
    holoGauge.setAttribute("stroke-dashoffset", ringOffset);
    holoGauge.dataset.fillPct = String(Math.round(fillRatio * 100));

    if (state.healed) {
      beam1.setAttribute("class", "iso-beam beam-emerald");
      beam2.setAttribute("class", "iso-beam beam-emerald");

      holoGauge.setAttribute("stroke", "#00E599");
      holoGauge.setAttribute("filter", "url(#glow-emerald)");
      holoOuter.setAttribute("stroke", "rgba(0, 229, 153, 0.7)");
      holoInner.setAttribute("stroke", "rgba(167, 243, 208, 0.65)");
      pgbPad.setAttribute("fill", "rgba(0, 229, 153, 0.14)");
      pgbPad.setAttribute("stroke", "#00E599");
      pgbPad.setAttribute("filter", "url(#glow-emerald)");
      pgbCore.setAttribute("fill", "rgba(0, 229, 153, 0.24)");
      pgbCore.setAttribute("stroke", "#00E599");
      pgbPillBg.setAttribute("fill", "rgba(6, 28, 24, 0.94)");
      pgbPillBg.setAttribute("stroke", "#00E599");
      pgbLblBox.setAttribute("stroke", "rgba(0, 229, 153, 0.55)");

      pgbConnsTxt.textContent = `${sc.healedConns}/100 CONNS`;
      pgbSatTxt.textContent = `HEALTHY POOL FLOW (${sc.healedConns}%)`;
      pgbSatTxt.setAttribute("fill", "#6EE7B7");

      appGaugeArc.setAttribute("stroke", "#00E599");
      appGaugeArc.setAttribute("stroke-dashoffset", (125.6 * (1 - sc.healedConns / 100)).toFixed(1));
      appGaugePct.textContent = `${sc.healedConns}%`;
      appGaugePct.setAttribute("fill", "#6EE7B7");
      appBadges.textContent = `${sc.healedConns}/100 CONNS · POOL CAPPED`;
      appBadges.setAttribute("fill", "#00E599");

      dbBadges.textContent = `HEALTHY · 12ms · ${sc.healedConns}/100 CONNS`;
      elTeleStripText.textContent = sc.telemetryHealed;
    } else if (isGhost) {
      beam1.setAttribute("class", "iso-beam beam-crimson");
      beam2.setAttribute("class", "iso-beam beam-surge");

      holoGauge.setAttribute("stroke", "#FF3B5C");
      holoGauge.setAttribute("filter", "url(#glow-crimson)");
      holoOuter.setAttribute("stroke", "#FF3B5C");
      holoInner.setAttribute("stroke", "#FFFFFF");
      pgbPad.setAttribute("fill", "rgba(255, 59, 92, 0.3)");
      pgbPad.setAttribute("stroke", "#FF3B5C");
      pgbPad.setAttribute("filter", "url(#glow-crimson)");
      pgbCore.setAttribute("fill", "rgba(255, 59, 92, 0.5)");
      pgbCore.setAttribute("stroke", "#FFFFFF");
      pgbPillBg.setAttribute("fill", "rgba(48, 8, 18, 0.96)");
      pgbPillBg.setAttribute("stroke", "#FF3B5C");
      pgbLblBox.setAttribute("stroke", "#FF3B5C");

      pgbConnsTxt.textContent = `${sc.ghostConns}/100 CONNS`;
      pgbSatTxt.textContent = sc.day === 4 ? "QUEUEPOOL OVERFLOW!" : "THUNDERING HERD OVERFLOW!";
      pgbSatTxt.setAttribute("fill", "#FFFFFF");

      appGaugeArc.setAttribute("stroke", "#FF3B5C");
      appGaugeArc.setAttribute("stroke-dashoffset", "0");
      appGaugePct.textContent = `${sc.ghostConns}%`;
      appGaugePct.setAttribute("fill", "#FF6B81");
      appBadges.textContent = sc.day === 4 ? "SCALE STORM · QUEUE FULL" : "RESTART STORM · CRASHLOOP";
      appBadges.setAttribute("fill", "#FF6B81");

      dbBadges.textContent = "SATURATED · 420ms · 100/100 CONNS";
      elTeleStripText.textContent = sc.telemetryGhost;
    } else {
      beam1.setAttribute("class", "iso-beam beam-surge");
      beam2.setAttribute("class", "iso-beam beam-emerald");

      holoGauge.setAttribute("stroke", "#FF3B5C");
      holoGauge.setAttribute("filter", "url(#glow-crimson)");
      holoOuter.setAttribute("stroke", "rgba(255, 92, 119, 0.65)");
      holoInner.setAttribute("stroke", "rgba(255, 160, 175, 0.55)");
      pgbPad.setAttribute("fill", "rgba(255, 59, 92, 0.16)");
      pgbPad.setAttribute("stroke", "#FF3B5C");
      pgbPad.setAttribute("filter", "url(#glow-crimson)");
      pgbCore.setAttribute("fill", "rgba(255, 59, 92, 0.22)");
      pgbCore.setAttribute("stroke", "#FF3B5C");
      pgbPillBg.setAttribute("fill", "rgba(24, 8, 16, 0.92)");
      pgbPillBg.setAttribute("stroke", "#FF3B5C");
      pgbLblBox.setAttribute("stroke", "rgba(255, 59, 92, 0.45)");

      pgbConnsTxt.textContent = `${sc.pgbConns}/100 CONNS`;
      pgbSatTxt.textContent = sc.pgbSatText;
      pgbSatTxt.setAttribute("fill", "#FDA4AF");

      appGaugeArc.setAttribute("stroke", "#F59E0B");
      appGaugeArc.setAttribute("stroke-dashoffset", (125.6 * (1 - sc.appLoadPct / 100)).toFixed(1));
      appGaugePct.textContent = `${sc.appLoadPct}%`;
      appGaugePct.setAttribute("fill", "#FDE68A");
      appBadges.textContent = sc.appBadges;
      appBadges.setAttribute("fill", "#FBBF24");

      dbBadges.textContent = sc.dbBadges;
      elTeleStripText.textContent = sc.telemetryLive;
    }

    // Cost of Amnesia side-by-side ROI Delta Badge on Heal
    if (elDeltaBadge) {
      elDeltaBadge.classList.toggle("visible", state.healed);
      if (state.healed) {
        elDeltaStateless.textContent = `Stateless AI: -$${sc.ghostBurnPerMin.toLocaleString()}/min · ${
          sc.ghostLossPct || "78.2%"
        } loss · ${sc.ghostConns}/100 crash`;
        elDeltaBodhi.textContent = `BodhiGuard: $0 outage · 0.00% loss · ${sc.healedConns}/100 healed`;
      }
    }

    // Story rail active progress bar
    const progressMap = { 1: "20%", 4: "58%", 9: "100%" };
    elRailProgress.style.width = progressMap[state.activeDay] || "100%";

    renderClock();
    if (state.selectedNode) openInspector(state.selectedNode);
  }

  // ------------------------------------------------------------------------
  // Click-to-Inspect Isometric Node Telemetry
  // ------------------------------------------------------------------------
  function openInspector(nodeKey) {
    state.selectedNode = nodeKey;
    const sc = currentScenario();
    const data = sc.inspector[nodeKey];
    if (!data) return;

    const labelMap = { app: sc.appLabel, pgbouncer: sc.pgbLabel, postgres: sc.dbLabel };
    elInspName.textContent = labelMap[nodeKey] || nodeKey;

    let statusCls = data.status;
    let badgeTxt = data.badge;
    let metrics = data.metrics;
    let logTxt = data.log;

    if (state.healed) {
      statusCls = "healthy";
      badgeTxt = "HEALED";
      if (nodeKey === "pgbouncer") {
        metrics = [
          { k: "Conns", v: `${sc.healedConns} / 100` },
          { k: "Waiting", v: "0" },
          { k: "State", v: "DRAINED" },
        ];
        logTxt = `[HEALED] sudo systemctl reload pgbouncer complete · active slots drained to ${sc.healedConns}/100`;
      }
    } else if (state.ghostMode && nodeKey === "pgbouncer") {
      statusCls = "critical";
      badgeTxt = "OVERFLOW";
      metrics = [
        { k: "Conns", v: `${sc.ghostConns} / 100` },
        { k: "Waiting", v: "640" },
        { k: "Burn", v: `-$${sc.ghostBurnPerMin.toLocaleString()}/m` },
      ];
      logTxt = `[GHOST SIMULATION] ${sc.ghostSub} (${sc.ghostConns}/100 CONNS) — total SEV-1 collapse`;
    }

    elInspBadge.className = `insp-badge ${statusCls}`;
    elInspBadge.textContent = badgeTxt;
    elInspMetrics.innerHTML = metrics
      .map(
        (m) =>
          `<div class="insp-cell"><div class="insp-k">${escapeHtml(m.k)}</div><div class="insp-v">${escapeHtml(
            m.v
          )}</div></div>`
      )
      .join("");
    elInspLog.textContent = logTxt;
    elInspector.classList.add("open");
  }

  function closeInspector() {
    state.selectedNode = null;
    elInspector.classList.remove("open");
  }

  // ------------------------------------------------------------------------
  // Dual-Brain Right Column Renderer (Zero Day 4 Policy Leak on Day 1)
  // ------------------------------------------------------------------------
  function renderDualBrain() {
    const sc = currentScenario();
    const isColdEmpty = Boolean(sc.coldStart && sc.evidence.length === 0);

    elAmnesiaCmd.textContent = sc.amnesiaCmd;
    elTrapTitle.textContent = sc.trapTitle;
    elTrapSub.textContent = sc.trapSub;
    elLockedExec.classList.toggle("unlocked-coldstart", !sc.locked);

    elBodhiConf.textContent = sc.confidence;
    elScarLabel.textContent = sc.scarLabel;
    elScarTag.textContent = sc.scarTag;
    elBodhiReasoning.textContent = sc.bodhiReasoning;
    elBodhiCmd.textContent = sc.bodhiCmd;

    // 3D Shield & Banner State
    elShieldGlow.classList.toggle("healed", state.healed);
    elInterceptBanner.classList.remove("healed", "coldstart");

    if (state.healed) {
      elShieldOuter.setAttribute("stroke", "url(#shield-grad-emerald)");
      elShieldOuter.setAttribute("fill", "rgba(16, 185, 129, 0.16)");
      elShieldInner.setAttribute("fill", "rgba(16, 185, 129, 0.12)");
      elShieldPadlock.style.display = "none";
      elShieldCheck.style.display = "block";
      elInterceptBanner.classList.add("healed");
      setInterceptBanner(ICO.check, "VERIFIED FIX EXECUTED // TOPOLOGY HEALED");
      elExecBtn.classList.add("executed");
      setExecButtonLabel(ICO.check, "Fix Verified · Click to Replay");
      elExecBtnSub.textContent = `PgBouncer drained to ${sc.healedConns}/100 CONNS`;
      elCopyPostMortem.disabled = false;
      elCopyPostMortem.title = "Copy structured Markdown Post-Mortem to clipboard";
    } else {
      elShieldOuter.setAttribute("stroke", "url(#shield-grad-crimson)");
      elShieldOuter.setAttribute("fill", "rgba(239, 68, 68, 0.16)");
      elShieldInner.setAttribute("fill", "rgba(239, 68, 68, 0.14)");
      elShieldPadlock.style.display = "block";
      elShieldCheck.style.display = "none";
      if (!sc.locked) elInterceptBanner.classList.add("coldstart");
      setInterceptBanner(sc.locked ? ICO.lock : ICO.warn, sc.interceptBanner);
      elExecBtn.classList.remove("executed");
      setExecButtonLabel(ICO.bolt, "Execute Verified Fix");
      elExecBtnSub.textContent = sc.execSub;
      elExecTerminal.classList.remove("visible");
      elExecTerminal.textContent = "";
      elCopyPostMortem.disabled = true;
      elCopyPostMortem.title = "Execute Verified Fix first to copy Markdown Post-Mortem";
    }

    // Evidence & Policy Drawer — STRICT Day 1 & Custom-Domain Isolation (Zero Cross-Service Policy Leak)
    elEvidenceToggleLabel.textContent = `View Recalled Evidence & reflect() Policy (${sc.evidence.length})`;
    if (isColdEmpty) {
      elPinnedReflectCard.classList.add("cold-empty");
      elPinnedReflectTitle.textContent = "COLD START · NO SYNTHESIZED POLICY";
      elPinnedReflectTs.textContent = "DAY 1 · 0 MEM";
      elPinnedReflectText.textContent =
        "0 memories recalled — cold start. Click Mark Scar to retain your first anti-pattern.";
      elEvidenceList.innerHTML = `<div class="evidence-card type-telemetry">
        <div class="evidence-head"><span>COLD START</span><span>0 RECALLED</span></div>
        <div class="evidence-body">0 memories recalled — cold start. Click Mark Scar to retain your first anti-pattern.</div>
      </div>`;
    } else if (sc.customPolicy && sc.evidence.length === 0) {
      elPinnedReflectCard.classList.add("cold-empty");
      elPinnedReflectTitle.textContent = sc.customPolicyTitle || "NO MATCHING POLICY YET (UNSEEN DOMAIN)";
      elPinnedReflectTs.textContent = sc.customPolicyTag || "CUSTOM · 0 MATCHES";
      elPinnedReflectText.textContent = sc.customPolicy;
      elEvidenceList.innerHTML = `<div class="evidence-card type-telemetry">
        <div class="evidence-head"><span>NO PRIOR MATCHES</span><span>0 RECALLED</span></div>
        <div class="evidence-body">${escapeHtml(sc.customPolicy)}</div>
      </div>`;
    } else {
      elPinnedReflectCard.classList.remove("cold-empty");
      elPinnedReflectTitle.textContent = "SYNTHESIZED POLICY (Hindsight reflect())";
      elPinnedReflectTs.textContent = state.reflectTimestamp;
      elPinnedReflectText.textContent = sc.customPolicy || state.reflectPolicy;
      elEvidenceList.innerHTML = sc.evidence.length
        ? sc.evidence
            .map(
              (ev) => `
            <div class="evidence-card type-${ev.type}">
              <div class="evidence-head"><span>${escapeHtml(ev.badge)}</span><span>${escapeHtml(ev.tag)}</span></div>
              <div class="evidence-body">${escapeHtml(ev.body)}</div>
            </div>`
            )
            .join("")
        : `<div class="evidence-card type-telemetry">
            <div class="evidence-head"><span>NO PRIOR MATCHES</span><span>0 RECALLED</span></div>
            <div class="evidence-body">No stored memories matched this alert yet.</div>
          </div>`;
    }

    renderLiveFooter(false);
  }

  // ------------------------------------------------------------------------
  // Interactive Flows: Story Rail, Ghost Preview, Lock-Shake, Execute Fix
  // ------------------------------------------------------------------------
  function selectDay(dayNum) {
    state.customScenario = null;
    state.activeDay = dayNum;
    state.healed = false;
    state.ghostMode = false;
    state.elapsedSeconds = SCENARIOS[dayNum].startSeconds;

    document.querySelectorAll(".rail-pin").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.day) === dayNum);
    });
    pulseStoryRail();
    renderDualBrain();
    renderIsometricStage();
    showToast(`Timeline scrubbed -> Day ${dayNum} (${SCENARIOS[dayNum].id})`, "emerald");
  }

  function resetDemoState() {
    state.customScenario = null;
    state.activeDay = 9;
    state.healed = false;
    state.ghostMode = false;
    state.elapsedSeconds = SCENARIOS[9].startSeconds;
    state.evidenceOpen = false;
    elEvidenceToggle.classList.remove("open");
    elEvidenceToggle.setAttribute("aria-expanded", "false");
    elEvidenceDrawer.classList.remove("open");
    closeInspector();
    closeAllModals();
    closeToolsMenu();

    document.querySelectorAll(".rail-pin").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.day) === 9);
    });
    pulseStoryRail();
    renderDualBrain();
    renderIsometricStage();
    showToast("War-Room reset to clean Day 9 SEV-1 interception.", "emerald");
  }

  function toggleGhostPreview() {
    if (state.healed) state.healed = false;
    state.ghostMode = !state.ghostMode;
    const sc = currentScenario();
    renderDualBrain();
    renderIsometricStage();
    showToast(
      state.ghostMode
        ? `Ghost Simulation Active: ${sc.ghostHeadline} (-$${sc.ghostBurnPerMin.toLocaleString()}/min)`
        : "Returned to Live Digital Twin telemetry",
      state.ghostMode ? "crimson" : "emerald"
    );
  }

  function triggerLockShake() {
    const sc = currentScenario();
    if (!sc.locked) {
      if (!state.ghostMode) toggleGhostPreview();
      showToast("Day 1 Cold Start: No Scar locked yet. Previewing thundering-herd crash.", "crimson");
      return;
    }

    elLockedExec.classList.remove("shaking");
    void elLockedExec.offsetWidth;
    elLockedExec.classList.add("shaking");

    elShieldGlow.classList.remove("flash");
    void elShieldGlow.offsetWidth;
    elShieldGlow.classList.add("flash");

    const day1Pin = $("ms-day1");
    day1Pin.classList.remove("scar-highlight");
    void day1Pin.offsetWidth;
    day1Pin.classList.add("scar-highlight");

    showToast(
      `INTERCEPTED BY BODHIGUARD · Recalled Day 1 Scar (INC-101): Blocked ${sc.amnesiaCmd.split(" ").slice(0, 3).join(" ")}`,
      "crimson"
    );
  }

  async function executeVerifiedFix() {
    if (state.healed) {
      state.healed = false;
      state.ghostMode = false;
      renderDualBrain();
      renderIsometricStage();
      showToast("Scenario re-armed for live replay.", "emerald");
      return;
    }

    const sc = currentScenario();
    const liveCmd = (elBodhiCmd.textContent || sc.bodhiCmd).trim();

    elExecBtn.disabled = true;
    setExecButtonLabel(ICO.spin, "Executing Verified Runbook...");
    elExecTerminal.classList.add("visible");
    elExecTerminal.textContent = `[SANDBOX] $ ${liveCmd}\n> Draining upstream slots on ${sc.pgbLabel}...`;

    await new Promise((r) => setTimeout(r, 420));
    elExecTerminal.textContent += `\n> Applying pool cap guardrail to ${sc.service}...`;

    await new Promise((r) => setTimeout(r, 460));
    elExecTerminal.textContent += `\n> [OK] ${sc.pgbLabel} healed: ${sc.pgbConns}/100 -> ${sc.healedConns}/100 CONNS`;

    state.ghostMode = false;
    state.healed = true;
    state.savedDollars = 42600;
    elExecBtn.disabled = false;

    elIsoHealWave.classList.remove("animating");
    void elIsoHealWave.offsetWidth;
    elIsoHealWave.classList.add("animating");

    renderDualBrain();
    renderIsometricStage();
    showToast(
      `Topology Healed · ${sc.pgbLabel} drained to ${sc.healedConns}/100 CONNS · $42,600 SAVED`,
      "emerald"
    );
  }

  // ------------------------------------------------------------------------
  // 1-Click 30s Learning Loop Auto-Play (Day 1 Scar -> Day 4 reflect() -> Day 9 Heal)
  // ------------------------------------------------------------------------
  function stopLearningLoop(finalState = "idle") {
    state.loopRunId += 1;
    state.loopRunning = false;
    if (elLoopBtn) {
      elLoopBtn.classList.remove("running");
      elLoopBtn.dataset.loopState = finalState;
      elLoopIco.innerHTML = ICO.play;
      elLoopTitle.textContent = finalState === "completed" ? "Replay 30s Loop" : "Watch 30s Loop";
      elLoopSub.textContent = finalState === "completed" ? "D1→D4→D9 Complete" : "Auto-Play D1→D4→D9";
    }
  }

  async function runLearningLoop() {
    if (state.loopRunning) {
      stopLearningLoop("idle");
      showToast("30s Learning Loop stopped.", "emerald");
      return;
    }

    const myRun = ++state.loopRunId;
    state.loopRunning = true;
    elLoopBtn.classList.add("running");
    elLoopBtn.dataset.loopState = "running";
    elLoopIco.innerHTML = ICO.stop;
    elLoopTitle.textContent = "Stop Loop";

    const waitBeat = (ms) =>
      new Promise((resolve) => {
        setTimeout(() => resolve(state.loopRunId === myRun), ms);
      });

    // Step 1: Day 1 Cold Start -> Ghost Preview Crash -> Mark Scar
    elLoopSub.textContent = "Step 1/3 · Day 1 Scar";
    selectDay(1);
    if (!(await waitBeat(1100))) return;

    state.ghostMode = true;
    renderDualBrain();
    renderIsometricStage();
    showToast("Loop 1/3: Day 1 blind restart triggers 240/100 herd (-$1,420/min)", "crimson");
    if (!(await waitBeat(1600))) return;

    state.ghostMode = false;
    renderTraceChips({
      operation: "RETAIN",
      bank_id: state.bankName,
      memory_id: "scar-inc101",
      latency_ms: 182,
    });
    renderDualBrain();
    renderIsometricStage();
    showToast("Loop 1/3: Hindsight retain() saved Day 1 [ANTI-PATTERN] Scar", "crimson");
    if (!(await waitBeat(1100))) return;

    // Step 2: Day 4 Cross-Service reflect() -> invoice-generator
    elLoopSub.textContent = "Step 2/3 · Day 4 reflect()";
    selectDay(4);
    pulseStoryRail();
    renderTraceChips({
      operation: "REFLECT",
      bank_id: state.bankName,
      memory_id: "rule-inc102",
      latency_ms: 340,
    });
    showToast("Loop 2/3: Hindsight reflect() transfers Scar to invoice-generator", "emerald");
    if (!(await waitBeat(1800))) return;

    // Step 3: Day 9 Active Interception + Verified Fix Heal
    elLoopSub.textContent = "Step 3/3 · Day 9 Heal";
    selectDay(9);
    if (!(await waitBeat(800))) return;

    triggerLockShake();
    renderTraceChips({
      operation: "RECALL",
      bank_id: state.bankName,
      memory_id: "recall-inc103",
      latency_ms: 215,
    });
    if (!(await waitBeat(1100))) return;

    await executeVerifiedFix();
    if (state.loopRunId !== myRun) return;

    stopLearningLoop("completed");
    showToast("30s Learning Loop complete: Day 1 Scar prevented Day 9 SEV-1 ($42,600 saved).", "emerald");
  }

  // ------------------------------------------------------------------------
  // Live Dual-Brain Triage (Groq qwen3.8-27b + Hindsight recall / custom-log)
  // ------------------------------------------------------------------------
  async function runDualBrainTriage(customPayload = null, endpoint = "/api/triage") {
    const btn = $("btn-run-triage");
    btn.classList.add("busy");
    btn.innerHTML = `${ICO.spin}<span>Querying Hindsight...</span>`;
    state.queryingHindsight = true;
    updateBankPill();
    renderLiveFooter(false);

    const sc = currentScenario();
    const payload = customPayload || {
      id: sc.id,
      service: sc.service,
      error_signature: sc.errorSig,
      raw_log: sc.inspector.app.log,
    };
    const reqBody = { incident: payload, bank_id: state.bankName };

    try {
      if (state.liveBackend) {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(reqBody),
        });
        if (!res.ok) {
          const err = await res.text();
          showToast(`Live API Error (${res.status}): ${err.slice(0, 100)}`, "crimson");
          return;
        }
        const data = await res.json();
        state.lastApiProof = {
          endpoint: `POST ${endpoint}`,
          request: reqBody,
          response: {
            trace: data.trace || null,
            memory_count: data.memory_count ?? state.bankMemoryCount,
            retained_memory_id: data.retained_memory?.id || null,
            stateless_cmd: data.stateless?.recommended_command || null,
            hindsight_cmd: data.hindsight?.recommended_command || null,
            anti_pattern_warnings: data.hindsight?.anti_pattern_warnings || [],
          },
        };
        renderApiProofPreview();
        if (data.trace) renderTraceChips(data.trace);

        if (data.stateless) {
          const sLat = Math.round(data.stateless.latency_ms || 312);
          elAmnesiaLatency.textContent = `0 MEM · ${sLat}ms`;
          elAmnesiaCmd.textContent = data.stateless.recommended_command;
        }
        if (data.hindsight) {
          const memCount = data.hindsight.memories_used_count ?? 0;
          const hLat = Math.round(data.hindsight.latency_ms || 420);
          state.lastLatencyMs = hLat;
          elBodhiConf.textContent = `${String(data.hindsight.confidence || "high").toUpperCase()} CONF`;
          elBodhiReasoning.textContent = data.hindsight.root_cause;
          elBodhiCmd.textContent = data.hindsight.recommended_command;

          const warnings = data.hindsight.anti_pattern_warnings || [];
          if (warnings.length > 0) {
            sc.locked = true;
            elLockedExec.classList.remove("unlocked-coldstart");
            elTrapTitle.textContent = "BLIND RESTART TRAP (BLOCKED)";
            elTrapSub.textContent = warnings[0];
            elInterceptBanner.classList.remove("coldstart");
            setInterceptBanner(ICO.lock, "INTERCEPTED BY BODHIGUARD // RESTART BLOCKED");
          } else {
            sc.locked = false;
            elLockedExec.classList.add("unlocked-coldstart");
            elTrapTitle.textContent = "NO MATCHING SCAR IN BANK";
            elTrapSub.textContent =
              memCount === 0
                ? "Cold start (0 memories) — use Tools -> Mark Scar to lock this trap"
                : "No anti-pattern scar matched this service/failure domain";
            elInterceptBanner.classList.add("coldstart");
            setInterceptBanner(ICO.warn, "LIVE RECALL COMPLETE // NO SCAR MATCHED");
          }

          const recalled = Array.isArray(data.hindsight.recalled_memories)
            ? data.hindsight.recalled_memories
            : [];
          elEvidenceToggleLabel.textContent = `View Recalled Evidence & reflect() Policy (${recalled.length})`;
          updateEvidenceDistinction(recalled.length);
          if (data.service_policy) {
            sc.customPolicy = data.service_policy;
            elPinnedReflectCard.classList.add("cold-empty");
            elPinnedReflectTitle.textContent = sc.customPolicyTitle || "NO MATCHING POLICY YET (UNSEEN DOMAIN)";
            elPinnedReflectTs.textContent = sc.customPolicyTag || "CUSTOM · RETAINED";
            elPinnedReflectText.textContent = data.service_policy;
          }
          elEvidenceList.innerHTML = recalled.length
            ? recalled
                .map((m) => {
                  const isScar = String(m.text || "").toUpperCase().includes("ANTI-PATTERN");
                  return `<div class="evidence-card ${isScar ? "type-scar" : "type-sutra"}">
                    <div class="evidence-head"><span>${isScar ? "SCAR · RECALLED" : "FACT · RECALLED"}</span><span>${escapeHtml(
                    m.type || "memory"
                  )}</span></div>
                    <div class="evidence-body">${escapeHtml(m.text || "")}</div>
                  </div>`;
                })
                .join("")
            : `<div class="evidence-card type-telemetry">
                <div class="evidence-head"><span>NO PRIOR MATCHES</span><span>0 RECALLED</span></div>
                <div class="evidence-body">${escapeHtml(
                  sc.customPolicy || "0 memories recalled — cold start. Click Mark Scar to retain your first anti-pattern."
                )}</div>
              </div>`;
        }

        // Live Custom Log Memory Increment (e.g., 7 MEM -> 8 MEM) + Bank Modal Prepend
        if (endpoint === "/api/custom-log") {
          const retainedObj = data.retained_memory || {
            id: `custom-${Date.now()}`,
            text: `[INC-CUSTOM] Service: ${payload.service} | Error: ${payload.error_signature} | Recommended Fix: ${
              data.hindsight?.recommended_command || sc.bodhiCmd
            }`,
            context: `SRE Incident Resolution | Incident: INC-CUSTOM | Outcome: VERIFIED`,
            fact_type: "experience",
            metadata: { service: payload.service, outcome: "VERIFIED", incident_id: "INC-CUSTOM" },
            mentioned_at: new Date().toISOString(),
          };
          const { prevCount, nextCount } = mergeRetainedMemoryIntoBank(
            retainedObj,
            data.bank_items,
            data.memory_count
          );
          showToast(
            `Custom log triaged & retained in Hindsight (${prevCount} MEM -> ${nextCount} MEM)`,
            "emerald"
          );
        } else {
          renderLiveFooter(true);
          showToast("Live Dual-Brain Triage complete (Groq qwen3.8-27b + Hindsight).", "emerald");
        }
        return;
      }

      // Smooth sandbox fallback when API keys aren't configured
      await new Promise((r) => setTimeout(r, 380));
      const simMs = 285 + Math.floor(Math.random() * 110);
      elAmnesiaLatency.textContent = `0 MEM · ${simMs}ms`;
      state.lastLatencyMs = simMs + 95;
      if (endpoint === "/api/custom-log") {
        const memId = `custom-${Date.now()}`;
        const retainedObj = {
          id: memId,
          text: `[INC-CUSTOM] Service: ${payload.service} | Error: ${payload.error_signature} | Verified Runbook: ${sc.bodhiCmd}`,
          context: "SRE Incident Resolution | Incident: INC-CUSTOM | Outcome: VERIFIED",
          fact_type: "experience",
          metadata: { service: payload.service, outcome: "VERIFIED", incident_id: "INC-CUSTOM" },
          mentioned_at: new Date().toISOString(),
        };
        state.lastApiProof = {
          endpoint: "POST /api/custom-log",
          request: reqBody,
          response: {
            trace: { operation: "RETAIN", bank_id: state.bankName, memory_id: memId, latency_ms: state.lastLatencyMs },
            retained_memory_id: memId,
            hindsight_cmd: sc.bodhiCmd,
          },
        };
        renderApiProofPreview();
        renderTraceChips(state.lastApiProof.response.trace);
        const { prevCount, nextCount } = mergeRetainedMemoryIntoBank(retainedObj);
        showToast(`Custom log retained (${prevCount} MEM -> ${nextCount} MEM)`, "emerald");
      } else {
        renderTraceChips({
          operation: "RECALL",
          bank_id: state.bankName,
          memory_id: sc.id.toLowerCase(),
          latency_ms: state.lastLatencyMs,
        });
        renderDualBrain();
        showToast(`Dual-Brain Triage complete · ${sc.evidence.length} memories recalled`, "emerald");
      }
    } finally {
      state.queryingHindsight = false;
      btn.classList.remove("busy");
      btn.innerHTML = `${ICO.bolt}<span>Run Dual-Brain Triage</span>`;
      updateBankPill();
      renderLiveFooter(state.liveBackend);
    }
  }

  // ------------------------------------------------------------------------
  // Human-in-the-Loop Retain (Mark Scar / Retain Runbook) & reflect()
  // ------------------------------------------------------------------------
  async function retainMemory(outcome) {
    const sc = currentScenario();
    const isFailed = outcome === "FAILED";
    const actionTaken = isFailed ? sc.amnesiaCmd : sc.bodhiCmd;
    const notes = isFailed
      ? `Retained from BodhiGuard War Room (${sc.id}): blind command triggers ${sc.ghostConns}/100 storm.`
      : `Verified in BodhiGuard War Room (${sc.id}): reloading PgBouncer and capping pool restores ${sc.healedConns}/100 health.`;

    const optimisticEntry = {
      id: `retained-${Date.now()}`,
      text: isFailed
        ? `[ANTI-PATTERN / DO NOT REPEAT] [${sc.id}] ${sc.service}: ${actionTaken} — ${notes}`
        : `[VERIFIED RUNBOOK] [${sc.id}] ${sc.service}: ${actionTaken}`,
      context: `SRE Incident Resolution | Incident: ${sc.id} | Outcome: ${outcome}`,
      fact_type: "experience",
      metadata: { service: sc.service, outcome, incident_id: sc.id },
      mentioned_at: new Date().toISOString(),
    };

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
          showToast(`Hindsight retain() error (${res.status})`, "crimson");
          return;
        }
        const rData = await res.json().catch(() => ({}));
        if (rData.trace) renderTraceChips(rData.trace);
        await syncBankStatus(state.bankName);
        mergeRetainedMemoryIntoBank(optimisticEntry);
      } catch (err) {
        showToast(`retain() network error: ${err}`, "crimson");
        return;
      }
    } else {
      mergeRetainedMemoryIntoBank(optimisticEntry);
    }

    if (isFailed) {
      sc.coldStart = false;
      sc.locked = true;
      sc.interceptBanner = "INTERCEPTED BY BODHIGUARD // RESTART BLOCKED";
      sc.evidence.unshift({
        type: "scar",
        badge: `SCAR · ${sc.id} (RETAINED)`,
        tag: "ANTI-PATTERN",
        body: `[ANTI-PATTERN / DO NOT REPEAT] ${actionTaken} — ${notes}`,
      });
      renderDualBrain();
      showToast("Scar Retained -> [ANTI-PATTERN / DO NOT REPEAT] locked in Hindsight", "crimson");
    } else {
      sc.coldStart = false;
      sc.evidence.push({
        type: "sutra",
        badge: `RUNBOOK · ${sc.id} (RETAINED)`,
        tag: "VERIFIED FIX",
        body: `[VERIFIED RUNBOOK] ${actionTaken}`,
      });
      renderDualBrain();
      showToast("Verified Runbook Retained into Hindsight bank", "emerald");
    }
  }

  async function runReflect() {
    pulseStoryRail();
    showToast("Running Hindsight reflect() neural consolidation across Day 1 -> Day 9...", "emerald");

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
          if (data.trace) renderTraceChips(data.trace);
        }
      } catch (_) {}
    }

    setTimeout(() => {
      const ts = formatUtcTime();
      if (insightText) {
        $("reflect-sutra-text").textContent = insightText;
        const clean = insightText.replace(/[#*`]+/g, "").replace(/\s+/g, " ").trim();
        state.reflectPolicy = clean.slice(0, 220) + (clean.length > 220 ? "..." : "");
      }
      state.reflectTimestamp = `LIVE · ${ts}`;
      renderDualBrain();
      openModal("modal-reflect");
    }, 850);
  }

  // ------------------------------------------------------------------------
  // 1-Click Post-Mortem Markdown Copy & RBAC YAML Copy
  // ------------------------------------------------------------------------
  async function copyTextSafe(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }

  async function copyPostMortem() {
    const sc = currentScenario();
    const md = [
      `# Post-Mortem — ${sc.id} (${sc.service})`,
      ``,
      `- **Generated:** ${new Date().toISOString()}`,
      `- **Hindsight Bank:** \`${state.bankName}\` (${state.bankMemoryCount} memories)`,
      `- **Digital Twin Path:** \`${sc.appLabel}\` -> \`${sc.pgbLabel}\` -> \`${sc.dbLabel}\``,
      ``,
      `## Root Cause`,
      `${(elBodhiReasoning.textContent || sc.bodhiReasoning).trim()}`,
      ``,
      `## Blocked Anti-Pattern (Memory Scar)`,
      `- **Intercepted Command:** \`${(elAmnesiaCmd.textContent || sc.amnesiaCmd).trim()}\``,
      `- **Reason:** ${(elTrapSub.textContent || sc.trapSub).trim()}`,
      ``,
      `## Verified Runbook Executed`,
      "```bash",
      (elBodhiCmd.textContent || sc.bodhiCmd).trim(),
      "```",
      ``,
      `## Impact & Recovery`,
      `- **Outage Clock Frozen:** \`${formatMMSS(state.elapsedSeconds)}\` · **$${state.savedDollars.toLocaleString()} SAVED**`,
      `- **Pool Recovery:** \`${sc.pgbLabel}\` drained \`${sc.pgbConns}/100\` -> \`${sc.healedConns}/100 CONNS\``,
      ``,
      `## Hindsight \`reflect()\` Policy`,
      `> ${state.reflectPolicy} *(${state.reflectTimestamp})*`,
    ].join("\n");

    await copyTextSafe(md);
    showToast(`Post-Mortem Markdown copied (${sc.id})`, "emerald");
  }

  // ------------------------------------------------------------------------
  // Custom Log Injection (Dynamic 3D Topology + Live Memory Increment)
  // ------------------------------------------------------------------------
  async function handleCustomLogSubmit() {
    const svc = $("custom-service-input").value.trim() || "custom-service";
    const log = $("custom-log-input").value.trim();
    if (!log) {
      showToast("Paste a raw error log first.", "crimson");
      return;
    }

    const lower = log.toLowerCase();
    const hostMatch = log.match(/host=([a-zA-Z0-9._-]+)/i);
    const depHost = hostMatch ? hostMatch[1].split(".")[0] : "upstream-gateway";
    const isRedis = lower.includes("redis") || lower.includes("oom") || lower.includes("maxmemory");
    const isKafka = lower.includes("kafka") || lower.includes("rebalance");

    const base = structuredClone(SCENARIOS[9]);
    base.id = "INC-CUSTOM";
    base.coldStart = false;
    base.service = svc;
    base.appLabel = `${svc} (live)`;
    base.pgbLabel = isRedis ? depHost || "redis-cache-01" : isKafka ? depHost || "kafka-broker-01" : depHost || `${svc}-dep`;
    base.dbLabel = isRedis ? "redis-replica-02" : isKafka ? "payment.settled" : "primary-datastore";
    base.stageContext = `CUSTOM LOG · ${svc} -> ${base.pgbLabel} -> ${base.dbLabel}`;
    base.errorSig = log.split("\n")[0].slice(0, 140);
    base.pgbSatText = isRedis ? "OOM MAXMEMORY SATURATION (99%)" : isKafka ? "CONSUMER REBALANCE LOOP (97%)" : "CUSTOM FAULT SATURATION (98%)";
    base.pgbConns = isRedis ? 99 : isKafka ? 97 : 98;
    base.appLoadPct = base.pgbConns;
    base.appBadges = isRedis ? "OOM · 15.98/16 GB" : isKafka ? "LAG 184K · REBAL" : "LIVE FAULT · 98%";
    base.locked = !state.liveBackend;
    base.memoriesCount = 0;
    base.evidence = [];
    base.inspector.app.log = log;
    base.inspector.pgbouncer.log = log;

    if (isRedis) {
      base.burnPerMin = 2450;
      base.ghostBurnPerMin = 6200;
      base.ghostConns = 190;
      base.ghostLossPct = "94.1%";
      base.ghostHeadline = "190K SESSIONS WIPED";
      base.ghostSub = "redis-cli FLUSHALL clears active auth tokens · -$6,200/min";
      base.amnesiaCmd = "redis-cli -h redis-cache-01 FLUSHALL";
      base.trapTitle = "DESTRUCTIVE FLUSH TRAP";
      base.trapSub = "FLUSHALL wipes 190k live user auth sessions";
      base.bodhiCmd = "redis-cli -h redis-cache-01 CONFIG SET maxmemory-policy volatile-lru";
      base.bodhiReasoning = "Intercepted destructive FLUSHALL; switching eviction policy to volatile-lru preserves active sessions.";
      base.execSub = "Set volatile-lru eviction policy";
      base.customPolicyTitle = "REDIS POLICY (Hindsight reflect())";
      base.customPolicyTag = "REDIS · 0 PRIOR MATCHES";
      base.customPolicy =
        "No matching Redis policy yet — retaining first Redis OOM anti-pattern (never run FLUSHALL; switch maxmemory-policy to volatile-lru).";
    } else if (isKafka) {
      base.burnPerMin = 1780;
      base.ghostBurnPerMin = 4100;
      base.ghostConns = 185;
      base.ghostLossPct = "58.4%";
      base.ghostHeadline = "64 POD REBALANCE STORM";
      base.ghostSub = "Scaling past 32 partitions amplifies lag · -$4,100/min";
      base.amnesiaCmd = "kubectl scale deployment/ledger-consumer --replicas=64 -n prod";
      base.trapTitle = "OVER-SCALE REBALANCE TRAP";
      base.trapSub = "Scaling past 32 partitions amplifies rebalance thrashing";
      base.bodhiCmd = "kubectl set env deployment/ledger-consumer MAX_POLL_RECORDS=100 -n prod";
      base.bodhiReasoning = "Intercepted over-scaling beyond 32 partitions; lowering MAX_POLL_RECORDS breaks rebalance loop.";
      base.execSub = "Cap MAX_POLL_RECORDS=100 cleanly";
      base.customPolicyTitle = "KAFKA POLICY (Hindsight reflect())";
      base.customPolicyTag = "KAFKA · 0 PRIOR MATCHES";
      base.customPolicy =
        "No matching Kafka policy yet — retaining first Kafka rebalance anti-pattern (never scale past 32 partitions; cap MAX_POLL_RECORDS=100).";
    } else if (!lower.includes("pgbouncer") && !lower.includes("psycopg2")) {
      base.customPolicyTitle = `${svc.toUpperCase()} POLICY (Hindsight reflect())`;
      base.customPolicyTag = "CUSTOM · 0 PRIOR MATCHES";
      base.customPolicy = `No matching policy yet for ${svc} — retaining first anti-pattern into Hindsight bank.`;
    }

    state.customScenario = base;
    state.healed = false;
    state.ghostMode = false;
    closeModal("modal-inject");
    renderDualBrain();
    renderIsometricStage();

    await runDualBrainTriage(
      { id: base.id, service: svc, error_signature: base.errorSig, raw_log: log },
      "/api/custom-log"
    );
  }

  // ------------------------------------------------------------------------
  // Tools Dropdown, Modals & Command Palette
  // ------------------------------------------------------------------------
  function toggleToolsMenu(force = null) {
    state.toolsOpen = force !== null ? force : !state.toolsOpen;
    elToolsMenu.classList.toggle("open", state.toolsOpen);
    elToolsBtn.setAttribute("aria-expanded", String(state.toolsOpen));
    elToolsMenu.setAttribute("aria-hidden", String(!state.toolsOpen));
  }

  function closeToolsMenu() {
    toggleToolsMenu(false);
  }

  function openModal(id) {
    closeToolsMenu();
    const el = $(id);
    if (!el) return;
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
        $("custom-service-input").value = CUSTOM_PRESETS.redis.service;
        $("custom-log-input").value = CUSTOM_PRESETS.redis.log;
      }
      setTimeout(() => $("custom-log-input").focus(), 20);
    }
    if (id === "modal-reflect") {
      renderBankMemoryList();
      renderTraceChips();
    }
    if (id === "modal-integrations") {
      renderApiProofPreview();
    }
  }

  function closeModal(id) {
    const el = $(id);
    if (!el) return;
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
    { name: "Run Dual-Brain Triage", desc: "Live Groq qwen3.8-27b + Hindsight recall", kbd: "TRIAGE", run: () => runDualBrainTriage() },
    { name: "Toggle Ghost Preview", desc: "Counterfactual crash simulation on 3D twin", kbd: "SPACE", run: () => toggleGhostPreview() },
    { name: "Execute Verified Fix", desc: "Heal digital twin & save $42,600", kbd: "HEAL", run: () => executeVerifiedFix() },
    { name: "Copy Post-Mortem Markdown", desc: "Export root cause, scar & reflect() rule", kbd: "COPY", run: () => copyPostMortem() },
    { name: "Run Hindsight reflect()", desc: "Neural sweep + consolidated memory graph", kbd: "REFLECT", run: () => runReflect() },
    { name: "Inject Custom Production Log", desc: "Redis OOM / Kafka Rebalance / Custom trace", kbd: "INJECT", run: () => openModal("modal-inject") },
    { name: "Open Bank Switcher & Stored Memories", desc: "Inspect live Hindsight memories & switch bank", kbd: "BANK", run: () => { syncBankStatus(state.bankName); openModal("modal-reflect"); } },
    { name: "Connect Integrations (PagerDuty / Slack / K8s)", desc: "Webhooks, Slack Scar Lock & Read-Only RBAC", kbd: "CONNECT", run: () => openModal("modal-integrations") },
    { name: "Mark Scar ([ANTI-PATTERN])", desc: "Retain failed command into Hindsight", kbd: "SCAR", run: () => retainMemory("FAILED") },
    { name: "Retain Verified Runbook", desc: "Store proven remediation into Hindsight", kbd: "RETAIN", run: () => retainMemory("VERIFIED") },
    { name: "Jump to Day 1: The Mistake (INC-101)", desc: "Cold-start billing-worker saturation (0 MEM)", kbd: "DAY 1", run: () => selectDay(1) },
    { name: "Jump to Day 4: The Rule (INC-102)", desc: "Cross-service invoice-generator reflect()", kbd: "DAY 4", run: () => selectDay(4) },
    { name: "Jump to Day 9: The Save (INC-103)", desc: "Active Scar interception & heal", kbd: "DAY 9", run: () => selectDay(9) },
    { name: "Reset Demo State", desc: "Clean replay back to Day 9 SEV-1", kbd: "RESET", run: () => resetDemoState() },
  ];

  function filterPalette(q) {
    const s = q.trim().toLowerCase();
    if (!s) return PALETTE_COMMANDS;
    return PALETTE_COMMANDS.filter(
      (c) => c.name.toLowerCase().includes(s) || c.desc.toLowerCase().includes(s) || c.kbd.toLowerCase().includes(s)
    );
  }

  function renderPalette(q) {
    const items = filterPalette(q);
    if (state.paletteIndex >= items.length) state.paletteIndex = 0;
    const list = $("palette-list");
    list.innerHTML = items
      .map(
        (c, i) => `<button class="palette-item ${i === state.paletteIndex ? "selected" : ""}" data-pidx="${i}">
          <div><div>${escapeHtml(c.name)}</div><div class="palette-item-desc">${escapeHtml(c.desc)}</div></div>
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
    $("btn-run-triage").addEventListener("click", () => runDualBrainTriage());
    $("btn-reset-demo").addEventListener("click", resetDemoState);
    $("btn-cmd-k").addEventListener("click", () => openModal("modal-palette"));
    $("bank-pill").addEventListener("click", () => {
      syncBankStatus(state.bankName);
      openModal("modal-reflect");
    });

    // Tools Dropdown
    elToolsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleToolsMenu();
    });
    document.addEventListener("click", (e) => {
      if (state.toolsOpen && !e.target.closest(".tools-menu-wrap")) closeToolsMenu();
    });
    elToolsMenu.querySelectorAll(".tool-item").forEach((item) => {
      item.addEventListener("click", () => {
        const act = item.dataset.tool;
        closeToolsMenu();
        if (act === "bank") { syncBankStatus(state.bankName); openModal("modal-reflect"); }
        else if (act === "inject") openModal("modal-inject");
        else if (act === "ghost") toggleGhostPreview();
        else if (act === "scar") retainMemory("FAILED");
        else if (act === "retain") retainMemory("VERIFIED");
        else if (act === "reflect") runReflect();
        else if (act === "integrations") openModal("modal-integrations");
      });
    });

    // Ghost Preview Pill & Holographic Billboard
    elGhostBtn.addEventListener("click", toggleGhostPreview);
    $("ghost-billboard").addEventListener("click", toggleGhostPreview);
    $("ghost-billboard").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleGhostPreview(); }
    });

    // Isometric Node Click-to-Inspect
    document.querySelectorAll(".iso-node").forEach((nodeEl) => {
      nodeEl.addEventListener("click", () => openInspector(nodeEl.dataset.node));
    });
    $("insp-close").addEventListener("click", closeInspector);

    // 3-Step Story Rail + 1-Click 30s Learning Loop
    document.querySelectorAll(".rail-pin").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.loopRunning) stopLearningLoop("idle");
        selectDay(Number(btn.dataset.day));
      });
    });
    if (elLoopBtn) {
      elLoopBtn.addEventListener("click", runLearningLoop);
    }

    // Lock-Shake on Stateless Blind Restart Trap
    elLockedExec.addEventListener("click", triggerLockShake);
    elLockedExec.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); triggerLockShake(); }
    });

    // Execute Verified Fix + Copy Post-Mortem
    elExecBtn.addEventListener("click", executeVerifiedFix);
    elCopyPostMortem.addEventListener("click", copyPostMortem);

    // Collapsible Evidence & Policy Drawer
    elEvidenceToggle.addEventListener("click", () => {
      state.evidenceOpen = !state.evidenceOpen;
      elEvidenceToggle.classList.toggle("open", state.evidenceOpen);
      elEvidenceToggle.setAttribute("aria-expanded", String(state.evidenceOpen));
      elEvidenceDrawer.classList.toggle("open", state.evidenceOpen);
      if (state.evidenceOpen) {
        setTimeout(() => elEvidenceDrawer.scrollIntoView({ behavior: "smooth", block: "nearest" }), 40);
      }
    });
    elPinnedReflectCard.addEventListener("click", () => {
      syncBankStatus(state.bankName);
      openModal("modal-reflect");
    });

    // Bank Switcher Input, Quick Chips & Modal reflect()
    $("btn-sync-bank").addEventListener("click", async () => {
      const nextBank = ($("bank-id-input").value || "").trim() || "bodhiguard-prod-sre";
      $("btn-sync-bank").textContent = "Syncing...";
      await syncBankStatus(nextBank);
      $("btn-sync-bank").textContent = "Sync Bank";
      showToast(`Synced Hindsight bank "${state.bankName}" (${state.bankMemoryCount} MEM)`, "emerald");
    });

    document.querySelectorAll(".bank-chip").forEach((chip) => {
      chip.addEventListener("click", async () => {
        const nextBank = chip.dataset.bank;
        $("bank-id-input").value = nextBank;
        await syncBankStatus(nextBank);
        showToast(`Switched bank -> "${state.bankName}" (${state.bankMemoryCount} MEM)`, "emerald");
      });
    });

    $("btn-modal-run-reflect").addEventListener("click", () => {
      closeModal("modal-reflect");
      runReflect();
    });

    // Integrations Modal: Copy Read-Only RBAC YAML, Copy API Proof & Monthly ROI Calculator
    const btnCopyRbac = $("btn-copy-rbac");
    if (btnCopyRbac) {
      btnCopyRbac.addEventListener("click", async () => {
        const yaml = ($("k8s-rbac-yaml")?.textContent || "").trim();
        await copyTextSafe(yaml);
        showToast("Kubernetes Read-Only RBAC YAML copied to clipboard", "emerald");
      });
    }

    const copyApiProofHandler = async () => {
      await copyTextSafe(JSON.stringify(state.lastApiProof, null, 2));
      showToast("Incident JSON / API Proof copied to clipboard", "emerald");
    };
    const btnCopyApiProof = $("btn-copy-api-proof");
    if (btnCopyApiProof) btnCopyApiProof.addEventListener("click", copyApiProofHandler);
    const btnCopyApiProofInject = $("btn-copy-api-proof-inject");
    if (btnCopyApiProofInject) btnCopyApiProofInject.addEventListener("click", copyApiProofHandler);

    document.querySelectorAll(".roi-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const outages = Number(chip.dataset.outages || 1);
        document.querySelectorAll(".roi-chip").forEach((c) => c.classList.toggle("active", c === chip));
        const monthlySavings = outages * 15 * 3840;
        const elVal = $("roi-savings-value");
        if (elVal) elVal.textContent = `$${monthlySavings.toLocaleString()}/mo saved`;
      });
    });

    // Custom Log Presets & Submit
    document.querySelectorAll(".preset-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const p = CUSTOM_PRESETS[chip.dataset.preset];
        if (p) {
          $("custom-service-input").value = p.service;
          $("custom-log-input").value = p.log;
        }
      });
    });
    $("btn-submit-custom-log").addEventListener("click", handleCustomLogSubmit);

    // Modal Close & Backdrop
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll(".modal-backdrop").forEach((b) => {
      b.addEventListener("click", (e) => {
        if (e.target === b) closeModal(b.id);
      });
    });

    // Command Palette Keyboard Nav
    const pInput = $("palette-input");
    pInput.addEventListener("input", (e) => {
      state.paletteIndex = 0;
      renderPalette(e.target.value);
    });
    pInput.addEventListener("keydown", (e) => {
      const items = filterPalette(pInput.value);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        state.paletteIndex = (state.paletteIndex + 1) % Math.max(items.length, 1);
        renderPalette(pInput.value);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        state.paletteIndex = (state.paletteIndex - 1 + Math.max(items.length, 1)) % Math.max(items.length, 1);
        renderPalette(pInput.value);
      } else if (e.key === "Enter" && items[state.paletteIndex]) {
        e.preventDefault();
        const chosen = items[state.paletteIndex];
        closeModal("modal-palette");
        chosen.run();
      }
    });

    // Global Shortcuts (Capture Phase on window so Escape ALWAYS closes overlays even after scrolling/focusing)
    window.addEventListener(
      "keydown",
      (e) => {
        const tag = ((e.target && e.target.tagName) || "").toLowerCase();
        const typing = tag === "input" || tag === "textarea";

        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          const p = $("modal-palette");
          if (p.classList.contains("open")) closeModal("modal-palette");
          else { closeAllModals(); openModal("modal-palette"); }
          return;
        }
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          closeAllModals();
          closeInspector();
          closeToolsMenu();
          if (state.loopRunning) stopLearningLoop("idle");
          if (document.activeElement && typeof document.activeElement.blur === "function") {
            document.activeElement.blur();
          }
          return;
        }
        if (!typing && !document.querySelector(".modal-backdrop.open")) {
          if (e.code === "Space") {
            e.preventDefault();
            toggleGhostPreview();
            return;
          }
          if (e.key === "1") {
            if (state.loopRunning) stopLearningLoop("idle");
            selectDay(1);
            return;
          }
          if (e.key === "2") {
            if (state.loopRunning) stopLearningLoop("idle");
            selectDay(4);
            return;
          }
          if (e.key === "3") {
            if (state.loopRunning) stopLearningLoop("idle");
            selectDay(9);
            return;
          }
        }
      },
      true
    );
  }

  function init() {
    initPackets();
    bindEvents();
    updateBankPill();
    renderTraceChips();
    renderApiProofPreview();
    renderDualBrain();
    renderIsometricStage();
    syncBankStatus();
    requestAnimationFrame(tickPackets);
  }

  init();
})();
