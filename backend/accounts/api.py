from accounts.models import User

from rest_framework import viewsets, permissions
from .serializers import userSearializers

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    permissions_classes = {
        permissions.AllowAny
    }
    serializer_class = userSearializers
    # This allows all users to access the API, you can change this to restrict access
    # permissions_classes = [permissions.IsAuthenticated]  # Uncomment to restrict access to authenticated users