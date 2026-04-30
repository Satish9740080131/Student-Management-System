# Purpose: Result and Announcement models — stores student marks with auto-calculated grades

from django.db import models
from django.conf import settings
from academics.models import Subject, ClassRoom


class Result(models.Model):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='results',
        limit_choices_to={'role': 'student'},
    )
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='results')
    classroom = models.ForeignKey(ClassRoom, on_delete=models.CASCADE, related_name='results')
    marks_obtained = models.DecimalField(max_digits=5, decimal_places=2)
    grade = models.CharField(max_length=2, blank=True)   # auto-calculated on save
    remarks = models.CharField(max_length=200, blank=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='uploaded_results',
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('student', 'subject', 'classroom')

    def calculate_grade(self):
        percentage = (float(self.marks_obtained) / self.subject.max_marks) * 100
        if percentage >= 90: return 'O'
        if percentage >= 80: return 'A+'
        if percentage >= 70: return 'A'
        if percentage >= 60: return 'B+'
        if percentage >= 50: return 'B'
        if percentage >= 40: return 'C'
        return 'F'

    def save(self, *args, **kwargs):
        self.grade = self.calculate_grade()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.student.username} | {self.subject.name} | {self.grade}"


class Announcement(models.Model):
    title      = models.CharField(max_length=200)
    message    = models.TextField()
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    target_role = models.CharField(
        max_length=10,
        choices=[('all', 'All'), ('student', 'Student'), ('teacher', 'Teacher')],
        default='all',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
