from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TransactionViewSet, FinancialGoalViewSet

router = DefaultRouter()
router.register(r'transactions', TransactionViewSet, basename='transaction')
router.register(r'goals', FinancialGoalViewSet, basename='financialgoal')

urlpatterns = [
    path('', include(router.urls)),
]
