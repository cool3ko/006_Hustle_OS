from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CategoryViewSet, TaskViewSet, ScheduleViewSet,
    TagViewSet, TaskNoteViewSet
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'schedules', ScheduleViewSet, basename='schedule')
router.register(r'tags', TagViewSet, basename='tag')
router.register(r'notes', TaskNoteViewSet, basename='tasknote')

urlpatterns = [
    path('', include(router.urls)),
] 