import os
import urllib.parse
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse

from app.api.deps import get_current_user
from app.core.config import settings
from app.models.models import User

router = APIRouter(dependencies=[Depends(get_current_user)])


@router.get("/{file_path:path}")
def get_protected_upload_file(
    file_path: str,
    current_user: User = Depends(get_current_user),
):
    """
    Sirve archivos de UPLOAD_DIR de manera autenticada, bloqueando estrictamente
    cualquier intento de path traversal (../, rutas absolutas o symlinks externos).
    """
    decoded = urllib.parse.unquote(urllib.parse.unquote(file_path or "")).strip()
    if not decoded or "\x00" in decoded:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Archivo no encontrado.")

    normalized_parts = [p for p in decoded.replace("\\", "/").split("/") if p]
    if not normalized_parts or ".." in normalized_parts or any(":" in p for p in normalized_parts) or decoded.startswith(("/", "\\")):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acceso denegado: Intento de path traversal bloqueado."
        )

    base_dir = os.path.realpath(settings.UPLOAD_DIR)
    candidate_path = os.path.realpath(os.path.join(base_dir, *normalized_parts))

    try:
        common = os.path.commonpath([base_dir, candidate_path])
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acceso denegado: Ruta fuera del directorio autorizado."
        )

    if common != base_dir or candidate_path == base_dir:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acceso denegado: Ruta fuera del directorio autorizado."
        )

    if not os.path.isfile(candidate_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Archivo no encontrado."
        )

    return FileResponse(
        candidate_path,
        headers={
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "private, no-store, max-age=0",
        },
    )
