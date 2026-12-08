from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from .models import Habit


class HabitEntryAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user('alice', password='pw-123456')
        self.other = User.objects.create_user('bob', password='pw-123456')
        self.habit = Habit.objects.create(user=self.user, name='Run')
        self.client.force_authenticate(self.user)

    def test_create_entry(self):
        res = self.client.post('/api/habits/entries/',
                               {'habit': self.habit.id, 'date': '2026-12-01', 'completed': True})
        self.assertEqual(res.status_code, 201)
        self.assertEqual(self.habit.entries.count(), 1)

    def test_duplicate_date_is_rejected_not_a_crash(self):
        data = {'habit': self.habit.id, 'date': '2026-12-01'}
        self.client.post('/api/habits/entries/', data)
        res = self.client.post('/api/habits/entries/', data)
        self.assertEqual(res.status_code, 400)

    def test_cannot_log_against_another_users_habit(self):
        theirs = Habit.objects.create(user=self.other, name='Swim')
        res = self.client.post('/api/habits/entries/', {'habit': theirs.id, 'date': '2026-12-01'})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(theirs.entries.count(), 0)

    def test_toggle_today(self):
        res = self.client.post(f'/api/habits/habits/{self.habit.id}/toggle_today/')
        self.assertEqual(res.status_code, 200)
        self.assertTrue(self.habit.entries.get().completed)
