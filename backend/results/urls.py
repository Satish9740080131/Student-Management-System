# Purpose: URL patterns for result management — upload, update, student/teacher views, PDF report

from django.urls import path
from .views import (
    TeacherResultUploadView, TeacherResultUpdateView, TeacherClassResultsView,
    StudentMyResultsView, StudentClassroomResultsView, ResultPDFView,
)

urlpatterns = [
    # Teacher
    path('teacher/results/upload/',              TeacherResultUploadView.as_view(),  name='teacher-results-upload'),
    path('teacher/results/update/<int:pk>/',     TeacherResultUpdateView.as_view(),  name='teacher-results-update'),
    path('teacher/class/<int:classroom_id>/results/', TeacherClassResultsView.as_view(), name='teacher-class-results'),

    # Student
    path('student/my-results/',                          StudentMyResultsView.as_view(),       name='student-my-results'),
    path('student/my-results/<int:classroom_id>/',       StudentClassroomResultsView.as_view(), name='student-classroom-results'),

    # PDF
    path('results/report/pdf/<int:student_id>/<int:classroom_id>/', ResultPDFView.as_view(), name='result-pdf'),
]
