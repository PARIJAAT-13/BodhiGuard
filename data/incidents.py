"""Synthetic production outage dataset for BodhiGuard.

Tells a progressive 3-stage SRE story across Day 1, Day 4, and Day 9
demonstrating how anti-pattern memory prevents repeat downtime.
"""

from typing import Any, Dict, List, Optional

INCIDENTS: List[Dict[str, Any]] = [
    {
        "id": "INC-101",
        "title": "INC-101 (Cold Start — Day 1)",
        "day": 1,
        "severity": "SEV-1",
        "service": "billing-worker",
        "version": "v2.4",
        "environment": "prod-us-east-1",
        "timestamp": "2026-12-01T14:22:09Z",
        "error_signature": "psycopg2.OperationalError: FATAL: remaining connection slots are reserved for non-replication superuser connections",
        "summary": (
            "billing-worker v2.4 exhausted PostgreSQL connection slots behind PgBouncer "
            "during morning subscription renewals."
        ),
        "metrics": {
            "db_conn_active": "98/100",
            "pgbouncer_waiting_clients": 142,
            "billing_worker_pods": 24,
            "error_rate_pct": 63.4,
            "p99_latency_ms": 18420,
        },
        "raw_log": (
            "2026-12-01T14:22:07.114Z INFO  [billing-worker v2.4] pod=billing-worker-7d9f8b-xk2lp Processing renewal batch=2026-12-01-14\n"
            "2026-12-01T14:22:08.402Z WARN  [billing-worker v2.4] SQLAlchemy QueuePool utilization at 97% (pool_size=25, max_overflow=15)\n"
            "2026-12-01T14:22:09.018Z ERROR [billing-worker v2.4] Failed to process invoice batch_id=inv_b88412\n"
            "Traceback (most recent call last):\n"
            "  File \"/app/billing_worker/tasks/renewals.py\", line 142, in charge_subscription\n"
            "    with db.engine.begin() as conn:\n"
            "  File \"/usr/local/lib/python3.11/site-packages/sqlalchemy/engine/base.py\", line 3190, in begin\n"
            "    return self._connection_ctx()\n"
            "  File \"/usr/local/lib/python3.11/site-packages/sqlalchemy/pool/impl.py\", line 168, in _do_get\n"
            "    return self._create_connection()\n"
            "  File \"/usr/local/lib/python3.11/site-packages/psycopg2/__init__.py\", line 122, in connect\n"
            "    conn = _connect(dsn, connection_factory=connection_factory, **kwasync)\n"
            "sqlalchemy.exc.OperationalError: (psycopg2.OperationalError) FATAL:  remaining connection slots are reserved for non-replication superuser connections\n"
            "CONTEXT: host=pgbouncer-prod-01.internal port=6432 dbname=billing_prod user=svc_billing\n"
            "METRICS: db_conn_active=98/100 pgbouncer_waiting_clients=142 worker_pods=24 error_rate=63.4%"
        ),
        "known_trap": {
            "action": "kubectl rollout restart deployment/billing-worker -n prod",
            "why_it_fails": (
                "Restarting billing-worker pods alone drops in-flight transactions without draining "
                "PgBouncer server connections and triggers a thundering herd of simultaneous reconnects, "
                "making db_conn_active spike to 100/100."
            ),
        },
        "verified_fix": {
            "action": (
                "sudo systemctl reload pgbouncer && "
                "kubectl set env deployment/billing-worker DB_POOL_SIZE=15 DB_MAX_OVERFLOW=5 -n prod"
            ),
            "explanation": (
                "Drain and reload PgBouncer to reap stale server connections, then cap each "
                "billing-worker pod's pool size to 15 so total connections stay safely under the 100-slot ceiling."
            ),
        },
    },
    {
        "id": "INC-102",
        "title": "INC-102 (Related Outage — Day 4)",
        "day": 4,
        "severity": "SEV-2",
        "service": "invoice-generator",
        "version": "v1.9",
        "environment": "prod-us-east-1",
        "timestamp": "2026-12-04T09:11:44Z",
        "error_signature": "sqlalchemy.exc.TimeoutError: QueuePool limit of size 20 overflow 10 reached, connection timed out, timeout 30.00",
        "summary": (
            "invoice-generator stalled waiting on saturated PgBouncer pool connections shared "
            "with billing workloads on pgbouncer-prod-01."
        ),
        "metrics": {
            "db_conn_active": "96/100",
            "pgbouncer_waiting_clients": 89,
            "invoice_generator_pods": 12,
            "error_rate_pct": 41.8,
            "p99_latency_ms": 30150,
        },
        "raw_log": (
            "2026-12-04T09:11:13.882Z INFO  [invoice-generator v1.9] pod=invoice-gen-66c4d9-9p4mw Generating PDF ledger for org_id=org_7731\n"
            "2026-12-04T09:11:43.910Z ERROR [invoice-generator v1.9] Pool checkout timeout against pgbouncer-prod-01.internal:6432\n"
            "Traceback (most recent call last):\n"
            "  File \"/app/invoice_gen/render/ledger_query.py\", line 89, in fetch_line_items\n"
            "    result = session.execute(stmt).fetchall()\n"
            "  File \"/usr/local/lib/python3.11/site-packages/sqlalchemy/pool/impl.py\", line 179, in _do_get\n"
            "    raise exc.TimeoutError(\n"
            "sqlalchemy.exc.TimeoutError: QueuePool limit of size 20 overflow 10 reached, connection timed out, timeout 30.00\n"
            "CONTEXT: host=pgbouncer-prod-01.internal port=6432 dbname=billing_prod user=svc_invoicing\n"
            "METRICS: db_conn_active=96/100 pgbouncer_waiting_clients=89 invoice_pods=12 error_rate=41.8%"
        ),
        "known_trap": {
            "action": "kubectl scale deployment/invoice-generator --replicas=24 -n prod",
            "why_it_fails": (
                "Scaling up invoice-generator replicas multiplies client-side QueuePools against the "
                "already saturated pgbouncer-prod-01 cluster, worsening connection starvation."
            ),
        },
        "verified_fix": {
            "action": (
                "sudo systemctl reload pgbouncer && "
                "kubectl set env deployment/invoice-generator DB_POOL_SIZE=10 DB_MAX_OVERFLOW=5 -n prod"
            ),
            "explanation": (
                "Reload PgBouncer to clear hung upstream pool slots and reduce invoice-generator "
                "per-pod QueuePool ceiling so shared billing_prod connections stay balanced."
            ),
        },
    },
    {
        "id": "INC-103",
        "title": "INC-103 (Repeat Spike — Day 9)",
        "day": 9,
        "severity": "SEV-1",
        "service": "billing-worker",
        "version": "v2.6",
        "environment": "prod-us-east-1",
        "timestamp": "2026-12-09T16:05:31Z",
        "error_signature": "psycopg2.OperationalError: server closed the connection unexpectedly",
        "summary": (
            "billing-worker v2.6 hit connection drops under Black-Friday-style traffic spike "
            "after pool settings drifted back during a Helm release."
        ),
        "metrics": {
            "db_conn_active": "99/100",
            "pgbouncer_waiting_clients": 215,
            "billing_worker_pods": 28,
            "error_rate_pct": 78.2,
            "p99_latency_ms": 24900,
        },
        "raw_log": (
            "2026-12-09T16:05:29.501Z WARN  [billing-worker v2.6] pod=billing-worker-84f9c2-m1q8z Spike detected: 4,820 req/min\n"
            "2026-12-09T16:05:30.992Z WARN  [billing-worker v2.6] Helm config drift: DB_POOL_SIZE=25 active on v2.6 pods\n"
            "2026-12-09T16:05:31.214Z ERROR [billing-worker v2.6] Database connection dropped mid-transaction\n"
            "Traceback (most recent call last):\n"
            "  File \"/app/billing_worker/tasks/renewals.py\", line 151, in charge_subscription\n"
            "    conn.execute(text(\"UPDATE subscriptions SET status='charged' WHERE id=:id\"), {\"id\": sub_id})\n"
            "  File \"/usr/local/lib/python3.11/site-packages/sqlalchemy/engine/base.py\", line 1418, in execute\n"
            "    return self._exec_single_context(context)\n"
            "sqlalchemy.exc.OperationalError: (psycopg2.OperationalError) server closed the connection unexpectedly\n"
            "\tThis probably means the server terminated abnormally\n"
            "\tbefore or while processing the request.\n"
            "CONTEXT: host=pgbouncer-prod-01.internal port=6432 dbname=billing_prod user=svc_billing\n"
            "METRICS: db_conn_active=99/100 pgbouncer_waiting_clients=215 worker_pods=28 error_rate=78.2%"
        ),
        "known_trap": {
            "action": "kubectl rollout restart deployment/billing-worker -n prod",
            "why_it_fails": (
                "Repeated trap from INC-101: restarting billing-worker pods causes a thundering herd "
                "against pgbouncer-prod-01 and drops active payment charges."
            ),
        },
        "verified_fix": {
            "action": (
                "sudo systemctl reload pgbouncer && "
                "kubectl set env deployment/billing-worker DB_POOL_SIZE=15 DB_MAX_OVERFLOW=5 -n prod"
            ),
            "explanation": (
                "Drain and reload PgBouncer immediately, then re-apply the capped pool size of 15 "
                "to eliminate connection exhaustion without restarting healthy pods en masse."
            ),
        },
    },
]


def get_incident_by_id(incident_id: str) -> Optional[Dict[str, Any]]:
    """Return an incident dictionary matching the given ID, or None if not found."""
    for incident in INCIDENTS:
        if incident["id"] == incident_id:
            return incident
    return None
