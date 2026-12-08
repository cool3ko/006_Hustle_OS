import os
import subprocess
import sys
import time as time_module
from datetime import timedelta
from pathlib import Path

from django.contrib.auth.models import User
from django.test import TestCase, override_settings
from django.utils import timezone

from .models import Task
from .services import TaskPrioritizationService
from .task_engine_client import client as task_engine_client

TASK_ENGINE_DIR = Path(__file__).resolve().parents[2] / "task-engine"


class TaskPrioritizationFallbackTests(TestCase):
    """
    task-engine isn't running during the Django test suite, so these prove
    the local fallback (used whenever the microservice is unreachable) still
    produces the correct ordering — the same coverage the old in-process
    algorithm had before the migration.
    """

    def setUp(self):
        self.user = User.objects.create_user(username="tester", password="pw")
        self.now = timezone.now()

    def test_overdue_urgent_task_ranks_first(self):
        Task.objects.create(
            user=self.user, title="Low, due later", priority=1,
            due_date=self.now + timedelta(days=10),
        )
        urgent = Task.objects.create(
            user=self.user, title="Overdue urgent", priority=4,
            due_date=self.now - timedelta(days=1),
        )

        ranked = TaskPrioritizationService.get_recommended_tasks(self.user, limit=5)

        self.assertEqual(ranked[0].id, urgent.id)

    def test_blocked_subtask_excluded_from_recommendations(self):
        parent = Task.objects.create(user=self.user, title="Parent", priority=4, status="pending")
        Task.objects.create(
            user=self.user, title="Subtask", priority=4, parent_task=parent, status="pending",
        )

        ranked = TaskPrioritizationService.get_recommended_tasks(self.user, limit=5)

        self.assertNotIn("Subtask", [t.title for t in ranked])


@override_settings()
class TaskEngineIntegrationTests(TestCase):
    """
    Spins up the real task-engine microservice as a subprocess and checks
    that Django actually delegates to it over gRPC (rather than only ever
    exercising the local fallback).
    """

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        venv_python = TASK_ENGINE_DIR / "venv" / "bin" / "python"
        if not venv_python.exists():
            cls.process = None
            return

        env = os.environ.copy()
        env["GRPC_PORT"] = "50071"
        env["REST_PORT"] = "8091"
        cls.process = subprocess.Popen(
            [str(venv_python), "main.py"],
            cwd=str(TASK_ENGINE_DIR),
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        cls._addr = "localhost:50071"

        import grpc
        channel = grpc.insecure_channel(cls._addr)
        try:
            grpc.channel_ready_future(channel).result(timeout=10)
        except grpc.FutureTimeoutError:
            cls.process.terminate()
            cls.process = None

    @classmethod
    def tearDownClass(cls):
        if cls.process is not None:
            cls.process.terminate()
            cls.process.wait(timeout=5)
        super().tearDownClass()

    def setUp(self):
        if self.process is None:
            self.skipTest("task-engine microservice not available (venv missing or failed to start)")
        self._original_addr = task_engine_client.TASK_ENGINE_GRPC_ADDR
        task_engine_client.TASK_ENGINE_GRPC_ADDR = self._addr
        self.user = User.objects.create_user(username="tester2", password="pw")
        self.now = timezone.now()

    def tearDown(self):
        task_engine_client.TASK_ENGINE_GRPC_ADDR = self._original_addr

    def test_recommendations_delegated_to_microservice(self):
        Task.objects.create(
            user=self.user, title="Low, due later", priority=1,
            due_date=self.now + timedelta(days=10),
        )
        urgent = Task.objects.create(
            user=self.user, title="Overdue urgent", priority=4,
            due_date=self.now - timedelta(days=1),
        )

        ranked_ids = task_engine_client.rank(
            list(Task.objects.filter(user=self.user)), limit=5
        )

        self.assertEqual(ranked_ids[0], str(urgent.id))
