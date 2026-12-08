import logging
from concurrent import futures
from datetime import datetime

import grpc

from . import engine
from .generated import task_engine_pb2, task_engine_pb2_grpc

VERSION = "1.0.0"
logger = logging.getLogger("task-engine.grpc")


def _proto_task_to_input(task) -> engine.TaskInput:
    return engine.TaskInput(
        id=task.id,
        title=task.title,
        priority=task.priority,
        status=task.status,
        due_date=engine._parse_dt(task.due_date) if task.due_date else None,
        estimated_hours=task.estimated_hours or None,
        parent_task_id=task.parent_task_id,
        parent_task_status=task.parent_task_status,
    )


class TaskEngineServicer(task_engine_pb2_grpc.TaskEngineServicer):
    def Rank(self, request, context):
        tasks = [_proto_task_to_input(t) for t in request.tasks]
        ranked = engine.rank_tasks(tasks, limit=request.limit or 5)
        return task_engine_pb2.RankResponse(
            ranked=[
                task_engine_pb2.RankedTask(task_id=task_id, score=score)
                for task_id, score in ranked
            ]
        )

    def SuggestSchedule(self, request, context):
        tasks = [_proto_task_to_input(t) for t in request.tasks_to_schedule]
        busy_blocks = [
            engine.BusyBlock(start=engine._parse_dt(b.start), end=engine._parse_dt(b.end))
            for b in request.busy_blocks
        ]
        schedule_date = datetime.strptime(request.date, "%Y-%m-%d").date()

        kwargs = {}
        if request.work_start:
            kwargs["work_start"] = datetime.strptime(request.work_start, "%H:%M").time()
        if request.work_end:
            kwargs["work_end"] = datetime.strptime(request.work_end, "%H:%M").time()

        suggestions = engine.suggest_schedule(tasks, busy_blocks, schedule_date, **kwargs)
        return task_engine_pb2.SuggestScheduleResponse(
            suggestions=[
                task_engine_pb2.ScheduleSuggestion(
                    task_id=s.task_id,
                    start_time=s.start_time.isoformat(),
                    end_time=s.end_time.isoformat(),
                )
                for s in suggestions
            ]
        )

    def HealthCheck(self, request, context):
        return task_engine_pb2.HealthCheckResponse(ok=True, version=VERSION)


def serve(port: int = 50051) -> grpc.Server:
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    task_engine_pb2_grpc.add_TaskEngineServicer_to_server(TaskEngineServicer(), server)
    server.add_insecure_port(f"[::]:{port}")
    server.start()
    logger.info("task-engine gRPC server listening on :%s", port)
    return server


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    grpc_server = serve()
    grpc_server.wait_for_termination()
