from django.utils import timezone
from django.db.models import Case, When, F, ExpressionWrapper, FloatField, Q
from datetime import timedelta, datetime, time
from .models import Task, Schedule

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
    def get_suggested_schedule(user, date=None, task_id=None):
        """
        Suggest optimal time slots for scheduling tasks based on:
        1. Existing scheduled tasks
        2. Priority of tasks
        3. Estimated duration
        4. User's typical working hours

        Returns a list of suggested schedules with start and end times
        """
        if date is None:
            date = timezone.now().date()
        else:
            if isinstance(date, str):
                date = datetime.strptime(date, '%Y-%m-%d').date()
        
        # Default working hours (8 AM to 8 PM)
        work_start = time(8, 0)  # 8:00 AM
        work_end = time(20, 0)   # 8:00 PM
        
        # Get existing schedules for the day
        existing_schedules = Schedule.objects.filter(
            task__user=user,
            start_time__date=date
        ).order_by('start_time')
        
        # Convert to list of busy time blocks
        busy_blocks = []
        for schedule in existing_schedules:
            busy_blocks.append({
                'start': schedule.start_time,
                'end': schedule.end_time,
                'task_id': schedule.task.id
            })
        
        # If specific task_id is provided, get that task
        tasks_to_schedule = []
        if task_id:
            try:
                task = Task.objects.get(id=task_id, user=user)
                tasks_to_schedule = [task]
            except Task.DoesNotExist:
                return []
        else:
            # Otherwise, get top priority unscheduled tasks
            recommended_tasks = TaskPrioritizationService.get_recommended_tasks(user, limit=5)
            # Filter out tasks that are already scheduled for today
            scheduled_task_ids = existing_schedules.values_list('task_id', flat=True)
            tasks_to_schedule = [t for t in recommended_tasks if t.id not in scheduled_task_ids]
        
        # Create a list of free time slots
        free_slots = []
        
        # Start with the whole working day
        start_dt = datetime.combine(date, work_start)
        start_dt = timezone.make_aware(start_dt)
        end_dt = datetime.combine(date, work_end)
        end_dt = timezone.make_aware(end_dt)
        
        if not busy_blocks:
            # If no busy blocks, the whole day is free
            free_slots.append({
                'start': start_dt,
                'end': end_dt
            })
        else:
            # Sort busy blocks by start time
            busy_blocks.sort(key=lambda x: x['start'])
            
            # Check if there's free time before the first busy block
            if busy_blocks[0]['start'] > start_dt:
                free_slots.append({
                    'start': start_dt, 
                    'end': busy_blocks[0]['start']
                })
            
            # Find gaps between busy blocks
            for i in range(len(busy_blocks) - 1):
                if busy_blocks[i]['end'] < busy_blocks[i+1]['start']:
                    free_slots.append({
                        'start': busy_blocks[i]['end'],
                        'end': busy_blocks[i+1]['start']
                    })
            
            # Check if there's free time after the last busy block
            if busy_blocks[-1]['end'] < end_dt:
                free_slots.append({
                    'start': busy_blocks[-1]['end'],
                    'end': end_dt
                })
        
        # Create suggested schedules
        suggested_schedules = []
        
        for task in tasks_to_schedule:
            # Determine how much time we need
            est_duration = task.estimated_hours or 1  # Default to 1 hour if not specified
            duration_minutes = int(est_duration * 60)
            
            # Find a suitable free slot
            for slot in free_slots:
                slot_duration = (slot['end'] - slot['start']).total_seconds() / 60
                
                if slot_duration >= duration_minutes:
                    # Found a suitable slot
                    end_time = slot['start'] + timedelta(minutes=duration_minutes)
                    
                    # Create the suggested schedule
                    suggested_schedules.append({
                        'task': task,
                        'start_time': slot['start'],
                        'end_time': end_time
                    })
                    
                    # Update the free slot
                    slot['start'] = end_time
                    
                    # Break to move to the next task
                    break
        
        return suggested_schedules 