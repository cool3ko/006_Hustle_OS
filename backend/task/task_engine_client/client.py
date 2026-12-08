"""
gRPC client for the standalone task-engine microservice
(see /task-engine at the repo root).

Used by task.services to delegate prioritization scoring and schedule
suggestion to the extracted service, matching the CV description of this
migration: "communicating with the main application over gRPC/REST".
"""
import logging
import os

import grpc

from . import task_engine_pb2, task_engine_pb2_grpc

logger = logging.getLogger(__name__)

TASK_ENGINE_GRPC_ADDR = os.environ.get("TASK_ENGINE_GRPC_ADDR", "localhost:50051")
CALL_TIMEOUT_SECONDS = float(os.environ.get("TASK_ENGINE_TIMEOUT", "1.5"))


class TaskEngineUnavailable(Exception):
    """Raised when the task-engine microservice can't be reached in time."""


def _task_to_proto(task):
    """django.task.models.Task -> task_engine_pb2.Task"""
    parent = task.parent_task
    return task_engine_pb2.Task(
        id=str(task.id),
        title=task.title,
        priority=task.priority,
        status=task.status,
        due_date=task.due_date.isoformat() if task.due_date else "",
        estimated_hours=float(task.estimated_hours) if task.estimated_hours else 0.0,
        parent_task_id=str(parent.id) if parent else "",
        parent_task_status=parent.status if parent else "",
    )


def rank(tasks, limit):
    """
    Calls the task-engine's Rank RPC.

    Returns an ordered list of task ids (best first), or raises
    TaskEngineUnavailable if the service can't be reached.
    """
    request = task_engine_pb2.RankRequest(
        tasks=[_task_to_proto(t) for t in tasks],
        limit=limit,
    )
    try:
        with grpc.insecure_channel(TASK_ENGINE_GRPC_ADDR) as channel:
            stub = task_engine_pb2_grpc.TaskEngineStub(channel)
            response = stub.Rank(request, timeout=CALL_TIMEOUT_SECONDS)
    except grpc.RpcError as exc:
        logger.warning("task-engine Rank call failed: %s", exc)
        raise TaskEngineUnavailable(str(exc)) from exc

    return [item.task_id for item in response.ranked]


def suggest_schedule(tasks_to_schedule, busy_blocks, date, work_start=None, work_end=None):
    """
    Calls the task-engine's SuggestSchedule RPC.

    busy_blocks: iterable of (start_dt, end_dt) tuples.
    Returns a list of dicts: {"task_id", "start_time", "end_time"} (ISO strings),
    or raises TaskEngineUnavailable if the service can't be reached.
    """
    request = task_engine_pb2.SuggestScheduleRequest(
        tasks_to_schedule=[_task_to_proto(t) for t in tasks_to_schedule],
        busy_blocks=[
            task_engine_pb2.BusyBlock(start=start.isoformat(), end=end.isoformat())
            for start, end in busy_blocks
        ],
        date=date.isoformat(),
        work_start=work_start.strftime("%H:%M") if work_start else "",
        work_end=work_end.strftime("%H:%M") if work_end else "",
    )
    try:
        with grpc.insecure_channel(TASK_ENGINE_GRPC_ADDR) as channel:
            stub = task_engine_pb2_grpc.TaskEngineStub(channel)
            response = stub.SuggestSchedule(request, timeout=CALL_TIMEOUT_SECONDS)
    except grpc.RpcError as exc:
        logger.warning("task-engine SuggestSchedule call failed: %s", exc)
        raise TaskEngineUnavailable(str(exc)) from exc

    return [
        {"task_id": s.task_id, "start_time": s.start_time, "end_time": s.end_time}
        for s in response.suggestions
    ]
