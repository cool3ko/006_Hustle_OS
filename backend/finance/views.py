from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Sum, Q
from django.utils import timezone
from datetime import timedelta

from .models import Transaction, FinancialGoal
from .serializers import TransactionSerializer, FinancialGoalSerializer


class TransactionViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user)

    @action(detail=False, methods=['get'])
    def summary(self, request):
        qs = self.get_queryset()
        today = timezone.now().date()
        start_of_month = today.replace(day=1)

        total_income = qs.filter(type='income').aggregate(total=Sum('amount'))['total'] or 0
        total_expense = qs.filter(type='expense').aggregate(total=Sum('amount'))['total'] or 0
        month_income = qs.filter(type='income', date__gte=start_of_month).aggregate(total=Sum('amount'))['total'] or 0
        month_expense = qs.filter(type='expense', date__gte=start_of_month).aggregate(total=Sum('amount'))['total'] or 0

        return Response({
            'total_income': float(total_income),
            'total_expense': float(total_expense),
            'net_balance': float(total_income - total_expense),
            'month_income': float(month_income),
            'month_expense': float(month_expense),
            'month_net': float(month_income - month_expense),
        })


class FinancialGoalViewSet(viewsets.ModelViewSet):
    serializer_class = FinancialGoalSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return FinancialGoal.objects.filter(user=self.request.user)
