from django.contrib import admin
from .models import Transaction, FinancialGoal

admin.site.register(Transaction)
admin.site.register(FinancialGoal)
