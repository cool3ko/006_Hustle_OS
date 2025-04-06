from django.utils import timezone
from django.db.models import Case, When, F, ExpressionWrapper, FloatField, Q
from datetime import timedelta
from .models import Task

class TaskPrioritizationService:
    """Service for smart task prioritization and recommendations"""
    
    @staticmethod
    def get_recommended_tasks(user, limit=5):
        """
        Get recommended tasks for the user based on:
        1. Due date proximity
        2. Priority level
        3. Estimated time to complete
        4. Dependencies (parent tasks)
        """
        now = timezone.now()
        tomorrow = now + timedelta(days=1)
        
        # Calculate a priority score for each task
        # Lower score = higher priority in results
        tasks = Task.objects.filter(
            user=user,
            status__in=['pending', 'in_progress'],
        ).annotate(
            # Due date factor (higher for closer due dates)
            due_factor=Case(
                # Overdue tasks get highest priority
                When(due_date__lt=now, then=1.0),
                # Due today
                When(due_date__lte=tomorrow, then=2.0),
                # Due within a week
                When(due_date__lte=now + timedelta(days=7), then=4.0),
                # Due within two weeks
                When(due_date__lte=now + timedelta(days=14), then=8.0),
                # Due date exists but further away
                When(due_date__isnull=False, then=12.0),
                # No due date
                default=15.0,
            ),
            # Priority factor
            priority_factor=Case(
                When(priority=4, then=1.0),  # Urgent
                When(priority=3, then=3.0),  # High
                When(priority=2, then=6.0),  # Medium
                When(priority=1, then=10.0), # Low
                default=6.0,
            ),
            # Calculate the final score (lower is better)
            recommendation_score=ExpressionWrapper(
                F('due_factor') * F('priority_factor'),
                output_field=FloatField()
            )
        ).order_by('recommendation_score')
        
        # Filter out tasks that have incomplete parent tasks
        independent_tasks = []
        for task in tasks[:limit*2]:  # Get more than we need to filter
            if task.parent_task is None or task.parent_task.status == 'completed':
                independent_tasks.append(task)
                if len(independent_tasks) >= limit:
                    break
        
        return independent_tasks[:limit]
    
    @staticmethod
    def get_overdue_tasks(user):
        """Get all overdue tasks"""
        now = timezone.now()
        return Task.objects.filter(
            user=user,
            due_date__lt=now,
            status__in=['pending', 'in_progress']
        ).order_by('due_date')
    
    @staticmethod
    def get_suggested_schedule(user, task_id=None):
        """
        Suggest optimal time slots for scheduling tasks based on:
        1. Existing scheduled tasks
        2. Priority of tasks
        3. Estimated duration
        """
        # Implementation would require integration with user's calendar
        # and more complex time slot allocation logic
        pass 