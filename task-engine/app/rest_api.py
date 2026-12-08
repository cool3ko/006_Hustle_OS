from datetime import datetime, time
from typing import Optional

from fastapi import FastAPI
from pydantic import BaseModel

from . import engine
from .grpc_server import VERSION

app = FastAPI(title="HustleOS Task Engine", version=VERSION)


class TaskPayload(BaseModel):
    id: str
    title: str
    priority: int
    status: str
    due_date: Optional[str] = None
    estimated_hours: Optional[float] = None
    parent_task_id: str = ""
    parent_task_status: str = ""

    def to_input(self) -> engine.TaskInput:
        return engine.TaskInput(
            id=self.id,
            title=self.title,
            priority=self.priority,
            status=self.status,
            due_date=engine._parse_dt(self.due_date) if self.due_date else None,
            estimated_hours=self.estimated_hours,
            parent_task_id=self.parent_task_id,
            parent_task_status=self.parent_task_status,
        )


class RankRequest(BaseModel):
    tasks: list[TaskPayload]
    limit: int = 5


class RankedTask(BaseModel):
    task_id: str
    score: float


class BusyBlockPayload(BaseModel):
    start: str
    end: str


class SuggestScheduleRequest(BaseModel):
    tasks_to_schedule: list[TaskPayload]
    busy_blocks: list[BusyBlockPayload] = []
    date: str
    work_start: Optional[str] = None
    work_end: Optional[str] = None


class ScheduleSuggestion(BaseModel):
    task_id: str
    start_time: str
    end_time: str


@app.get("/health")
def health():
    return {"ok": True, "version": VERSION}


@app.post("/rank", response_model=list[RankedTask])
def rank(req: RankRequest):
    tasks = [t.to_input() for t in req.tasks]
    ranked = engine.rank_tasks(tasks, limit=req.limit)
    return [RankedTask(task_id=task_id, score=score) for task_id, score in ranked]


@app.post("/suggest-schedule", response_model=list[ScheduleSuggestion])
def suggest_schedule(req: SuggestScheduleRequest):
    tasks = [t.to_input() for t in req.tasks_to_schedule]
    busy_blocks = [
        engine.BusyBlock(start=engine._parse_dt(b.start), end=engine._parse_dt(b.end))
        for b in req.busy_blocks
    ]
    schedule_date = datetime.strptime(req.date, "%Y-%m-%d").date()

    kwargs = {}
    if req.work_start:
        kwargs["work_start"] = datetime.strptime(req.work_start, "%H:%M").time()
    if req.work_end:
        kwargs["work_end"] = datetime.strptime(req.work_end, "%H:%M").time()

    suggestions = engine.suggest_schedule(tasks, busy_blocks, schedule_date, **kwargs)
    return [
        ScheduleSuggestion(
            task_id=s.task_id,
            start_time=s.start_time.isoformat(),
            end_time=s.end_time.isoformat(),
        )
        for s in suggestions
    ]
