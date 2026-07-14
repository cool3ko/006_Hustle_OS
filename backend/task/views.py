from django.shortcuts import render
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.db.models import Q
from datetime import timedelta

from .models import Category, Task, Schedule, Tag, TaskNote
from .serializers import (
    CategorySerializer, TaskSerializer, TaskDetailSerializer,
    ScheduleSerializer, TagSerializer, TaskNoteSerializer
)
from .services import TaskPrioritizationService

# Create your views here.

class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Category.objects.filter(user=self.request.user)

class TagViewSet(viewsets.ModelViewSet):
    serializer_class = TagSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Tag.objects.filter(user=self.request.user)

class TaskViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description']
    ordering_fields = ['priority', 'due_date', 'created_at']
    ordering = ['-priority', 'due_date']
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return TaskDetailSerializer
        return TaskSerializer
    
    def get_queryset(self):
        queryset = Task.objects.filter(user=self.request.user)
        
        # Filter by status if provided
        status = self.request.query_params.get('status', None)
        if status is not None:
            queryset = queryset.filter(status=status)
            
        # Filter by category if provided
        category = self.request.query_params.get('category', None)
        if category is not None:
            queryset = queryset.filter(category__id=category)
            
        # Filter by tag if provided
        tag = self.request.query_params.get('tag', None)
        if tag is not None:
            queryset = queryset.filter(tags__id=tag)
        
        # Filter by parent task (or top-level tasks)
        parent = self.request.query_params.get('parent', None)
        if parent == 'null':
            queryset = queryset.filter(parent_task__isnull=True)
        elif parent is not None:
            queryset = queryset.filter(parent_task__id=parent)
            
        # Due date filtering
        due_date_filter = self.request.query_params.get('due', None)
        if due_date_filter == 'today':
            today = timezone.now().date()
            queryset = queryset.filter(due_date__date=today)
        elif due_date_filter == 'overdue':
            now = timezone.now()
            queryset = queryset.filter(
                Q(due_date__lt=now) & ~Q(status='completed')
            )
        elif due_date_filter == 'week':
            today = timezone.now().date()
            end_of_week = today + timedelta(days=7)
            queryset = queryset.filter(
                Q(due_date__date__gte=today) & 
                Q(due_date__date__lte=end_of_week)
            )
            
        return queryset
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        task = self.get_object()
        if task.status != 'completed':
            task.mark_completed()
            if hasattr(request.user, 'profile'):
                xp_gain = 20 if task.priority >= 3 else 10
                request.user.profile.add_xp(xp_gain)
        serializer = self.get_serializer(task)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def add_tag(self, request, pk=None):
        task = self.get_object()
        tag_id = request.data.get('tag_id')
        
        try:
            tag = Tag.objects.get(id=tag_id, user=request.user)
            task.tags.add(tag)
            return Response({'status': 'tag added'})
        except Tag.DoesNotExist:
            return Response(
                {'error': 'Tag not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['post'])
    def remove_tag(self, request, pk=None):
        task = self.get_object()
        tag_id = request.data.get('tag_id')
        
        try:
            tag = Tag.objects.get(id=tag_id, user=request.user)
            task.tags.remove(tag)
            return Response({'status': 'tag removed'})
        except Tag.DoesNotExist:
            return Response(
                {'error': 'Tag not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=False, methods=['get'])
    def recommended(self, request):
        """Get smart task recommendations"""
        limit = int(request.query_params.get('limit', 5))
        tasks = TaskPrioritizationService.get_recommended_tasks(
            user=request.user,
            limit=limit
        )
        serializer = self.get_serializer(tasks, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def overdue(self, request):
        """Get all overdue tasks"""
        tasks = TaskPrioritizationService.get_overdue_tasks(request.user)
        serializer = self.get_serializer(tasks, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Get task statistics"""
        today = timezone.now().date()
        start_of_week = today - timedelta(days=today.weekday())
        
        # Total stats
        total_tasks = Task.objects.filter(user=request.user).count()
        completed_tasks = Task.objects.filter(
            user=request.user, 
            status='completed'
        ).count()
        
        # Tasks by status
        pending_tasks = Task.objects.filter(
            user=request.user, 
            status='pending'
        ).count()
        in_progress_tasks = Task.objects.filter(
            user=request.user, 
            status='in_progress'
        ).count()
        
        # Tasks by due date
        due_today = Task.objects.filter(
            user=request.user,
            due_date__date=today,
            status__in=['pending', 'in_progress']
        ).count()
        
        overdue = Task.objects.filter(
            user=request.user,
            due_date__lt=timezone.now(),
            status__in=['pending', 'in_progress']
        ).count()
        
        # Tasks completed this week
        completed_this_week = Task.objects.filter(
            user=request.user,
            status='completed',
            completed_at__date__gte=start_of_week
        ).count()
        
        return Response({
            'total_tasks': total_tasks,
            'completed_tasks': completed_tasks,
            'completion_rate': round(completed_tasks / total_tasks * 100, 1) if total_tasks > 0 else 0,
            'pending_tasks': pending_tasks,
            'in_progress_tasks': in_progress_tasks,
            'due_today': due_today,
            'overdue': overdue,
            'completed_this_week': completed_this_week
        })

class ScheduleViewSet(viewsets.ModelViewSet):
    serializer_class = ScheduleSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Schedule.objects.filter(task__user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def calendar(self, request):
        """Get all schedules formatted for the calendar view"""
        start_param = request.query_params.get('start')
        end_param = request.query_params.get('end')
        
        schedules = self.get_queryset()
        
        # Filter by date range if provided
        if start_param:
            try:
                start_date = timezone.datetime.fromisoformat(start_param)
                schedules = schedules.filter(start_time__gte=start_date)
            except (ValueError, TypeError):
                pass
                
        if end_param:
            try:
                end_date = timezone.datetime.fromisoformat(end_param)
                schedules = schedules.filter(end_time__lte=end_date)
            except (ValueError, TypeError):
                pass
        
        serializer = self.get_serializer(schedules, many=True)
        return Response(serializer.data)
        
    @action(detail=False, methods=['get'])
    def smart_schedule(self, request):
        """
        Get AI-generated schedule suggestions.
        Query params:
        - date: The date to schedule for (YYYY-MM-DD)
        - task_id: Optional specific task to schedule
        """
        date_param = request.query_params.get('date')
        task_id = request.query_params.get('task_id')
        
        # Get suggested schedules from the service
        suggested_schedules = TaskPrioritizationService.get_suggested_schedule(
            user=request.user,
            date=date_param,
            task_id=task_id
        )
        
        # Convert to serializer-friendly format
        schedule_data = []
        for suggestion in suggested_schedules:
            schedule_data.append({
                'task': suggestion['task'].id,
                'start_time': suggestion['start_time'].isoformat(),
                'end_time': suggestion['end_time'].isoformat(),
                'all_day': False,
                'repeat': 'none',
                'task_details': {
                    'id': suggestion['task'].id,
                    'title': suggestion['task'].title,
                    'priority': suggestion['task'].priority,
                    'status': suggestion['task'].status,
                    'estimated_hours': suggestion['task'].estimated_hours
                }
            })
            
        return Response(schedule_data)

class TaskNoteViewSet(viewsets.ModelViewSet):
    serializer_class = TaskNoteSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return TaskNote.objects.filter(task__user=self.request.user)
    
    def perform_create(self, serializer):
        task_id = self.request.data.get('task')
        task = Task.objects.get(id=task_id, user=self.request.user)
        serializer.save(task=task)
