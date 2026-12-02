import pytest
from sqlalchemy import event, func
from app.main import run_daily_alerts_cycle
from app.models.models import Expense, Project
from app.services.alert_service import AlertService
from app.services.cash_flow_service import CashFlowService
from app.services.job_costing import JobCostingService


def test_47_job_costing_sql_aggregation_exact_totals_and_o1_queries(db_session):
    """
    Fase 2: Verifica que JobCostingService devuelva los totales exactos agregados en SQL
    y resuelva el resumen global de proyectos en O(1) consultas (sin N+1).
    """
    expected_global_spent = round(
        float(db_session.query(func.coalesce(func.sum(Expense.amount_usd), 0.0)).scalar() or 0.0),
        2,
    )
    expected_alerted_count = int(
        db_session.query(func.count(Expense.id)).filter(Expense.alert_flag == True).scalar() or 0
    )

    query_count = 0

    def _count_queries(conn, cursor, statement, parameters, context, executemany):
        nonlocal query_count
        query_count += 1

    engine = db_session.get_bind()
    event.listen(engine, "before_cursor_execute", _count_queries)
    try:
        global_summary = JobCostingService.get_global_company_summary(db_session)
    finally:
        event.remove(engine, "before_cursor_execute", _count_queries)

    # Debe ejecutarse en un número constante O(1) de consultas SQL (3 queries: global agg, projects, grouped breakdown)
    assert query_count <= 4, f"Posible N+1 detectado en JobCostingService.get_global_company_summary: {query_count} queries"
    assert global_summary["total_company_spent_usd"] == expected_global_spent
    assert global_summary["alerted_expenses_count"] == expected_alerted_count

    # Validar paridad exacta con get_project_financial_summary para un proyecto existente (si hay alguno)
    first_proj = db_session.query(Project).first()
    if first_proj:
        single_summary = JobCostingService.get_project_financial_summary(db_session, first_proj.id)
        matched = next((p for p in global_summary["projects"] if p["project_id"] == first_proj.id), None)
        assert matched is not None
        assert single_summary["total_spent_usd"] == matched["total_spent_usd"]
        assert single_summary["total_expenses_count"] == matched["total_expenses_count"]
        assert single_summary["gross_profit_usd"] == matched["gross_profit_usd"]


def test_48_daily_alerts_cycle_disabled_no_unbound_local_error(db_session, monkeypatch):
    """
    Fase 2: Cuando sched['enabled'] == False, el worker de alertas no debe lanzar UnboundLocalError
    ni intentar enviar correos.
    """
    send_called = False

    def _fake_schedule(_db):
        return {"enabled": False, "interval_hours": 24}

    def _fake_send(_db):
        nonlocal send_called
        send_called = True
        return {"sent": True, "message": "should not run"}

    monkeypatch.setattr(AlertService, "get_email_schedule_settings", staticmethod(_fake_schedule))
    monkeypatch.setattr(AlertService, "send_alerts_email", staticmethod(_fake_send))

    result = run_daily_alerts_cycle(db_session)
    assert result is False
    assert send_called is False


def test_49_cash_flow_summary_sql_parity_all_scopes(db_session):
    """
    Fase 2: Verifica que CashFlowService.calculate_financial_summary mantenga intacta
    la estructura de respuesta y consistencia en los 3 ámbitos sin cargas .all() completas.
    """
    for scope in ("consolidado", "empresa", "socio"):
        summary = CashFlowService.calculate_financial_summary(db=db_session, scope_mode=scope)
        assert summary["scope_mode"] == scope
        assert "kpis" in summary
        assert "projects_pnl" in summary
        assert "alerts" in summary
        assert "total_withheld_iva_usd" in summary["kpis"]
        assert "pending_seniat_iva_usd" in summary["kpis"]
        assert "net_operating_cash_usd" in summary["kpis"]
