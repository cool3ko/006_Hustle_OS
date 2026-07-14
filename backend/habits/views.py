from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone

from .models import Habit, HabitEntry
from .serializers import HabitSerializer, HabitEntrySerializer


class HabitViewSet(viewsets.ModelViewSet):
    serializer_class = HabitSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Habit.objects.filter(user=self.request.user, is_active=True)

    @action(detail=True, methods=['post'])
    def toggle_today(self, request, pk=None):
        habit = self.get_object()
        today = timezone.now().date()
        entry, created = HabitEntry.objects.get_or_create(habit=habit, date=today)
        entry.completed = not entry.completed
        entry.save()

        if entry.completed:
            request.user.profile.add_xp(10)

        return Response(HabitEntrySerializer(entry).data)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        habits = self.get_queryset()
        today = timezone.now().date()
        completed_today = HabitEntry.objects.filter(
            habit__in=habits, date=today, completed=True
        ).count()
        return Response({
            'total_habits': habits.count(),
            'completed_today': completed_today,
        })


class HabitEntryViewSet(viewsets.ModelViewSet):
    serializer_class = HabitEntrySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return HabitEntry.objects.filter(habit__user=self.request.user)
