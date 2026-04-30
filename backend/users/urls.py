# Purpose: URL patterns for authentication and user management endpoints

from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    MeView,
    AdminUserListCreateView,
    AdminUserDetailView,
    StudentProfileView,
)

urlpatterns = [
    # Auth endpoints
    path('auth/login/',   TokenObtainPairView.as_view(),  name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(),     name='token_refresh'),
    path('auth/me/',      MeView.as_view(),               name='me'),

    # Admin user management
    path('admin/users/',      AdminUserListCreateView.as_view(), name='admin-users'),
    path('admin/users/<int:pk>/', AdminUserDetailView.as_view(), name='admin-user-detail'),

    # Student profile
    path('student/my-profile/', StudentProfileView.as_view(), name='student-profile'),
]
