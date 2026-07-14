FROM python:3.11-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

CMD sh -c "python manage.py migrate && gunicorn backend.wsgi --bind 0.0.0.0:${PORT:-8000} --log-file -"
