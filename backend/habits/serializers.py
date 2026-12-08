from rest_framework import serializers
from .models import Habit, HabitEntry


class HabitEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = HabitEntry
        fields = ['id', 'habit', 'date', 'completed', 'notes', 'created_at']
        read_only_fields = ['created_at']

    def validate_habit(self, habit):
        # Stop users logging entries against someone else's habit
        if habit.user != self.context['request'].user:
            raise serializers.ValidationError("Habit not found.")
        return habit


class HabitSerializer(serializers.ModelSerializer):
    entries = HabitEntrySerializer(many=True, read_only=True)
    today_entry = serializers.SerializerMethodField()

    class Meta:
        model = Habit
        fields = ['id', 'name', 'description', 'frequency', 'color', 'icon',
                  'is_active', 'created_at', 'entries', 'today_entry']
        read_only_fields = ['created_at']

    def get_today_entry(self, obj):
        from django.utils import timezone
        today = timezone.now().date()
        try:
            entry = obj.entries.get(date=today)
            return HabitEntrySerializer(entry).data
        except HabitEntry.DoesNotExist:
            return None

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
