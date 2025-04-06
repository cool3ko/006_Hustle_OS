from rest_framework import serializers
from .models import Category, Task, Schedule, Tag, TaskNote
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']
        
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'color']
        
    def create(self, validated_data):
        # Automatically assign current user
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)

class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ['id', 'name']
        
    def create(self, validated_data):
        # Automatically assign current user
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)

class TaskNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = TaskNote
        fields = ['id', 'content', 'created_at', 'updated_at']

class ScheduleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Schedule
        fields = ['id', 'start_time', 'end_time', 'repeat', 'repeat_until', 'all_day', 'reminder']

class SubtaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ['id', 'title', 'status', 'priority', 'due_date', 'estimated_hours']

class TaskSerializer(serializers.ModelSerializer):
    category_name = serializers.ReadOnlyField(source='category.name')
    category_color = serializers.ReadOnlyField(source='category.color')
    tags = TagSerializer(many=True, read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    subtasks = SubtaskSerializer(many=True, read_only=True)
    
    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'status', 'priority', 
            'due_date', 'estimated_hours', 'completed_at', 
            'created_at', 'updated_at', 'category', 'category_name',
            'category_color', 'tags', 'is_overdue', 'parent_task',
            'subtasks'
        ]
        read_only_fields = ['created_at', 'updated_at', 'completed_at']
        
    def create(self, validated_data):
        # Automatically assign current user
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)

class TaskDetailSerializer(TaskSerializer):
    notes = TaskNoteSerializer(many=True, read_only=True)
    schedules = ScheduleSerializer(many=True, read_only=True)
    
    class Meta(TaskSerializer.Meta):
        fields = TaskSerializer.Meta.fields + ['notes', 'schedules'] 