# Purpose: Serializers for results — individual, bulk upload, student summary, class view, announcements

from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Result, Announcement
from academics.models import Subject, ClassRoom

User = get_user_model()


class ResultSerializer(serializers.ModelSerializer):
    """Full result serializer — grade is read-only (auto-calculated)."""
    grade = serializers.CharField(read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_max_marks = serializers.IntegerField(source='subject.max_marks', read_only=True)
    student_name = serializers.SerializerMethodField()
    student_username = serializers.CharField(source='student.username', read_only=True)
    percentage = serializers.SerializerMethodField()

    class Meta:
        model = Result
        fields = [
            'id', 'student', 'student_name', 'student_username',
            'subject', 'subject_name', 'subject_max_marks',
            'classroom', 'marks_obtained', 'grade', 'percentage',
            'remarks', 'uploaded_by', 'uploaded_at', 'updated_at',
        ]
        read_only_fields = ['grade', 'uploaded_at', 'updated_at']

    def get_student_name(self, obj):
        return f"{obj.student.first_name} {obj.student.last_name}".strip() or obj.student.username

    def get_percentage(self, obj):
        return round((float(obj.marks_obtained) / obj.subject.max_marks) * 100, 2)


class ResultUploadSerializer(serializers.Serializer):
    """Used by teacher to bulk-upload results for a classroom."""
    classroom = serializers.IntegerField()
    subject   = serializers.IntegerField()
    results   = serializers.ListField(child=serializers.DictField())

    def validate(self, data):
        try:
            ClassRoom.objects.get(pk=data['classroom'])
        except ClassRoom.DoesNotExist:
            raise serializers.ValidationError('Classroom not found')
        try:
            Subject.objects.get(pk=data['subject'])
        except Subject.DoesNotExist:
            raise serializers.ValidationError('Subject not found')
        return data


class StudentResultSummarySerializer(serializers.Serializer):
    """Aggregated per-subject result summary for one student."""
    subject_name  = serializers.CharField()
    subject_code  = serializers.CharField()
    max_marks     = serializers.IntegerField()
    marks_obtained = serializers.DecimalField(max_digits=5, decimal_places=2)
    grade         = serializers.CharField()
    percentage    = serializers.FloatField()
    remarks       = serializers.CharField()


class ClassResultSerializer(serializers.ModelSerializer):
    """All students' results in a class — for teacher view."""
    student_name = serializers.SerializerMethodField()
    student_username = serializers.CharField(source='student.username', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_max_marks = serializers.IntegerField(source='subject.max_marks', read_only=True)
    percentage = serializers.SerializerMethodField()

    class Meta:
        model = Result
        fields = [
            'id', 'student', 'student_name', 'student_username',
            'subject', 'subject_name', 'subject_max_marks',
            'marks_obtained', 'grade', 'percentage', 'remarks',
        ]

    def get_student_name(self, obj):
        return f"{obj.student.first_name} {obj.student.last_name}".strip() or obj.student.username

    def get_percentage(self, obj):
        return round((float(obj.marks_obtained) / obj.subject.max_marks) * 100, 2)


class AnnouncementSerializer(serializers.ModelSerializer):
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Announcement
        fields = ['id', 'title', 'message', 'created_by', 'created_by_name', 'target_role', 'created_at']

    def get_created_by_name(self, obj):
        return f"{obj.created_by.first_name} {obj.created_by.last_name}".strip() or obj.created_by.username
