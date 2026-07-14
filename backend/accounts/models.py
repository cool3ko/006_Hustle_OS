from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    xp = models.IntegerField(default=0)
    level = models.IntegerField(default=1)
    hustle_score = models.IntegerField(default=0)
    streak_days = models.IntegerField(default=0)
    last_active_date = models.DateField(null=True, blank=True)
    bio = models.TextField(blank=True)
    avatar_color = models.CharField(max_length=20, default='#4a6cf7')

    def __str__(self):
        return f"{self.user.username}'s profile"

    def add_xp(self, amount):
        self.xp += amount
        self.level = 1 + self.xp // 100
        self.hustle_score = self.xp + self.streak_days * 10
        self.save()


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.create(user=instance)


@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    if hasattr(instance, 'profile'):
        instance.profile.save()

