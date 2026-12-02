from sqlalchemy.orm import Session
from sqlalchemy import func, case
from app.models.models import Project, Expense as ExpenseEntry, ExpenseCategory
from typing import Dict, Any, List


class JobCostingService:
    @staticmethod
    def _build_project_summary_payload(
        project: Project,
        breakdown_rows: List[Dict[str, Any]],
        total_spent_usd: float,
        total_expenses_count: int,
    ) -> Dict[str, Any]:
        contract_amount = float(project.contract_amount_usd or 0.0)
        budget_limit = float(project.budget_limit_usd or 0.0)
        gross_profit_usd = contract_amount - total_spent_usd
        gross_margin_percent = (gross_profit_usd / contract_amount * 100.0) if contract_amount > 0 else 0.0
        budget_consumed_percent = (total_spent_usd / budget_limit * 100.0) if budget_limit > 0 else 0.0

        alert_status = "APTO"
        if budget_limit > 0:
            if total_spent_usd > budget_limit:
                alert_status = "CRÍTICO_EXCEDIDO"
            elif budget_consumed_percent >= 80.0:
                alert_status = "PRECAUCIÓN"

        return {
            "project_id": project.id,
            "project_code": project.code,
            "project_name": project.name,
            "client_name": project.client_name,
            "partner_involved": getattr(project, "partner_involved", False),
            "status": project.status,
            "contract_amount_usd": round(contract_amount, 2),
            "budget_limit_usd": round(budget_limit, 2),
            "total_spent_usd": round(total_spent_usd, 2),
            "budget_remaining_usd": round(budget_limit - total_spent_usd, 2),
            "budget_consumed_percent": round(budget_consumed_percent, 2),
            "gross_profit_usd": round(gross_profit_usd, 2),
            "gross_margin_percent": round(gross_margin_percent, 2),
            "alert_status": alert_status,
            "breakdown_by_category": breakdown_rows,
            "total_expenses_count": total_expenses_count,
        }

    @staticmethod
    def get_project_financial_summary(db: Session, project_id: int) -> Dict[str, Any]:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            return {}

        # Agregación directa en SQL por categoría (sin cargar todos los gastos ni N+1 en category)
        cat_rows = (
            db.query(
                func.coalesce(ExpenseCategory.name, "Sin Categoría").label("cat_name"),
                func.coalesce(ExpenseCategory.code, "0.0").label("cat_code"),
                func.coalesce(ExpenseCategory.group_type, "otros").label("cat_group"),
                func.coalesce(func.sum(ExpenseEntry.amount_usd), 0.0).label("total_usd"),
                func.count(ExpenseEntry.id).label("cnt"),
            )
            .outerjoin(ExpenseCategory, ExpenseEntry.category_id == ExpenseCategory.id)
            .filter(ExpenseEntry.project_id == project_id)
            .group_by(ExpenseCategory.name, ExpenseCategory.code, ExpenseCategory.group_type)
            .all()
        )

        breakdown_by_category: List[Dict[str, Any]] = []
        total_spent_usd = 0.0
        total_expenses_count = 0
        for row in cat_rows:
            row_total = float(row.total_usd or 0.0)
            row_cnt = int(row.cnt or 0)
            total_spent_usd += row_total
            total_expenses_count += row_cnt
            breakdown_by_category.append({
                "code": row.cat_code,
                "group": row.cat_group,
                "total_usd": round(row_total, 2),
                "count": row_cnt,
            })

        return JobCostingService._build_project_summary_payload(
            project=project,
            breakdown_rows=breakdown_by_category,
            total_spent_usd=total_spent_usd,
            total_expenses_count=total_expenses_count,
        )

    @staticmethod
    def get_global_company_summary(db: Session) -> Dict[str, Any]:
        """
        Resumen financiero general para Dalor y reporte de auditoría consolidado.
        Resuelve totales globales y por proyecto en O(1) consultas SQL agrupadas.
        """
        # 1. Totales globales y alertas en 1 sola consulta SQL (sin .all() en memoria)
        global_agg = db.query(
            func.coalesce(func.sum(ExpenseEntry.amount_usd), 0.0),
            func.coalesce(func.sum(case((ExpenseEntry.alert_flag == True, 1), else_=0)), 0),
            func.coalesce(func.sum(case((ExpenseEntry.alert_flag == True, ExpenseEntry.amount_usd), else_=0.0)), 0.0),
        ).first()

        total_global_spent_usd = float(global_agg[0] or 0.0) if global_agg else 0.0
        alerted_expenses_count = int(global_agg[1] or 0) if global_agg else 0
        alerted_expenses_total_usd = float(global_agg[2] or 0.0) if global_agg else 0.0

        # 2. Proyectos + agregación agrupada por (project_id, categoría) en 1 sola consulta SQL
        projects = db.query(Project).all()
        grouped_rows = (
            db.query(
                ExpenseEntry.project_id.label("project_id"),
                func.coalesce(ExpenseCategory.name, "Sin Categoría").label("cat_name"),
                func.coalesce(ExpenseCategory.code, "0.0").label("cat_code"),
                func.coalesce(ExpenseCategory.group_type, "otros").label("cat_group"),
                func.coalesce(func.sum(ExpenseEntry.amount_usd), 0.0).label("total_usd"),
                func.count(ExpenseEntry.id).label("cnt"),
            )
            .outerjoin(ExpenseCategory, ExpenseEntry.category_id == ExpenseCategory.id)
            .filter(ExpenseEntry.project_id.isnot(None))
            .group_by(
                ExpenseEntry.project_id,
                ExpenseCategory.name,
                ExpenseCategory.code,
                ExpenseCategory.group_type,
            )
            .all()
        )

        by_project: Dict[int, Dict[str, Any]] = {}
        for row in grouped_rows:
            pid = row.project_id
            if pid not in by_project:
                by_project[pid] = {"total_spent": 0.0, "count": 0, "breakdown": []}
            row_total = float(row.total_usd or 0.0)
            row_cnt = int(row.cnt or 0)
            by_project[pid]["total_spent"] += row_total
            by_project[pid]["count"] += row_cnt
            by_project[pid]["breakdown"].append({
                "code": row.cat_code,
                "group": row.cat_group,
                "total_usd": round(row_total, 2),
                "count": row_cnt,
            })

        project_summaries = []
        for p in projects:
            pdata = by_project.get(p.id, {"total_spent": 0.0, "count": 0, "breakdown": []})
            project_summaries.append(
                JobCostingService._build_project_summary_payload(
                    project=p,
                    breakdown_rows=pdata["breakdown"],
                    total_spent_usd=pdata["total_spent"],
                    total_expenses_count=pdata["count"],
                )
            )

        return {
            "total_company_spent_usd": round(total_global_spent_usd, 2),
            "active_projects_count": sum(1 for p in projects if p.status == "en_ejecucion"),
            "alerted_expenses_count": alerted_expenses_count,
            "alerted_expenses_total_usd": round(alerted_expenses_total_usd, 2),
            "projects": project_summaries,
        }
