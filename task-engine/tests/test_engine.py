import unittest
from datetime import datetime, timedelta, timezone

from app import engine


class RankTasksTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 9, 1, 12, 0, tzinfo=timezone.utc)

    def test_overdue_urgent_ranks_first(self):
        tasks = [
            engine.TaskInput(id="1", title="Overdue urgent", priority=4, status="pending", due_date=self.now - timedelta(days=1)),
            engine.TaskInput(id="2", title="Due next week, low priority", priority=1, status="pending", due_date=self.now + timedelta(days=6)),
            engine.TaskInput(id="3", title="No due date, medium", priority=2, status="pending"),
        ]
        ranked = engine.rank_tasks(tasks, limit=5, now=self.now)
        self.assertEqual(ranked[0][0], "1")

    def test_completed_tasks_excluded(self):
        tasks = [
            engine.TaskInput(id="1", title="Done", priority=4, status="completed", due_date=self.now - timedelta(days=1)),
            engine.TaskInput(id="2", title="Pending", priority=2, status="pending"),
        ]
        ranked = engine.rank_tasks(tasks, limit=5, now=self.now)
        self.assertNotIn("1", [t for t, _ in ranked])

    def test_blocked_subtask_excluded(self):
        tasks = [
            engine.TaskInput(id="1", title="Parent", priority=4, status="pending"),
            engine.TaskInput(
                id="2", title="Subtask", priority=4, status="pending",
                parent_task_id="1", parent_task_status="pending",
            ),
        ]
        ranked = engine.rank_tasks(tasks, limit=5, now=self.now)
        self.assertNotIn("2", [t for t, _ in ranked])

    def test_subtask_included_when_parent_completed(self):
        tasks = [
            engine.TaskInput(
                id="2", title="Subtask", priority=4, status="pending",
                parent_task_id="1", parent_task_status="completed",
            ),
        ]
        ranked = engine.rank_tasks(tasks, limit=5, now=self.now)
        self.assertIn("2", [t for t, _ in ranked])

    def test_limit_respected(self):
        tasks = [
            engine.TaskInput(id=str(i), title=f"Task {i}", priority=2, status="pending")
            for i in range(10)
        ]
        ranked = engine.rank_tasks(tasks, limit=3, now=self.now)
        self.assertEqual(len(ranked), 3)


class SuggestScheduleTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 9, 1, 12, 0, tzinfo=timezone.utc)
        self.date = self.now.date()

    def test_whole_day_free_when_no_busy_blocks(self):
        task = engine.TaskInput(id="1", title="Task", priority=2, status="pending", estimated_hours=1)
        suggestions = engine.suggest_schedule([task], [], self.date)
        self.assertEqual(len(suggestions), 1)
        self.assertEqual(suggestions[0].start_time.hour, 8)

    def test_schedules_around_busy_block(self):
        busy = [engine.BusyBlock(
            start=self.now.replace(hour=8, minute=0),
            end=self.now.replace(hour=9, minute=0),
        )]
        task = engine.TaskInput(id="1", title="Task", priority=2, status="pending", estimated_hours=1)
        suggestions = engine.suggest_schedule([task], busy, self.date)
        self.assertEqual(suggestions[0].start_time.hour, 9)

    def test_no_slot_when_day_full(self):
        busy = [engine.BusyBlock(
            start=self.now.replace(hour=8, minute=0),
            end=self.now.replace(hour=20, minute=0),
        )]
        task = engine.TaskInput(id="1", title="Task", priority=2, status="pending", estimated_hours=1)
        suggestions = engine.suggest_schedule([task], busy, self.date)
        self.assertEqual(suggestions, [])


if __name__ == "__main__":
    unittest.main()
