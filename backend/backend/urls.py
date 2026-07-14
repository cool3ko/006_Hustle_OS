from django.contrib import admin
from django.http import JsonResponse
from django.urls import path, include


def health(request):
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', health),
    path('api/accounts/', include('accounts.urls')),
    path('api/tasks/', include('task.urls')),
    path('api/habits/', include('habits.urls')),
    path('api/finance/', include('finance.urls')),
]
