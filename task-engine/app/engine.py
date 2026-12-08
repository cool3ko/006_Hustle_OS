"""
Task automation engine: prioritization scoring and schedule suggestion.

Framework-agnostic port of HustleOS's original
backend/task/services.py:TaskPrioritizationService. This module owns no
database and no Django dependency — callers (the gRPC/REST servers) pass in
plain task data and get back rankings/suggestions.
"""
from dataclasses import dataclass
from datetime import datetime, timedelta, time, date as date_cls
from typing import Optional


def _parse_dt(value: str) -> Optional[datetime]:
    if not value:
        return None
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


@dataclass
class TaskInput:
    id: str
    title: str
    priority: int
    status: str
    due_date: Optional[datetime] = None
    estimated_hours: Optional[float] = None
    parent_task_id: str = ""
    parent_task_status: str = ""


def _due_factor(due_date: Optional[datetime], now: datetime) -> float:
    if due_date is None:
        return 15.0
    if due_date < now:
        return 1.0
    if due_date <= now + timedelta(days=1):
        return 2.0
    if due_date <= now + timedelta(days=7):
        return 4.0
    if due_date <= now + timedelta(days=14):
        return 8.0
    return 12.0


_PRIORITY_FACTOR = {4: 1.0, 3: 3.0, 2: 6.0, 1: 10.0}


def _priority_factor(priority: int) -> float:
    return _PRIORITY_FACTOR.get(priority, 6.0)


def score_task(task: TaskInput, now: datetime) -> float:
    return _due_factor(task.due_date, now) * _priority_factor(task.priority)


def rank_tasks(tasks: list[TaskInput], limit: int, now: Optional[datetime] = None) -> list[tuple[str, float]]:
    """
    Mirrors TaskPrioritizationService.get_recommended_tasks:
    - only pending/in_progress tasks
    - lower score = higher priority
    - drop tasks whose parent task exists and isn't completed
    """
    if now is None:
        now = datetime.now().astimezone()

    candidates = [t for t in tasks if t.status in ("pending", "in_progress")]
    scored = sorted(
        ((t, score_task(t, now)) for t in candidates),
        key=lambda pair: pair[1],
    )

    independent: list[tuple[str, float]] = []
    for task, score in scored[: limit * 2]:
        if not task.parent_task_id or task.parent_task_status == "completed":
            independent.append((task.id, score))
            if len(independent) >= limit:
                break

    return independent[:limit]


@dataclass
class BusyBlock:
    start: datetime
    end: datetime


@dataclass
class ScheduleSuggestion:
    task_id: str
    start_time: datetime
    end_time: datetime


def suggest_schedule(
    tasks_to_schedule: list[TaskInput],
    busy_blocks: list[BusyBlock],
    schedule_date: date_cls,
    work_start: time = time(8, 0),
    work_end: time = time(20, 0),
) -> list[ScheduleSuggestion]:
    """Mirrors TaskPrioritizationService.get_suggested_schedule's free-slot search."""
    tz = busy_blocks[0].start.tzinfo if busy_blocks else None
    start_dt = datetime.combine(schedule_date, work_start, tzinfo=tz)
    end_dt = datetime.combine(schedule_date, work_end, tzinfo=tz)

    free_slots: list[dict] = []
    if not busy_blocks:
        free_slots.append({"start": start_dt, "end": end_dt})
    else:
        blocks = sorted(busy_blocks, key=lambda b: b.start)

        if blocks[0].start > start_dt:
            free_slots.append({"start": start_dt, "end": blocks[0].start})

        for i in range(len(blocks) - 1):
            if blocks[i].end < blocks[i + 1].start:
                free_slots.append({"start": blocks[i].end, "end": blocks[i + 1].start})

        if blocks[-1].end < end_dt:
            free_slots.append({"start": blocks[-1].end, "end": end_dt})

    suggestions: list[ScheduleSuggestion] = []
    for task in tasks_to_schedule:
        est_duration = task.estimated_hours or 1
        duration_minutes = int(est_duration * 60)

        for slot in free_slots:
            slot_duration = (slot["end"] - slot["start"]).total_seconds() / 60
            if slot_duration >= duration_minutes:
                end_time = slot["start"] + timedelta(minutes=duration_minutes)
                suggestions.append(
                    ScheduleSuggestion(task_id=task.id, start_time=slot["start"], end_time=end_time)
                )
                slot["start"] = end_time
                break

    return suggestions
