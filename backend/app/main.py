from fastapi import FastAPI, Response, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
import time
from datetime import datetime, timezone
from typing import Optional
from app.core.config import settings
from app.core.database import engine, Base
from app.core.init_db import init_db
from app.api.v1.api_router import api_router

# Crear tablas en SQLite/PostgreSQL
Base.metadata.create_all(bind=engine)

is_production = (
    os.getenv("ENVIRONMENT", "").lower() in ("production", "prod")
    or "postgres" in os.getenv("DATABASE_URL", "").lower()
    or bool(os.getenv("RENDER"))
    or bool(os.getenv("RENDER_SERVICE_ID"))
    or bool(os.getenv("RENDER_EXTERNAL_URL"))
    or bool(os.getenv("RENDER_EXTERNAL_HOSTNAME"))
)

from contextlib import asynccontextmanager
import asyncio
import threading
import requests

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Inicialización y sincronización de Base de Datos
    init_db()

    # 2. Worker Anti-Suspensión 24/7 (Keep-Alive Heartbeat)
    def keep_alive_heartbeat():
        import time
        # Esperar 2 minutos iniciales para arranque suave
        time.sleep(120)
        while True:
            try:
                # Auto-consulta de salud para mantener caliente la instancia en Render
                target_url = os.getenv("RENDER_EXTERNAL_URL", "https://dalor-sigop.onrender.com")
                res = requests.get(f"{target_url}/healthz", timeout=15)
                if res.status_code == 200:
                    print(f"[HEARTBEAT 24/7] Servidor DALOR activo y caliente: {res.status_code} OK")
            except Exception as e:
                print(f"[HEARTBEAT ERROR] Pulso falló temporalmente: {e}")
            time.sleep(420) # Cada 7 minutos (Render se duerme a los 15 min)

    t = threading.Thread(target=keep_alive_heartbeat, daemon=True)
    t.start()

    # 3. Worker de Respaldo Automático Diario (Política FIFO: Últimos 7 Días)
    def daily_backup_worker():
        import time
        from app.core.database import SessionLocal
        from app.services.backup_service import BackupService

        # Esperar 90 segundos iniciales tras el arranque
        time.sleep(90)
        while True:
            try:
                # Comprobar si se requiere generar un respaldo diario
                db = SessionLocal()
                try:
                    recent_backups = BackupService.list_backups()
                    has_recent = False
                    for b in recent_backups:
                        if (time.time() - b.get("timestamp_epoch", 0)) < (20 * 3600): # Menos de 20 horas
                            has_recent = True
                            break
                    if not has_recent:
                        print("[AutoBackup] Ejecutando respaldo automático diario de DALOR...")
                        BackupService.create_backup(db=db, initiator_username="sistema_auto")
                        print("[AutoBackup] Respaldo diario creado con éxito y rotación FIFO (7 días) aplicada.")
                finally:
                    db.close()
            except Exception as e_bk:
                print(f"[AutoBackup Error] {e_bk}")
            # Verificar cada 1 hora
            time.sleep(3600)

    t_bk = threading.Thread(target=daily_backup_worker, daemon=True)
    t_bk.start()

    # 4. Worker Automático Diario de Alertas por Correo (CxC, Gastos, Flota)
    def daily_alerts_email_worker():
        import time
        from datetime import timedelta
        from app.core.database import SessionLocal
        from app.services.alert_service import AlertService
        from app.models.models import AuditLog

        time.sleep(150)
        while True:
            try:
                cfg = AlertService.get_smtp_config()
                if cfg.get("configured"):
                    db = SessionLocal()
                    try:
                        sched = AlertService.get_email_schedule_settings(db)
                        if sched.get("enabled", True):
                            interval_hours = max(1, int(sched.get("interval_hours", 24) or 24))
                            cutoff = datetime.utcnow() - timedelta(hours=max(1, interval_hours - 1))
                        already_sent = (
                            db.query(AuditLog)
                            .filter(
                                AuditLog.module == "alertas_sistema",
                                AuditLog.action == "envio_automatico_correo",
                                AuditLog.created_at >= cutoff,
                            )
                            .first()
                        )
                        if not already_sent:
                            alerts = AlertService.collect_system_alerts(db)
                            if alerts.get("total_count", 0) > 0:
                                res = AlertService.send_alerts_email(db)
                                if res.get("sent"):
                                    db.add(AuditLog(
                                        username="sistema_auto",
                                        module="alertas_sistema",
                                        action="envio_automatico_correo",
                                        details=f"Alertas enviadas automáticamente ({alerts['total_count']}): {res.get('message')}",
                                    ))
                                    db.commit()
                    finally:
                        db.close()
            except Exception as e_al:
                print(f"[AutoAlerts Error] {e_al}")
            time.sleep(3600)

    t_al = threading.Thread(target=daily_alerts_email_worker, daemon=True)
    t_al.start()

    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    lifespan=lifespan,
    openapi_url=None if is_production else f"{settings.API_V1_STR}/openapi.json",
    docs_url=None if is_production else "/docs",
    redoc_url=None if is_production else "/redoc",
    description="Sistema Integral de Gestión Operativa, Activos, Job Costing y Captura OCR para METALMECÁNICA DALOR C.A.."
)

from fastapi.middleware.gzip import GZipMiddleware

# Habilitar CORS seguro y restringido (SEC-04)
allowed_origins = [
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://dalor-sigop.onrender.com",
    "https://dalor-sigop.vercel.app"
]
extra_origins = os.getenv("ALLOWED_ORIGINS")
if extra_origins:
    allowed_origins.extend([o.strip() for o in extra_origins.split(",") if o.strip()])

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)

@app.middleware("http")
async def add_strict_no_cache_headers(request, call_next):
    start_time = time.perf_counter()
    response = await call_next(request)
    process_time = time.perf_counter() - start_time
    response.headers["X-Process-Time"] = f"{process_time:.4f}s"

    # Cabeceras de Seguridad OWASP (Anti-Clickjacking, Anti-Sniffing, XSS, HSTS)
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    if is_production:
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

    # Permitir caché inmutable para bundles de Vite con hash único (/assets/*)
    if request.url.path.startswith("/assets/"):
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    elif request.url.path in ("/", "/index.html", "/app.js"):
        response.headers["Cache-Control"] = "no-cache"
    elif request.url.path.startswith(("/static", "/src", "/css", "/api")) or request.url.path in ("/sw.js", "/manifest.webmanifest"):
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response

from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

@app.exception_handler(StarletteHTTPException)
async def custom_http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": str(exc.detail)}
    )

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    import traceback
    import logging
    logger = logging.getLogger("dalor_sigop.error")
    logger.error(f"Excepción no controlada en {request.method} {request.url.path}: {str(exc)}", exc_info=True)
    traceback.print_exc()
    
    if is_production:
        return JSONResponse(
            status_code=500,
            content={"detail": "Ha ocurrido un error interno en el servidor. El incidente ha sido registrado en la bitácora.", "error_type": "InternalServerError"}
        )
    return JSONResponse(
        status_code=500,
        content={"detail": f"Error del servidor: {str(exc)}", "error_type": type(exc).__name__}
    )

# Rutas de Frontend y Uploads (UPLOAD_DIR privado; servido únicamente vía /api/v1/files autenticado)
ROOT_PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
FRONTEND_V2_DIST = os.path.join(ROOT_PROJECT_DIR, "frontend_v2", "dist")
FRONTEND_DIR = FRONTEND_V2_DIST if os.path.exists(FRONTEND_V2_DIST) else os.path.join(ROOT_PROJECT_DIR, "frontend")
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

# Incluir Rutas de API
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/healthz")
@app.get("/ping")
def healthcheck():
    return {
        "status": "healthy",
        "system": "DALOR SIGO-P ERP",
        "version": "2026.09.16.v94.2-modular-fix",
        "commit": "v94.2-v3-certified",
        "is_production": is_production,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

# 🔒 Desactivar explícitamente Swagger/OpenAPI en Producción (V3-02)
if is_production:
    from fastapi import HTTPException
    @app.get("/docs", include_in_schema=False)
    @app.get("/redoc", include_in_schema=False)
    @app.get(f"{settings.API_V1_STR}/openapi.json", include_in_schema=False)
    @app.get("/openapi.json", include_in_schema=False)
    def disable_docs_in_production():
        raise HTTPException(status_code=404, detail="Not Found")

# Servir Frontend SPA y archivos estáticos con prevención estricta de caché
NO_CACHE_HEADERS = {
    "Cache-Control": "no-cache, no-store, must-revalidate, max-age=0",
    "Pragma": "no-cache",
    "Expires": "0"
}

if os.path.exists(FRONTEND_DIR):
    app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")
    assets_dir = os.path.join(FRONTEND_DIR, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")
    icons_dir = os.path.join(FRONTEND_DIR, "icons")
    if os.path.exists(icons_dir):
        app.mount("/icons", StaticFiles(directory=icons_dir), name="icons")
    src_dir = os.path.join(FRONTEND_DIR, "src")
    if os.path.exists(src_dir):
        app.mount("/src", StaticFiles(directory=src_dir), name="src")
    css_dir = os.path.join(FRONTEND_DIR, "css")
    if os.path.exists(css_dir):
        app.mount("/css", StaticFiles(directory=css_dir), name="css")

    # 📱 Rutas Oficiales PWA (Progressive Web App)
    @app.get("/manifest.webmanifest")
    @app.head("/manifest.webmanifest")
    @app.get("/manifest.json")
    @app.head("/manifest.json")
    def serve_pwa_manifest():
        candidate_paths = [
            os.path.join(FRONTEND_DIR, "manifest.webmanifest"),
            os.path.join(ROOT_PROJECT_DIR, "frontend_v2", "public", "manifest.webmanifest"),
            os.path.join(ROOT_PROJECT_DIR, "frontend_v2", "dist", "manifest.webmanifest"),
        ]
        for p in candidate_paths:
            if os.path.exists(p):
                return FileResponse(p, media_type="application/manifest+json")
        return Response(status_code=404)

    @app.get("/sw.js")
    @app.head("/sw.js")
    def serve_pwa_sw():
        candidate_paths = [
            os.path.join(FRONTEND_DIR, "sw.js"),
            os.path.join(ROOT_PROJECT_DIR, "frontend_v2", "public", "sw.js"),
            os.path.join(ROOT_PROJECT_DIR, "frontend_v2", "dist", "sw.js"),
        ]
        for p in candidate_paths:
            if os.path.exists(p):
                return FileResponse(p, media_type="application/javascript", headers={"Service-Worker-Allowed": "/"})
        return Response(status_code=404)

    @app.get("/logo_dalor.jpg")
    @app.head("/logo_dalor.jpg")
    @app.get("/dist/logo_dalor.jpg")
    @app.head("/dist/logo_dalor.jpg")
    def serve_logo():
        candidate_paths = [
            os.path.join(FRONTEND_DIR, "logo_dalor.jpg"),
            os.path.join(ROOT_PROJECT_DIR, "frontend_v2", "dist", "logo_dalor.jpg"),
            os.path.join(ROOT_PROJECT_DIR, "frontend_v2", "public", "logo_dalor.jpg"),
            os.path.join(ROOT_PROJECT_DIR, "frontend", "logo_dalor.jpg"),
            os.path.join(os.getcwd(), "frontend_v2", "dist", "logo_dalor.jpg"),
            os.path.join(os.getcwd(), "frontend", "logo_dalor.jpg"),
        ]
        for p in candidate_paths:
            if os.path.exists(p) and os.path.isfile(p):
                return FileResponse(p, media_type="image/jpeg")
        return Response(status_code=404)

    @app.get("/")
    def serve_frontend():
        return FileResponse(os.path.join(FRONTEND_DIR, "index.html"), headers={"Cache-Control": "no-cache"})

    @app.get("/app.js")
    def serve_app_js():
        return FileResponse(os.path.join(FRONTEND_DIR, "app.js"), media_type="text/javascript", headers=NO_CACHE_HEADERS)

    @app.get("/seguimiento/{token}")
    @app.get("/tracking/{token}")
    @app.get("/tracking.html")
    def serve_tracking(token: Optional[str] = None):
        track_path = os.path.join(FRONTEND_DIR, "tracking.html")
        if os.path.exists(track_path):
            return FileResponse(track_path, headers=NO_CACHE_HEADERS)
        return {"status": "Tracking Portal not found"}

    @app.get("/flujogramas.html")
    @app.get("/flujogramas")
    def serve_flujogramas():
        fpath = os.path.join(FRONTEND_DIR, "flujogramas.html")
        if os.path.exists(fpath):
            return FileResponse(fpath, headers=NO_CACHE_HEADERS)
        return FileResponse(os.path.join(FRONTEND_DIR, "index.html"), headers=NO_CACHE_HEADERS)

    @app.get("/FLUJOGRAMAS_OFICIALES_DALOR_SIGOP.pdf")
    @app.get("/MANUAL_LOGICA_Y_FLUJOGRAMAS_DALOR_SIGOP.pdf")
    def serve_dossier_pdf():
        ppath = os.path.join(FRONTEND_DIR, "MANUAL_LOGICA_Y_FLUJOGRAMAS_DALOR_SIGOP.pdf")
        if os.path.exists(ppath):
            return FileResponse(ppath, media_type="application/pdf", filename="MANUAL_LOGICA_Y_FLUJOGRAMAS_DALOR_SIGOP.pdf")
        return {"error": "PDF not found"}

    @app.get("/{full_path:path}")
    @app.head("/{full_path:path}")
    def serve_spa_fallback(full_path: str):
        norm_path = (full_path or "").replace("\\", "/").lstrip("/")
        if norm_path == "api" or norm_path.startswith("api/") or norm_path == "uploads" or norm_path.startswith("uploads/"):
            raise HTTPException(status_code=404, detail="Route not found")
        if any(seg.startswith(".") or seg == ".." for seg in norm_path.split("/") if seg):
            raise HTTPException(status_code=403, detail="Forbidden")
        base_front = os.path.realpath(FRONTEND_DIR)
        target_file = os.path.realpath(os.path.join(base_front, norm_path))
        if os.path.commonpath([base_front, target_file]) == base_front and target_file != base_front and os.path.isfile(target_file):
            return FileResponse(target_file, headers=NO_CACHE_HEADERS)
        if norm_path.startswith("assets/") or norm_path.endswith((".js", ".css", ".map", ".ico", ".png", ".jpg", ".jpeg", ".svg", ".woff", ".woff2", ".json", ".webmanifest")):
            raise HTTPException(status_code=404, detail="Static asset not found")
        return FileResponse(os.path.join(FRONTEND_DIR, "index.html"), headers=NO_CACHE_HEADERS)
