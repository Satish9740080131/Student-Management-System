# Purpose: Academic structure models — Department, ClassRoom, Subject, Enrollment, SubjectAssignment

from django.db import models
from django.conf import settings


class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=10, unique=True)

    def __str__(self):
        return f"{self.name} ({self.code})"


class ClassRoom(models.Model):
    name          = models.CharField(max_length=50)   # e.g. "BCA 3rd Sem A"
    department    = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='classrooms')
    semester      = models.PositiveSmallIntegerField()
    academic_year = models.CharField(max_length=9)    # e.g. "2024-2025"
    class_teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='class_teacher_of',
        limit_choices_to={'role': 'teacher'},
    )

    def __str__(self):
        return f"{self.name} ({self.academic_year})"


class Subject(models.Model):
    name       = models.CharField(max_length=100)
    code       = models.CharField(max_length=20, unique=True)
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='subjects')
    max_marks  = models.PositiveIntegerField(default=100)
    credits    = models.PositiveSmallIntegerField(default=4)

    def __str__(self):
        return f"{self.name} ({self.code})"


class Enrollment(models.Model):
    student   = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='enrollments',
        limit_choices_to={'role': 'student'},
    )
    classroom = models.ForeignKey(ClassRoom, on_delete=models.CASCADE, related_name='enrollments')
    joined_on = models.DateField(auto_now_add=True)

    class Meta:
        unique_together = ('student', 'classroom')

    def __str__(self):
        return f"{self.student.username} → {self.classroom.name}"


class SubjectAssignment(models.Model):
    teacher   = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='subject_assignments',
        limit_choices_to={'role': 'teacher'},
    )
    subject   = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='assignments')
    classroom = models.ForeignKey(ClassRoom, on_delete=models.CASCADE, related_name='subject_assignments')

    class Meta:
        unique_together = ('subject', 'classroom')

    def __str__(self):
        return f"{self.teacher.username} teaches {self.subject.name} in {self.classroom.name}"
