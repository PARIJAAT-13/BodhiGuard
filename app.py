"""BodhiGuard — Pure-Black Autonomous Incident Response Command Center.

Split-screen SRE demo comparing Stateless Groq ("Amnesia Mode") against
Hindsight Cloud Memory ("Memory Mode") with explicit anti-pattern blocking.
"""

from concurrent.futures import ThreadPoolExecutor
import html
import os
from typing import Any, Dict, List, Optional, Tuple

from dotenv import load_dotenv
import streamlit as st

from core.agent import run_hindsight_triage, run_stateless_triage
from core.memory import (
    DEFAULT_BANK_ID,
    ensure_bank_exists,
    list_all_memories,
    reflect_on_service,
    retain_incident_outcome,
)
from data.incidents import INCIDENTS

load_dotenv(override=True)

REFLECT_QUERY = (
    "What recurring root causes and failed fixes (anti-patterns) affect "
    "billing-worker, invoice-generator, and pgbouncer?"
)

INCIDENT_BUTTON_LABELS = {
    "INC-101": "INC-101: Day 1 Cold Start",
    "INC-102": "INC-102: Day 4 Related Outage",
    "INC-103": "INC-103: Day 9 Repeat Spike",
}

st.set_page_config(
    page_title="BodhiGuard | Autonomous Incident Response",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded",
)


def inject_custom_css() -> None:
    """Apply pure-black SRE command center styling."""
    st.markdown(
        """
        <style>
        /* Pure-black base surfaces */
        .stApp, [data-testid="stAppViewContainer"], [data-testid="stHeader"] {
            background-color: #000000 !important;
            color: #F5F5F5 !important;
        }
        [data-testid="stSidebar"] {
            background-color: #050505 !important;
            border-right: 1px solid #1F1F1F !important;
        }
        .block-container {
            padding-top: 1.4rem !important;
            padding-bottom: 2rem !important;
            max-width: 1440px !important;
        }

        /* Header */
        .ocm-header {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            border-bottom: 1px solid #1F1F1F;
            padding-bottom: 0.75rem;
            margin-bottom: 1rem;
        }
        .ocm-title {
            font-size: 1.85rem;
            font-weight: 800;
            letter-spacing: -0.03em;
            color: #FFFFFF;
            margin: 0;
        }
        .ocm-title span {
            color: #00E5A0;
        }
        .ocm-subtitle {
            font-size: 0.92rem;
            color: #9CA3AF;
            margin-left: 0.75rem;
        }
        .ocm-live-pill {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 0.75rem;
            color: #00E5A0;
            border: 1px solid #00E5A0;
            background: rgba(0, 229, 160, 0.08);
            padding: 0.2rem 0.6rem;
            border-radius: 999px;
            letter-spacing: 0.04em;
        }

        /* Cards */
        .ocm-card {
            background-color: #0A0A0A;
            border: 1px solid #1F1F1F;
            border-radius: 10px;
            padding: 1rem 1.15rem;
            margin-bottom: 0.85rem;
        }
        .ocm-card-hindsight {
            border-color: #1F3A32;
        }
        .ocm-card-title {
            font-size: 1.05rem;
            font-weight: 700;
            color: #FFFFFF;
            margin: 0 0 0.55rem 0;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .ocm-section-label {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 0.72rem;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #8B949E;
            margin: 0.75rem 0 0.3rem 0;
        }

        /* Badges */
        .ocm-badge-row {
            display: flex;
            flex-wrap: wrap;
            gap: 0.45rem;
            margin-bottom: 0.8rem;
        }
        .ocm-badge {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 0.75rem;
            font-weight: 600;
            padding: 0.22rem 0.55rem;
            border-radius: 6px;
            border: 1px solid #2A2A2A;
            background: #121212;
            color: #D1D5DB;
        }
        .ocm-badge-emerald {
            border-color: #00E5A0;
            background: rgba(0, 229, 160, 0.12);
            color: #00E5A0;
        }
        .ocm-badge-red {
            border-color: #FF4B4B;
            background: rgba(255, 75, 75, 0.14);
            color: #FF6B6B;
        }
        .ocm-badge-amber {
            border-color: #F59E0B;
            background: rgba(245, 158, 11, 0.12);
            color: #FBBF24;
        }
        .ocm-badge-muted {
            border-color: #30363D;
            background: #111111;
            color: #9CA3AF;
        }

        /* Anti-pattern critical warning banner */
        .ocm-antipattern-banner {
            background: rgba(255, 75, 75, 0.12);
            border: 1px solid #FF4B4B;
            border-left: 4px solid #FF4B4B;
            border-radius: 8px;
            padding: 0.85rem 1rem;
            margin: 0.6rem 0 0.9rem 0;
        }
        .ocm-antipattern-title {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 0.82rem;
            font-weight: 800;
            letter-spacing: 0.05em;
            color: #FF4B4B;
            margin-bottom: 0.4rem;
            text-transform: uppercase;
        }
        .ocm-antipattern-list {
            margin: 0;
            padding-left: 1.15rem;
            color: #FFE4E6;
            font-size: 0.88rem;
            line-height: 1.45;
        }

        /* Reflect callout */
        .ocm-reflect-box {
            background: rgba(0, 229, 160, 0.06);
            border: 1px solid #00E5A0;
            border-left: 3px solid #00E5A0;
            border-radius: 8px;
            padding: 0.75rem 0.85rem;
            margin-top: 0.6rem;
            font-size: 0.84rem;
            line-height: 1.48;
            color: #E5E7EB;
        }
        .ocm-reflect-header {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 0.72rem;
            font-weight: 700;
            color: #00E5A0;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            margin-bottom: 0.35rem;
        }

        /* Incident strip & metric tiles */
        .ocm-metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
            gap: 0.55rem;
            margin: 0.65rem 0 0.75rem 0;
        }
        .ocm-metric-tile {
            background: #0A0A0A;
            border: 1px solid #1F1F1F;
            border-radius: 8px;
            padding: 0.55rem 0.75rem;
        }
        .ocm-metric-key {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 0.68rem;
            color: #8B949E;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .ocm-metric-val {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 0.98rem;
            font-weight: 700;
            color: #F5F5F5;
            margin-top: 0.15rem;
        }

        /* Memory bank items */
        .ocm-mem-item {
            background: #0A0A0A;
            border: 1px solid #1F1F1F;
            border-radius: 8px;
            padding: 0.6rem 0.75rem;
            margin-bottom: 0.5rem;
            font-size: 0.81rem;
            line-height: 1.4;
            color: #E5E7EB;
        }
        .ocm-mem-antipattern {
            border-color: #FF4B4B;
            background: rgba(255, 75, 75, 0.08);
        }
        .ocm-mem-verified {
            border-color: #00E5A0;
            background: rgba(0, 229, 160, 0.06);
        }

        /* Root cause body */
        .ocm-body-text {
            font-size: 0.92rem;
            line-height: 1.55;
            color: #E5E7EB;
            margin: 0.25rem 0 0.6rem 0;
        }

        /* Monospace code blocks */
        pre, code {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
        }
        [data-testid="stCodeBlock"] pre {
            background-color: #050505 !important;
            border: 1px solid #1F1F1F !important;
            border-radius: 8px !important;
        }

        /* Learning gate red & green button overrides */
        div[data-testid="stElementContainer"]:has(.ocm-btn-red-anchor) + div[data-testid="stElementContainer"] button,
        div.element-container:has(.ocm-btn-red-anchor) + div.element-container button {
            background-color: rgba(255, 75, 75, 0.16) !important;
            border: 1px solid #FF4B4B !important;
            color: #FF6B6B !important;
            font-weight: 700 !important;
        }
        div[data-testid="stElementContainer"]:has(.ocm-btn-red-anchor) + div[data-testid="stElementContainer"] button:hover,
        div.element-container:has(.ocm-btn-red-anchor) + div.element-container button:hover {
            background-color: rgba(255, 75, 75, 0.30) !important;
            border-color: #FF4B4B !important;
            color: #FFFFFF !important;
        }
        div[data-testid="stElementContainer"]:has(.ocm-btn-green-anchor) + div[data-testid="stElementContainer"] button,
        div.element-container:has(.ocm-btn-green-anchor) + div.element-container button {
            background-color: rgba(0, 229, 160, 0.14) !important;
            border: 1px solid #00E5A0 !important;
            color: #00E5A0 !important;
            font-weight: 700 !important;
        }
        div[data-testid="stElementContainer"]:has(.ocm-btn-green-anchor) + div[data-testid="stElementContainer"] button:hover,
        div.element-container:has(.ocm-btn-green-anchor) + div.element-container button:hover {
            background-color: rgba(0, 229, 160, 0.28) !important;
            border-color: #00E5A0 !important;
            color: #000000 !important;
        }

        /* Expander borders */
        [data-testid="stExpander"] {
            background-color: #0A0A0A !important;
            border: 1px solid #1F1F1F !important;
            border-radius: 8px !important;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )


def _is_key_configured(env_var: str) -> bool:
    """Return True if an API key is present and not a template placeholder."""
    val = (os.getenv(env_var) or "").strip()
    if not val:
        return False
    lowered = val.lower()
    return not (lowered.startswith("your_") and lowered.endswith("_here"))


def _get_missing_keys() -> List[str]:
    """Check required API keys without crashing the UI."""
    missing: List[str] = []
    if not _is_key_configured("HINDSIGHT_API_KEY"):
        missing.append("HINDSIGHT_API_KEY")
    if not _is_key_configured("GROQ_API_KEY"):
        missing.append("GROQ_API_KEY")
    return missing


def _init_session_state() -> None:
    """Initialize Streamlit session state defaults."""
    if "selected_incident_id" not in st.session_state:
        st.session_state["selected_incident_id"] = INCIDENTS[0]["id"]
    if "active_bank_id" not in st.session_state:
        st.session_state["active_bank_id"] = os.getenv("HINDSIGHT_BANK_ID", DEFAULT_BANK_ID)
    if "triage_results" not in st.session_state:
        st.session_state["triage_results"] = {}
    if "memory_cache" not in st.session_state:
        st.session_state["memory_cache"] = {}
    if "reflect_cache" not in st.session_state:
        st.session_state["reflect_cache"] = {}
    if "pending_toast" not in st.session_state:
        st.session_state["pending_toast"] = None


def _refresh_bank_memories(bank_id: str) -> Tuple[Optional[Dict[str, Any]], Optional[str]]:
    """Fetch memories for the active bank and update session cache."""
    try:
        data = list_all_memories(bank_id=bank_id)
        st.session_state["memory_cache"][bank_id] = data
        return data, None
    except Exception as exc:
        return None, str(exc)


def _extract_memory_text(item: Dict[str, Any]) -> str:
    """Return displayable text from a serialized memory entry."""
    return str(item.get("text") or item.get("content") or "").strip()


def _render_memory_card(text: str, mem_type: str = "") -> None:
    """Render a styled memory entry, flagging anti-patterns in high-contrast red."""
    is_anti_pattern = "[ANTI-PATTERN / DO NOT REPEAT]" in text.upper() or "ANTI-PATTERN" in text.upper()
    is_verified = "[VERIFIED FIX]" in text.upper()

    css_class = "ocm-mem-item"
    badge_html = ""
    if is_anti_pattern:
        css_class += " ocm-mem-antipattern"
        badge_html = '<span class="ocm-badge ocm-badge-red">ANTI-PATTERN</span> '
    elif is_verified:
        css_class += " ocm-mem-verified"
        badge_html = '<span class="ocm-badge ocm-badge-emerald">VERIFIED</span> '
    elif mem_type:
        badge_html = f'<span class="ocm-badge ocm-badge-muted">{html.escape(str(mem_type))}</span> '

    escaped_text = html.escape(text)
    st.markdown(
        f'<div class="{css_class}">{badge_html}<div style="margin-top:0.35rem;">{escaped_text}</div></div>',
        unsafe_allow_html=True,
    )


def _confidence_badge_html(confidence: str) -> str:
    """Return a styled confidence pill."""
    level = (confidence or "medium").lower()
    if level == "high":
        cls = "ocm-badge-emerald"
    elif level == "low":
        cls = "ocm-badge-red"
    else:
        cls = "ocm-badge-amber"
    return f'<span class="ocm-badge {cls}">CONFIDENCE: {html.escape(level.upper())}</span>'


def render_sidebar(missing_keys: List[str]) -> str:
    """Render Sidebar A: Hindsight Memory Engine controls, live metrics, reflect(), and viewer."""
    with st.sidebar:
        st.markdown(
            """
            <div style="font-family: ui-monospace, monospace; font-size: 0.78rem;
                        letter-spacing: 0.1em; color: #00E5A0; font-weight: 700;
                        margin-bottom: 0.2rem;">
                HINDSIGHT MEMORY ENGINE
            </div>
            <div style="font-size: 0.82rem; color: #8B949E; margin-bottom: 0.85rem;">
                Persistent SRE recall, anti-pattern blocking &amp; cross-incident reflection.
            </div>
            """,
            unsafe_allow_html=True,
        )

        if missing_keys:
            missing_str = ", ".join(f"`{k}`" for k in missing_keys)
            st.warning(
                f"**Setup Required:** Missing {missing_str}.\n\n"
                "1. Copy `.env.example` to `.env`\n"
                "2. Add your `HINDSIGHT_API_KEY` and `GROQ_API_KEY`\n"
                "3. Refresh this page."
            )

        active_bank_id = st.text_input(
            "Active HINDSIGHT_BANK_ID",
            value=st.session_state["active_bank_id"],
            help="Switch bank IDs in 1 second for a clean demo slate before judging.",
        ).strip()
        if not active_bank_id:
            active_bank_id = DEFAULT_BANK_ID

        if active_bank_id != st.session_state["active_bank_id"]:
            st.session_state["active_bank_id"] = active_bank_id
            os.environ["HINDSIGHT_BANK_ID"] = active_bank_id

        sync_clicked = st.button(
            "Initialize / Sync Bank",
            use_container_width=True,
            disabled="HINDSIGHT_API_KEY" in missing_keys,
        )

        memory_error: Optional[str] = None
        if "HINDSIGHT_API_KEY" not in missing_keys:
            if sync_clicked:
                with st.spinner("Syncing Hindsight bank..."):
                    try:
                        ensure_bank_exists(bank_id=active_bank_id)
                        _, memory_error = _refresh_bank_memories(active_bank_id)
                        if not memory_error:
                            st.toast(f"Synced Hindsight bank `{active_bank_id}`", icon="✅")
                    except Exception as exc:
                        memory_error = str(exc)
            elif active_bank_id not in st.session_state["memory_cache"]:
                _, memory_error = _refresh_bank_memories(active_bank_id)

        mem_payload = st.session_state["memory_cache"].get(active_bank_id, {"total": 0, "items": []})
        total_memories = int(mem_payload.get("total", 0))
        items: List[Dict[str, Any]] = mem_payload.get("items", [])

        st.metric(label="Total Memories Stored", value=total_memories)

        if memory_error:
            st.error(f"Hindsight sync error: {memory_error}")

        st.markdown("---")
        st.markdown(
            '<div class="ocm-section-label">1-Click Reflect Panel</div>',
            unsafe_allow_html=True,
        )
        if st.button(
            "Run Hindsight reflect()",
            use_container_width=True,
            disabled="HINDSIGHT_API_KEY" in missing_keys,
        ):
            with st.spinner("Synthesizing cross-incident operational rules..."):
                try:
                    reflection = reflect_on_service(REFLECT_QUERY, bank_id=active_bank_id)
                    st.session_state["reflect_cache"][active_bank_id] = reflection
                except Exception as exc:
                    st.error(f"Reflect failed: {exc}")

        reflection_result = st.session_state["reflect_cache"].get(active_bank_id)
        if reflection_result:
            insight_text = html.escape(str(reflection_result.get("insight") or "No synthesis returned yet."))
            st.markdown(
                f"""
                <div class="ocm-reflect-box">
                    <div class="ocm-reflect-header">Synthesized Operational Rule</div>
                    <div>{insight_text}</div>
                </div>
                """,
                unsafe_allow_html=True,
            )

        st.markdown("---")
        with st.expander(f"Full Memory Bank Viewer ({total_memories})", expanded=False):
            if not items:
                st.caption("No memories stored in this bank yet. Run Day 1 and log an outcome below.")
            else:
                for item in items:
                    text = _extract_memory_text(item)
                    mem_type = str(item.get("type") or "")
                    if text:
                        _render_memory_card(text=text, mem_type=mem_type)

    return active_bank_id


def render_top_bar(active_bank_id: str, missing_keys: List[str]) -> Tuple[Dict[str, Any], bool]:
    """Render Section B: Header, 3-stage incident selector, incident metadata, and Triage CTA."""
    st.markdown(
        f"""
        <div class="ocm-header">
            <div>
                <span class="ocm-title">Bodhi<span>Guard</span></span>
                <span class="ocm-subtitle">Autonomous Incident Response with Anti-Pattern Memory</span>
            </div>
            <div class="ocm-live-pill">BANK: {html.escape(active_bank_id)}</div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    selector_cols = st.columns(3)
    for col, inc in zip(selector_cols, INCIDENTS):
        inc_id = inc["id"]
        label = INCIDENT_BUTTON_LABELS.get(inc_id, inc["title"])
        is_selected = st.session_state["selected_incident_id"] == inc_id
        with col:
            if st.button(
                label,
                key=f"select_{inc_id}",
                use_container_width=True,
                type="primary" if is_selected else "secondary",
            ):
                st.session_state["selected_incident_id"] = inc_id
                st.rerun()

    selected_incident = next(
        (inc for inc in INCIDENTS if inc["id"] == st.session_state["selected_incident_id"]),
        INCIDENTS[0],
    )

    sev = html.escape(str(selected_incident.get("severity", "SEV-1")))
    sev_cls = "ocm-badge-red" if sev == "SEV-1" else "ocm-badge-amber"
    service = html.escape(str(selected_incident.get("service", "")))
    version = html.escape(str(selected_incident.get("version", "")))
    timestamp = html.escape(str(selected_incident.get("timestamp", "")))
    env = html.escape(str(selected_incident.get("environment", "prod")))
    error_sig = html.escape(str(selected_incident.get("error_signature", "")))

    metrics_html_parts = []
    for k, v in (selected_incident.get("metrics") or {}).items():
        metrics_html_parts.append(
            f'<div class="ocm-metric-tile">'
            f'<div class="ocm-metric-key">{html.escape(str(k))}</div>'
            f'<div class="ocm-metric-val">{html.escape(str(v))}</div>'
            f"</div>"
        )
    metrics_grid_html = f'<div class="ocm-metrics-grid">{"".join(metrics_html_parts)}</div>'

    st.markdown(
        f"""
        <div class="ocm-card">
            <div class="ocm-badge-row" style="margin-bottom:0.45rem;">
                <span class="ocm-badge {sev_cls}">{sev}</span>
                <span class="ocm-badge ocm-badge-emerald">{service} {version}</span>
                <span class="ocm-badge ocm-badge-muted">{env}</span>
                <span class="ocm-badge ocm-badge-muted">{timestamp}</span>
            </div>
            <div style="font-family: ui-monospace, monospace; font-size: 0.85rem; color: #FCA5A5;">
                {error_sig}
            </div>
            {metrics_grid_html}
        </div>
        """,
        unsafe_allow_html=True,
    )

    with st.expander("Raw Stack Trace & Production Log", expanded=False):
        st.code(selected_incident["raw_log"], language="log")

    run_clicked = st.button(
        "⚡ Run Side-by-Side Triage (Amnesia vs. Hindsight)",
        type="primary",
        use_container_width=True,
        disabled=bool(missing_keys),
    )
    return selected_incident, run_clicked


def execute_dual_triage(
    incident: Dict[str, Any],
    bank_id: str,
) -> Dict[str, Any]:
    """Run Stateless Groq and Hindsight-Powered Groq concurrently and return both outputs."""
    stateless_out: Optional[Dict[str, Any]] = None
    hindsight_out: Optional[Dict[str, Any]] = None
    stateless_err: Optional[str] = None
    hindsight_err: Optional[str] = None

    with ThreadPoolExecutor(max_workers=2) as executor:
        fut_stateless = executor.submit(run_stateless_triage, incident)
        fut_hindsight = executor.submit(run_hindsight_triage, incident, bank_id)

        try:
            stateless_out = fut_stateless.result()
        except Exception as exc:
            stateless_err = str(exc)

        try:
            hindsight_out = fut_hindsight.result()
        except Exception as exc:
            hindsight_err = str(exc)

    return {
        "stateless": stateless_out,
        "hindsight": hindsight_out,
        "stateless_error": stateless_err,
        "hindsight_error": hindsight_err,
    }


def render_learning_gate(incident: Dict[str, Any], active_bank_id: str, missing_keys: List[str]) -> None:
    """Render Section D: Human-in-the-Loop Learning Gate below the right column."""
    known_trap = incident.get("known_trap", {})
    verified_fix = incident.get("verified_fix", {})
    trap_action = known_trap.get("action", "")
    trap_reason = known_trap.get("why_it_fails", "")
    fix_action = verified_fix.get("action", "")
    fix_explanation = verified_fix.get("explanation", "")

    st.markdown(
        """
        <div class="ocm-card" style="margin-top:0.85rem;">
            <div class="ocm-card-title" style="margin-bottom:0.25rem;">
                <span>Human-in-the-Loop Learning Gate</span>
                <span class="ocm-badge ocm-badge-emerald">1-CLICK RETAIN</span>
            </div>
            <div style="font-size:0.82rem; color:#9CA3AF;">
                Record what actually happened in production so Hindsight blocks repeat failures and reinforces verified runbooks.
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    custom_notes = st.text_input(
        "Optional Engineer Notes (appended to incident memory)",
        key=f"custom_notes_{incident['id']}",
        placeholder="e.g., Restarting billing-worker triggered a thundering herd on pgbouncer-prod-01",
    )

    btn_col_1, btn_col_2 = st.columns(2)
    with btn_col_1:
        st.caption(f"Trap: `{trap_action}`")
        st.markdown('<span class="ocm-btn-red-anchor"></span>', unsafe_allow_html=True)
        log_failed = st.button(
            "❌ Log Failed Fix (Retain Anti-Pattern)",
            key=f"retain_failed_{incident['id']}",
            use_container_width=True,
            disabled="HINDSIGHT_API_KEY" in missing_keys,
        )

    with btn_col_2:
        st.caption(f"Runbook: `{fix_action}`")
        st.markdown('<span class="ocm-btn-green-anchor"></span>', unsafe_allow_html=True)
        log_verified = st.button(
            "✅ Confirm Verified Fix (Retain Runbook)",
            key=f"retain_verified_{incident['id']}",
            use_container_width=True,
            disabled="HINDSIGHT_API_KEY" in missing_keys,
        )

    if log_failed:
        notes = f"{trap_reason} | Engineer note: {custom_notes}".strip(" |") if custom_notes else trap_reason
        with st.spinner("Retaining anti-pattern to Hindsight..."):
            try:
                retain_incident_outcome(
                    service=incident["service"],
                    error_sig=incident["error_signature"],
                    action_taken=trap_action,
                    outcome="FAILED",
                    notes=notes,
                    bank_id=active_bank_id,
                )
                _refresh_bank_memories(active_bank_id)
                st.session_state["pending_toast"] = (
                    "Saved [ANTI-PATTERN / DO NOT REPEAT] to Hindsight memory.",
                    "🚨",
                )
                st.rerun()
            except Exception as exc:
                st.error(f"Failed to retain anti-pattern: {exc}")

    if log_verified:
        notes = (
            f"{fix_explanation} | Engineer note: {custom_notes}".strip(" |")
            if custom_notes
            else fix_explanation
        )
        with st.spinner("Retaining verified runbook to Hindsight..."):
            try:
                retain_incident_outcome(
                    service=incident["service"],
                    error_sig=incident["error_signature"],
                    action_taken=fix_action,
                    outcome="VERIFIED",
                    notes=notes,
                    bank_id=active_bank_id,
                )
                _refresh_bank_memories(active_bank_id)
                st.session_state["pending_toast"] = (
                    "Saved verified runbook to Hindsight memory.",
                    "✅",
                )
                st.rerun()
            except Exception as exc:
                st.error(f"Failed to retain runbook: {exc}")


def render_split_comparison(
    incident: Dict[str, Any],
    active_bank_id: str,
    missing_keys: List[str],
    run_clicked: bool,
) -> None:
    """Render Section C (2-column split comparison) and Section D (Learning Gate)."""
    result_key = (active_bank_id, incident["id"])
    if run_clicked:
        with st.spinner("Running Amnesia Mode (Groq) vs. Memory Mode (Groq + Hindsight)..."):
            st.session_state["triage_results"][result_key] = execute_dual_triage(
                incident=incident,
                bank_id=active_bank_id,
            )

    results = st.session_state["triage_results"].get(result_key)

    left_col, right_col = st.columns(2, gap="medium")

    # LEFT COLUMN: Standard Groq (Amnesia Mode)
    with left_col:
        if not results:
            st.markdown(
                """
                <div class="ocm-card">
                    <div class="ocm-card-title">
                        <span>Standard Groq (Amnesia Mode)</span>
                        <span class="ocm-badge ocm-badge-muted">STATELESS LLM</span>
                    </div>
                    <div style="color:#8B949E; font-size:0.88rem;">
                        Click <b>Run Side-by-Side Triage</b> above to diagnose this alert with zero memory.
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )
        elif results.get("stateless_error"):
            st.markdown(
                """
                <div class="ocm-card">
                    <div class="ocm-card-title">
                        <span>Standard Groq (Amnesia Mode)</span>
                        <span class="ocm-badge ocm-badge-red">ERROR</span>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )
            st.error(f"Stateless triage failed: {results['stateless_error']}")
        else:
            res = results["stateless"]
            latency_ms = res.get("latency_ms", 0)
            conf_html = _confidence_badge_html(res.get("confidence", "medium"))
            root_cause = html.escape(str(res.get("root_cause", "")))

            st.markdown(
                f"""
                <div class="ocm-card">
                    <div class="ocm-card-title">
                        <span>Standard Groq (Amnesia Mode)</span>
                        <span class="ocm-badge ocm-badge-muted">STATELESS LLM</span>
                    </div>
                    <div class="ocm-badge-row">
                        <span class="ocm-badge ocm-badge-muted">0 Memories Used</span>
                        <span class="ocm-badge ocm-badge-muted">{latency_ms:.0f} ms</span>
                        {conf_html}
                    </div>
                    <div class="ocm-section-label">Root Cause Analysis</div>
                    <div class="ocm-body-text">{root_cause}</div>
                    <div class="ocm-section-label">Recommended Command</div>
                </div>
                """,
                unsafe_allow_html=True,
            )
            st.code(res.get("recommended_command", ""), language="bash")

    # RIGHT COLUMN: BodhiGuard (Hindsight Mode) + Learning Gate
    with right_col:
        if not results:
            st.markdown(
                """
                <div class="ocm-card ocm-card-hindsight">
                    <div class="ocm-card-title">
                        <span>BodhiGuard (Hindsight Mode)</span>
                        <span class="ocm-badge ocm-badge-emerald">MEMORY-AUGMENTED</span>
                    </div>
                    <div style="color:#8B949E; font-size:0.88rem;">
                        Recalls historical incidents, blocks failed anti-patterns, and surfaces verified runbooks.
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )
        elif results.get("hindsight_error"):
            st.markdown(
                """
                <div class="ocm-card ocm-card-hindsight">
                    <div class="ocm-card-title">
                        <span>BodhiGuard (Hindsight Mode)</span>
                        <span class="ocm-badge ocm-badge-red">ERROR</span>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )
            st.error(f"Hindsight triage failed: {results['hindsight_error']}")
        else:
            res = results["hindsight"]
            memories_used = int(res.get("memories_used_count", 0))
            latency_ms = res.get("latency_ms", 0)
            conf_html = _confidence_badge_html(res.get("confidence", "medium"))
            warnings = res.get("anti_pattern_warnings") or []
            root_cause = html.escape(str(res.get("root_cause", "")))
            recalled_memories = res.get("recalled_memories") or []

            mem_badge_cls = "ocm-badge-emerald" if memories_used > 0 else "ocm-badge-muted"
            mem_label = f"{memories_used} {'Memory' if memories_used == 1 else 'Memories'} Recalled"

            anti_pattern_html = ""
            if warnings:
                warning_items = "".join(f"<li>{html.escape(str(w))}</li>" for w in warnings)
                anti_pattern_html = (
                    '<div class="ocm-antipattern-banner">'
                    '<div class="ocm-antipattern-title">⛔ ANTI-PATTERN BLOCKED — DO NOT RUN</div>'
                    f'<ul class="ocm-antipattern-list">{warning_items}</ul>'
                    "</div>"
                )

            st.markdown(
                f"""
                <div class="ocm-card ocm-card-hindsight">
                    <div class="ocm-card-title">
                        <span>BodhiGuard (Hindsight Mode)</span>
                        <span class="ocm-badge ocm-badge-emerald">MEMORY-AUGMENTED</span>
                    </div>
                    <div class="ocm-badge-row">
                        <span class="ocm-badge {mem_badge_cls}">{mem_label}</span>
                        <span class="ocm-badge ocm-badge-muted">{latency_ms:.0f} ms</span>
                        {conf_html}
                    </div>
                    {anti_pattern_html}
                    <div class="ocm-section-label">Root Cause Analysis</div>
                    <div class="ocm-body-text">{root_cause}</div>
                    <div class="ocm-section-label">Verified Recommended Command</div>
                </div>
                """,
                unsafe_allow_html=True,
            )
            st.code(res.get("recommended_command", ""), language="bash")

            with st.expander(f"Inspect Recalled Memories ({memories_used})", expanded=False):
                if not recalled_memories:
                    st.caption("No prior memories matched this alert yet (cold start).")
                else:
                    for mem in recalled_memories:
                        _render_memory_card(
                            text=str(mem.get("text", "")),
                            mem_type=str(mem.get("type", "")),
                        )

        # D. Human-in-the-Loop Learning Gate (below the right column)
        render_learning_gate(
            incident=incident,
            active_bank_id=active_bank_id,
            missing_keys=missing_keys,
        )


def main() -> None:
    """Entrypoint for the BodhiGuard Streamlit dashboard."""
    inject_custom_css()
    _init_session_state()

    if st.session_state["pending_toast"]:
        msg, icon = st.session_state["pending_toast"]
        st.toast(msg, icon=icon)
        st.session_state["pending_toast"] = None

    missing_keys = _get_missing_keys()
    active_bank_id = render_sidebar(missing_keys)
    selected_incident, run_clicked = render_top_bar(active_bank_id, missing_keys)
    render_split_comparison(
        incident=selected_incident,
        active_bank_id=active_bank_id,
        missing_keys=missing_keys,
        run_clicked=run_clicked,
    )


if __name__ == "__main__":
    main()
