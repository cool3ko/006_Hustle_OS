from rest_framework import serializers
from accounts.models import User

class userSearializers(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = '__all__'