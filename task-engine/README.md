# task-engine

Standalone microservice extracted from HustleOS's Django monolith
(`backend/task/services.py:TaskPrioritizationService`). Owns task
prioritization scoring and schedule-slot suggestion; stateless — callers
pass in task data and get back rankings/suggestions.

Exposes both:
- **gRPC** on `:50051` (see `proto/task_engine.proto`) — used by the Django backend
- **REST** on `:8001` (FastAPI, `/rank`, `/suggest-schedule`, `/health`) — for direct/manual use

## Run locally

```
python3.11 -m venv venv
./venv/bin/pip install -r requirements.txt
./venv/bin/python main.py
```

## Regenerate gRPC stubs after editing the proto

```
./venv/bin/python -m grpc_tools.protoc -I proto --python_out=app/generated --grpc_python_out=app/generated proto/task_engine.proto
```

(`app/generated/task_engine_pb2_grpc.py`'s import needs to stay `from . import task_engine_pb2` — protoc regenerates it as a bare `import`, so fix that line back after regenerating.)

## Test

```
./venv/bin/python -m unittest discover
```

## Run via Docker Compose (with the Django backend)

From the repo root: `docker compose up`. The backend picks up the service via `TASK_ENGINE_GRPC_ADDR` (see `backend/.env.example`); if it's unreachable, `TaskPrioritizationService` falls back to the original in-process algorithm.
