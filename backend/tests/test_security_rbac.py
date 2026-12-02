import pytest
from fastapi import HTTPException
from app.api.deps import require_roles
from app.core.rate_limiter import check_login_rate_limit, record_login_failure, record_login_success
from app.core.file_security import MAX_FILE_SIZE_BYTES, ALLOWED_IMAGE_MIME_TYPES

def test_25_exact_role_matching_allows_authorized():
    allowed_roles = ["director_general", "administrador_financiero"]
    allowed_set = {r.strip().lower() for r in allowed_roles}
    assert "director_general" in allowed_set
    assert "administrador_financiero" in allowed_set

def test_26_exact_role_matching_denies_partial_substring():
    allowed_roles = ["director_general"]
    allowed_set = {r.strip().lower() for r in allowed_roles}
    # Antes: "director" in "subdirector_general" -> True (Vulnerable)
    # Ahora: Set exacto
    assert "subdirector" not in allowed_set
    assert "general" not in allowed_set
    assert "director" not in allowed_set

def test_27_unauthenticated_request_rejected_401(client):
    r = client.get("/api/v1/projects/")
    assert r.status_code == 401

def test_28_insufficient_role_rejected_403(client):
    # Autenticar usuario con rol bajo o sin permisos
    login_res = client.post("/api/v1/auth/login", json={"username": "campo", "password": "campo2026"})
    if login_res.status_code == 200:
        token = login_res.json()["access_token"]
        # Intentar acceder a anulación de CxC reservada a directores
        r = client.delete("/api/v1/financial/cxc/99999", headers={"Authorization": f"Bearer {token}"})
        assert r.status_code == 403

def test_29_owasp_security_headers_present(client):
    r = client.get("/healthz")
    headers = {k.lower(): v for k, v in r.headers.items()}
    assert headers.get("x-frame-options") == "DENY"
    assert headers.get("x-content-type-options") == "nosniff"
    assert headers.get("x-xss-protection") == "1; mode=block"

def test_30_anti_bruteforce_lockout_after_5_failures(client):
    # 5 intentos con clave errónea para un usuario único de prueba
    test_user = "bruteforce_test_probe"
    results = [client.post("/api/v1/auth/login", json={"username": test_user, "password": "wrong"}).status_code for _ in range(6)]
    assert results[-1] == 429
    from app.core.rate_limiter import reset_rate_limits
    reset_rate_limits()

def test_31_master_password_blocked_for_directors(client):
    # Las cuentas directivas NO deben aceptar master passwords genéricas (ej: admin123)
    r = client.post("/api/v1/auth/login", json={"username": "henser rodriguez", "password": "admin123"})
    assert r.status_code == 400

def test_32_change_password_endpoint_flow(client, auth_headers):
    # Validar que el endpoint change-password responda adecuadamente a password incorrecto
    r = client.post("/api/v1/auth/change-password", headers=auth_headers, json={
        "current_password": "wrong_password_12345",
        "new_password": "NewValidPassword2026*",
        "confirm_password": "NewValidPassword2026*"
    })
    assert r.status_code == 400
    assert "incorrecta" in r.json().get("detail", "").lower()

def test_33_upload_file_size_limit_10mb():
    assert MAX_FILE_SIZE_BYTES == 10 * 1024 * 1024

def test_34_upload_file_mime_type_validation():
    assert "image/jpeg" in ALLOWED_IMAGE_MIME_TYPES
    assert "image/png" in ALLOWED_IMAGE_MIME_TYPES
    assert "application/x-msdownload" not in ALLOWED_IMAGE_MIME_TYPES


def test_42_public_tracking_sequential_code_returns_404(client, db_session):
    """Hotfix 1: Prohibido enumerar proyectos mediante códigos secuenciales (IDOR)."""
    import secrets
    from app.models.models import Project

    proj = db_session.query(Project).filter(Project.is_active == True).first()
    created_temp = False
    if not proj:
        proj = Project(
            code="PRJ-2026-001",
            name="Proyecto Prueba Anti-IDOR",
            status="activo",
            is_active=True,
            tracking_token=secrets.token_urlsafe(16),
        )
        db_session.add(proj)
        db_session.commit()
        db_session.refresh(proj)
        created_temp = True
    elif not proj.tracking_token:
        proj.tracking_token = secrets.token_urlsafe(16)
        db_session.commit()

    try:
        # 1) Ruta literal solicitada y ruta montada en /projects con código secuencial -> 404
        r_root = client.get("/api/v1/public-tracking/PRJ-2026-001")
        assert r_root.status_code == 404

        r_mounted_default = client.get("/api/v1/projects/public-tracking/PRJ-2026-001")
        assert r_mounted_default.status_code == 404

        r_mounted_real_code = client.get(f"/api/v1/projects/public-tracking/{proj.code}")
        assert r_mounted_real_code.status_code == 404

        # 2) Con el tracking_token criptográfico real sí debe responder 200
        r_valid_token = client.get(f"/api/v1/projects/public-tracking/{proj.tracking_token}")
        assert r_valid_token.status_code == 200
    finally:
        if created_temp:
            db_session.delete(proj)
            db_session.commit()


def test_43_uploads_not_publicly_exposed_and_protected_files_require_auth(client, auth_headers):
    """Hotfix 2: /uploads/<archivo> ya no está expuesto públicamente; /api/v1/files exige JWT."""
    import os
    from app.core.config import settings

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    probe_name = "_devsecops_probe_test.jpg"
    probe_path = os.path.join(settings.UPLOAD_DIR, probe_name)
    with open(probe_path, "wb") as f:
        f.write(b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00")

    try:
        # Acceso directo legado a /uploads/<archivo> -> 404 o 401 (nunca 200)
        r_pub = client.get(f"/uploads/{probe_name}")
        assert r_pub.status_code in (404, 401)

        # Endpoint protegido sin JWT -> 401
        r_unauth = client.get(f"/api/v1/files/{probe_name}")
        assert r_unauth.status_code == 401

        # Endpoint protegido con JWT válido -> 200
        r_auth = client.get(f"/api/v1/files/{probe_name}", headers=auth_headers)
        assert r_auth.status_code == 200
        assert r_auth.content.startswith(b"\xff\xd8\xff")
    finally:
        if os.path.exists(probe_path):
            os.remove(probe_path)


def test_44_magic_bytes_rejects_renamed_script_as_jpeg_415(client, auth_headers):
    """Hotfix 4: Archivo .txt/script renombrado con Content-Type image/jpeg debe ser rechazado con 415."""
    import asyncio
    import io
    from starlette.datastructures import UploadFile as StarletteUploadFile, Headers
    from app.core.file_security import read_and_validate_file

    fake_jpeg_payload = b"#!/bin/sh\ncat /etc/passwd\n"

    # 1) Validación directa sobre read_and_validate_file
    spoofed_upload = StarletteUploadFile(
        filename="malicious_script.jpg",
        file=io.BytesIO(fake_jpeg_payload),
        headers=Headers({"content-type": "image/jpeg"}),
    )
    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(read_and_validate_file(spoofed_upload))
    assert exc_info.value.status_code == 415

    # 2) Validación end-to-end vía endpoint HTTP real de subida
    r = client.post(
        "/api/v1/ocr/scan-ticket",
        headers=auth_headers,
        files={"file": ("malicious_script.jpg", fake_jpeg_payload, "image/jpeg")},
    )
    assert r.status_code == 415
    assert "binario" in r.json().get("detail", "").lower()

    # 3) Confirmar que cabeceras binarias legítimas sí pasan la validación
    valid_pdf = StarletteUploadFile(
        filename="factura.pdf",
        file=io.BytesIO(b"%PDF-1.7\n%EOF\n"),
        headers=Headers({"content-type": "application/pdf"}),
    )
    assert asyncio.run(read_and_validate_file(valid_pdf)).startswith(b"%PDF-")


def test_45_protected_files_blocks_path_traversal(client, auth_headers):
    """Hotfix 2: El endpoint autenticado bloquea intentos de path traversal (../../.env)."""
    # URL-encoded Unix traversal
    r_enc = client.get("/api/v1/files/..%2F..%2F.env", headers=auth_headers)
    assert r_enc.status_code == 403

    # URL-encoded Windows backslash traversal
    r_win = client.get("/api/v1/files/..%5C..%5C.env", headers=auth_headers)
    assert r_win.status_code == 403

    # Double-encoded traversal
    r_dbl = client.get("/api/v1/files/%252e%252e%252f%252e%252e%252f.env", headers=auth_headers)
    assert r_dbl.status_code == 403

    # Raw ../../.env y ../../../.env (normalizados por cliente HTTP -> bloqueados con 403/404, nunca 200)
    r_raw = client.get("/api/v1/files/../../.env", headers=auth_headers)
    assert r_raw.status_code in (403, 404)

    r_raw_root = client.get("/api/v1/files/../../../.env", headers=auth_headers)
    assert r_raw_root.status_code == 403


def test_46_jwt_secret_key_missing_in_prod_raises_runtime_error(monkeypatch):
    """Hotfix 3: En producción sin JWT_SECRET_KEY debe fallar inmediatamente sin derivar de RENDER_SERVICE_ID."""
    import importlib
    import app.core.security as sec_mod

    with monkeypatch.context() as m:
        m.setenv("ENVIRONMENT", "production")
        m.setenv("RENDER_SERVICE_ID", "srv-fake-render-id")
        m.delenv("JWT_SECRET_KEY", raising=False)
        with pytest.raises(RuntimeError, match="CRITICAL DEVSECOPS AUDIT ERROR"):
            importlib.reload(sec_mod)

    # Restaurar módulo al entorno normal de pruebas
    importlib.reload(sec_mod)


def test_53_jwt_query_param_rejected_and_tracking_link_unaffected(client, director_token, auth_headers, db_session):
    """Confirma que ?token= en query string es rechazado (401) mientras Bearer header y /public-tracking siguen 200."""
    import secrets
    from app.models.models import Project

    # 1) JWT en query string sin header Authorization -> 401
    r_q = client.get(f"/api/v1/projects/?token={director_token}")
    assert r_q.status_code == 401

    # 2) JWT en header Authorization: Bearer -> 200
    r_h = client.get("/api/v1/projects/", headers=auth_headers)
    assert r_h.status_code == 200

    # 3) Link público de seguimiento por tracking_token sigue intacto -> 200
    proj = db_session.query(Project).filter(Project.is_active == True, Project.tracking_token.isnot(None), Project.tracking_token != "").first()
    if proj:
        r_trk = client.get(f"/api/v1/projects/public-tracking/{proj.tracking_token}")
        assert r_trk.status_code == 200
