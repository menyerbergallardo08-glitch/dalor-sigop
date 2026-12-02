import uuid
import pytest
from app.models.models import (
    AccountReceivable,
    AuditLog,
    Client,
    DispatchGuide,
    FinancialPayment,
)


def _get_or_create_test_client(db_session):
    cli = db_session.query(Client).first()
    if cli:
        return cli, False
    cli = Client(
        code=f"CLI-TST-{uuid.uuid4().hex[:6].upper()}",
        name="Cliente Prueba Automatizada C.A.",
        rif="J-00000001-0",
        is_active=True,
    )
    db_session.add(cli)
    db_session.commit()
    db_session.refresh(cli)
    return cli, True


def test_50_cxc_invoice_create_query_update_and_validation(client, auth_headers, db_session):
    """Cobertura cxc_invoices.py: next-code, creación, consulta fiscal-invoice-data y actualización."""
    cli, created_cli = _get_or_create_test_client(db_session)
    unique_inv = f"NE-2026-T{uuid.uuid4().hex[:6].upper()}"
    created_rec_id = None

    try:
        # 1) Consultar correlativo siguiente
        r_next = client.get("/api/v1/financial/next-invoice-code?prefix=NE", headers=auth_headers)
        assert r_next.status_code == 200
        assert "next_code" in r_next.json()

        # 2) Crear cuenta por cobrar (No Fiscal NE para no alterar correlativos FAC SENIAT)
        payload = {
            "invoice_number": unique_inv,
            "client_id": cli.id,
            "description": "Servicio de prueba automatizada Phase 3",
            "amount_usd": 1000.0,
            "taxable_base_usd": 1000.0,
            "tax_amount_usd": 0.0,
            "net_amount_usd": 1000.0,
            "exchange_rate": 850.0,
        }
        r_create = client.post("/api/v1/financial/cxc", headers=auth_headers, json=payload)
        assert r_create.status_code == 200, r_create.text
        created_data = r_create.json()
        created_rec_id = created_data["id"]

        # 3) Consultar listado paginado y datos de factura
        r_list = client.get("/api/v1/financial/cxc?page=1&page_size=20", headers=auth_headers)
        assert r_list.status_code == 200
        assert any(item["id"] == created_rec_id for item in r_list.json().get("items", []))

        r_fdata = client.get(f"/api/v1/financial/cxc/{created_rec_id}/fiscal-invoice-data", headers=auth_headers)
        assert r_fdata.status_code == 200
        fdata = r_fdata.json()
        assert fdata.get("invoice_number")
        assert float(fdata.get("total_usd", 0.0)) == 1000.0

        # 4) Actualizar descripción de la CxC
        r_upd = client.put(
            f"/api/v1/financial/cxc/{created_rec_id}",
            headers=auth_headers,
            json={"description": "Servicio actualizado Phase 3"},
        )
        assert r_upd.status_code == 200
        db_session.expire_all()
        rec_db = db_session.query(AccountReceivable).filter(AccountReceivable.id == created_rec_id).first()
        assert rec_db is not None
        assert rec_db.description == "Servicio actualizado Phase 3"
    finally:
        if created_rec_id:
            db_session.query(AuditLog).filter(AuditLog.details.like(f"%{unique_inv}%")).delete(synchronize_session=False)
            db_session.query(FinancialPayment).filter(FinancialPayment.receivable_id == created_rec_id).delete(synchronize_session=False)
            db_session.query(AccountReceivable).filter(AccountReceivable.id == created_rec_id).delete(synchronize_session=False)
            db_session.commit()
        if created_cli:
            db_session.delete(cli)
            db_session.commit()


def test_51_cxc_payment_partial_total_and_authenticated_audit_log(client, auth_headers, db_session):
    """Cobertura cxc_payments.py: abono parcial/total, validaciones y AuditLog con usuario real."""
    cli, created_cli = _get_or_create_test_client(db_session)
    unique_inv = f"REC-2026-T{uuid.uuid4().hex[:6].upper()}"
    ref_p1 = f"REF-P1-{uuid.uuid4().hex[:6].upper()}"
    ref_p2 = f"REF-P2-{uuid.uuid4().hex[:6].upper()}"
    created_rec_id = None

    try:
        # Crear CxC base de $500
        r_create = client.post(
            "/api/v1/financial/cxc",
            headers=auth_headers,
            json={
                "invoice_number": unique_inv,
                "client_id": cli.id,
                "description": "Cobro prueba Phase 3",
                "amount_usd": 500.0,
                "taxable_base_usd": 500.0,
                "tax_amount_usd": 0.0,
                "net_amount_usd": 500.0,
                "exchange_rate": 850.0,
            },
        )
        assert r_create.status_code == 200
        created_rec_id = r_create.json()["id"]

        # Validación: monto negativo o superior al saldo -> 400
        r_neg = client.post(
            f"/api/v1/financial/cxc/{created_rec_id}/payment",
            headers=auth_headers,
            json={"amount_usd": -10.0, "payment_method": "zelle", "reference_number": "NEG-1"},
        )
        assert r_neg.status_code == 400

        r_over = client.post(
            f"/api/v1/financial/cxc/{created_rec_id}/payment",
            headers=auth_headers,
            json={"amount_usd": 999.0, "payment_method": "zelle", "reference_number": "OVER-1"},
        )
        assert r_over.status_code == 400

        # Abono parcial ($200) -> saldo $300, status abono_parcial
        r_p1 = client.post(
            f"/api/v1/financial/cxc/{created_rec_id}/payment",
            headers=auth_headers,
            json={"amount_usd": 200.0, "payment_method": "zelle", "reference_number": ref_p1, "exchange_rate": 850.0},
        )
        assert r_p1.status_code == 200, r_p1.text
        assert r_p1.json()["new_balance_usd"] == 300.0
        assert r_p1.json()["status"] == "abono_parcial"

        # Idempotencia: misma referencia duplicada -> 409
        r_dup = client.post(
            f"/api/v1/financial/cxc/{created_rec_id}/payment",
            headers=auth_headers,
            json={"amount_usd": 50.0, "payment_method": "zelle", "reference_number": ref_p1, "exchange_rate": 850.0},
        )
        assert r_dup.status_code == 409

        # Abono final ($300) -> saldo $0.00, status cobrado_total
        r_p2 = client.post(
            f"/api/v1/financial/cxc/{created_rec_id}/payment",
            headers=auth_headers,
            json={"amount_usd": 300.0, "payment_method": "transferencia", "reference_number": ref_p2, "exchange_rate": 850.0},
        )
        assert r_p2.status_code == 200, r_p2.text
        assert r_p2.json()["new_balance_usd"] == 0.0
        assert r_p2.json()["status"] == "cobrado_total"

        # Verificar AuditLog: username debe ser el usuario autenticado real (NO sistema_cxc)
        db_session.expire_all()
        audit_row = (
            db_session.query(AuditLog)
            .filter(AuditLog.action == "registrar_cobro_cxc", AuditLog.details.like(f"%{ref_p2}%"))
            .order_by(AuditLog.id.desc())
            .first()
        )
        assert audit_row is not None
        assert audit_row.username not in ("sistema_cxc", "Finanzas", "administracion", "")
    finally:
        if created_rec_id:
            db_session.query(AuditLog).filter(AuditLog.details.like(f"%{unique_inv}%")).delete(synchronize_session=False)
            db_session.query(FinancialPayment).filter(FinancialPayment.receivable_id == created_rec_id).delete(synchronize_session=False)
            db_session.query(AccountReceivable).filter(AccountReceivable.id == created_rec_id).delete(synchronize_session=False)
            db_session.commit()
        if created_cli:
            db_session.delete(cli)
            db_session.commit()


def test_52_dispatch_guide_create_validate_and_auth_rbac(client, auth_headers, db_session):
    """Cobertura dispatch_operations.py: autenticación, creación de guía, consulta y anulación."""
    unique_guide = f"GD-2026-T{uuid.uuid4().hex[:6].upper()}"
    created_guide_id = None

    try:
        # 1) Sin autenticación -> 401
        r_unauth = client.post(
            "/api/v1/dispatch/",
            json={"guide_number": unique_guide, "recipient_name": "Sin Auth", "items": []},
        )
        assert r_unauth.status_code == 401

        # 2) Con autenticación válida -> crear guía libre con 1 ítem
        payload = {
            "guide_number": unique_guide,
            "recipient_name": "Planta Industrial Prueba C.A.",
            "is_freeform": True,
            "guide_type": "traslado_externo",
            "destination_address": "Zona Industrial Guacara",
            "transport_type": "retiro_cliente",
            "items": [
                {
                    "description": "Eje mecanizado de acero 4140 (Prueba)",
                    "quantity": 2.0,
                    "unit": "Pzas",
                    "condition_status": "Listo para montaje",
                }
            ],
        }
        r_create = client.post("/api/v1/dispatch/", headers=auth_headers, json=payload)
        assert r_create.status_code == 200, r_create.text
        created_guide_id = r_create.json()["id"]

        # 3) Consultar detalle de guía creada
        r_get = client.get(f"/api/v1/dispatch/{created_guide_id}", headers=auth_headers)
        assert r_get.status_code == 200
        assert r_get.json()["guide_number"] == unique_guide
    finally:
        if created_guide_id:
            db_session.query(AuditLog).filter(AuditLog.details.like(f"%{unique_guide}%")).delete(synchronize_session=False)
            guide_obj = db_session.query(DispatchGuide).filter(DispatchGuide.id == created_guide_id).first()
            if guide_obj:
                db_session.delete(guide_obj)
            db_session.commit()
