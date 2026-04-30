# Purpose: URL patterns for academic management — classrooms, subjects, enrollments, teacher/student views

from django.urls import path
from .views import (
    AdminClassRoomListCreateView, AdminClassRoomDetailView,
    AdminSubjectListCreateView, AdminSubjectDetailView,
    AdminEnrollView, AdminAssignSubjectView, AdminStatsView,
    TeacherMyClassesView, TeacherMySubjectsView, TeacherClassStudentsView,
    StudentAnnouncementsView, DepartmentListView,
)

urlpatterns = [
    # Admin
    path('admin/classrooms/',          AdminClassRoomListCreateView.as_view(), name='admin-classrooms'),
    path('admin/classrooms/<int:pk>/', AdminClassRoomDetailView.as_view(),     name='admin-classroom-detail'),
    path('admin/subjects/',            AdminSubjectListCreateView.as_view(),   name='admin-subjects'),
    path('admin/subjects/<int:pk>/',   AdminSubjectDetailView.as_view(),       name='admin-subject-detail'),
    path('admin/enroll/',              AdminEnrollView.as_view(),              name='admin-enroll'),
    path('admin/assign-subject/',      AdminAssignSubjectView.as_view(),       name='admin-assign-subject'),
    path('admin/stats/',               AdminStatsView.as_view(),               name='admin-stats'),
    path('admin/departments/',         DepartmentListView.as_view(),           name='admin-departments'),

    # Teacher
    path('teacher/my-classes/',                              TeacherMyClassesView.as_view(),   name='teacher-my-classes'),
    path('teacher/my-subjects/',                             TeacherMySubjectsView.as_view(),  name='teacher-my-subjects'),
    path('teacher/class/<int:classroom_id>/students/',       TeacherClassStudentsView.as_view(), name='teacher-class-students'),

    # Student
    path('student/announcements/', StudentAnnouncementsView.as_view(), name='student-announcements'),
]
