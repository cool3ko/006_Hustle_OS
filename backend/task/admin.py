from django.contrib import admin
from .models import Category, Task, Schedule, Tag, TaskNote

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'color', 'user')
    list_filter = ('user',)
    search_fields = ('name',)

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'status', 'priority', 'due_date', 'user', 'category')
    list_filter = ('status', 'priority', 'category', 'user')
    search_fields = ('title', 'description')
    date_hierarchy = 'due_date'

@admin.register(Schedule)
class ScheduleAdmin(admin.ModelAdmin):
    list_display = ('task', 'start_time', 'end_time', 'repeat', 'all_day')
    list_filter = ('repeat', 'all_day')
    search_fields = ('task__title',)
    date_hierarchy = 'start_time'

@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ('name', 'user')
    list_filter = ('user',)
    search_fields = ('name',)

@admin.register(TaskNote)
class TaskNoteAdmin(admin.ModelAdmin):
    list_display = ('task', 'created_at', 'updated_at')
    search_fields = ('content', 'task__title')
    date_hierarchy = 'created_at'
