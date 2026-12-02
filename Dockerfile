FROM python:3.12-slim

# Instalar dependencias del sistema para OCR
RUN apt-get update && apt-get install -y --no-install-recommends \
    tesseract-ocr \
    tesseract-ocr-spa \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copiar requerimientos e instalar dependencias Python
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiar backend completo
COPY backend/ ./backend/

# Copiar frontend_v2/dist compilado (frontend moderno Vite)
COPY frontend_v2/dist/ ./frontend_v2/dist/
COPY frontend/logo_dalor.jpg ./frontend_v2/dist/logo_dalor.jpg

WORKDIR /app/backend

# Crear usuario sin privilegios y asignar propiedad sobre /app
RUN adduser --disabled-password --gecos "" appuser \
    && mkdir -p /app/backend/uploads /app/backend/app/backups \
    && chown -R appuser:appuser /app

USER appuser

# Exponer puertos
EXPOSE 8000 10000

# Iniciar servidor Uvicorn en formato exec con 1 worker para manejo limpio de SIGTERM y evitar colisión de hilos daemon
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1"]

