# Purpose: Register Result and Announcement models in Django admin

from django.contrib import admin
from .models import Result, Announcement

@admin.register(Result)
class ResultAdmin(admin.ModelAdmin):
    list_display = ['student', 'subject', 'classroom', 'marks_obtained', 'grade', 'uploaded_at']
    list_filter  = ['grade', 'classroom']

@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ['title', 'target_role', 'created_by', 'created_at']
