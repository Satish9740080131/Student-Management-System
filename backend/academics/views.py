# Purpose: Views for academic management — classrooms, subjects, enrollments, assignments, teacher/student views

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import get_user_model
from django.db.models import Count, Avg
from django.utils import timezone

from .models import Department, ClassRoom, Subject, Enrollment, SubjectAssignment
from .serializers import (
    DepartmentSerializer, ClassRoomSerializer, SubjectSerializer,
    EnrollmentSerializer, SubjectAssignmentSerializer,
)
from users.permissions import IsAdmin, IsTeacher, IsStudent, IsAdminOrTeacher
from users.serializers import UserSerializer
from results.models import Result

User = get_user_model()


# ─── Admin: Classrooms ────────────────────────────────────────────────────────

class AdminClassRoomListCreateView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        classrooms = ClassRoom.objects.select_related('department', 'class_teacher').all()
        return Response(ClassRoomSerializer(classrooms, many=True).data)

    def post(self, request):
        serializer = ClassRoomSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminClassRoomDetailView(APIView):
    permission_classes = [IsAdmin]

    def get_object(self, pk):
        try:
            return ClassRoom.objects.get(pk=pk)
        except ClassRoom.DoesNotExist:
            return None

    def get(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({'error': 'Not found'}, status=404)
        return Response(ClassRoomSerializer(obj).data)

    def put(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({'error': 'Not found'}, status=404)
        serializer = ClassRoomSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({'error': 'Not found'}, status=404)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ─── Admin: Subjects ──────────────────────────────────────────────────────────

class AdminSubjectListCreateView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        subjects = Subject.objects.select_related('department').all()
        return Response(SubjectSerializer(subjects, many=True).data)

    def post(self, request):
        serializer = SubjectSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminSubjectDetailView(APIView):
    permission_classes = [IsAdmin]

    def get_object(self, pk):
        try:
            return Subject.objects.get(pk=pk)
        except Subject.DoesNotExist:
            return None

    def put(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({'error': 'Not found'}, status=404)
        serializer = SubjectSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({'error': 'Not found'}, status=404)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ─── Admin: Enrollment ────────────────────────────────────────────────────────

class AdminEnrollView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request):
        serializer = EnrollmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── Admin: Subject Assignment ────────────────────────────────────────────────

class AdminAssignSubjectView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request):
        serializer = SubjectAssignmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── Admin: Stats ─────────────────────────────────────────────────────────────

class AdminStatsView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        total_students   = User.objects.filter(role='student').count()
        total_teachers   = User.objects.filter(role='teacher').count()
        total_subjects   = Subject.objects.count()
        total_classrooms = ClassRoom.objects.count()

        today = timezone.now().date()
        results_uploaded_today = Result.objects.filter(uploaded_at__date=today).count()

        # Pass percentage: students with no F grade across all results
        total_enrolled = Enrollment.objects.values('student').distinct().count()
        if total_enrolled > 0:
            failed_students = Result.objects.filter(grade='F').values('student').distinct().count()
            pass_percentage = round(((total_enrolled - failed_students) / total_enrolled) * 100, 2)
        else:
            pass_percentage = 0.0

        # Top performer: student with highest average marks
        top_performer = {'name': 'N/A', 'average': 0.0}
        top = (
            Result.objects.values('student')
            .annotate(avg=Avg('marks_obtained'))
            .order_by('-avg')
            .first()
        )
        if top:
            try:
                student = User.objects.get(pk=top['student'])
                name = f"{student.first_name} {student.last_name}".strip() or student.username
                top_performer = {'name': name, 'average': round(float(top['avg']), 2)}
            except User.DoesNotExist:
                pass

        return Response({
            'total_students':        total_students,
            'total_teachers':        total_teachers,
            'total_subjects':        total_subjects,
            'total_classrooms':      total_classrooms,
            'results_uploaded_today': results_uploaded_today,
            'pass_percentage':       pass_percentage,
            'top_performer':         top_performer,
        })


# ─── Teacher: My Classes & Subjects ──────────────────────────────────────────

class TeacherMyClassesView(APIView):
    permission_classes = [IsTeacher]

    def get(self, request):
        assignments = SubjectAssignment.objects.filter(teacher=request.user).select_related('classroom')
        classroom_ids = assignments.values_list('classroom_id', flat=True).distinct()
        classrooms = ClassRoom.objects.filter(id__in=classroom_ids).select_related('department')
        return Response(ClassRoomSerializer(classrooms, many=True).data)


class TeacherMySubjectsView(APIView):
    permission_classes = [IsTeacher]

    def get(self, request):
        classroom_id = request.query_params.get('classroom_id')
        assignments = SubjectAssignment.objects.filter(teacher=request.user).select_related('subject')
        if classroom_id:
            assignments = assignments.filter(classroom_id=classroom_id)
        subjects = [a.subject for a in assignments]
        return Response(SubjectSerializer(subjects, many=True).data)


class TeacherClassStudentsView(APIView):
    permission_classes = [IsTeacher]

    def get(self, request, classroom_id):
        enrollments = Enrollment.objects.filter(classroom_id=classroom_id).select_related('student')
        serializer = EnrollmentSerializer(enrollments, many=True)
        return Response(serializer.data)


# ─── Student: Announcements ───────────────────────────────────────────────────

class StudentAnnouncementsView(APIView):
    permission_classes = [IsStudent]

    def get(self, request):
        from results.models import Announcement
        from results.serializers import AnnouncementSerializer
        announcements = Announcement.objects.filter(
            target_role__in=['all', 'student']
        ).order_by('-created_at')
        return Response(AnnouncementSerializer(announcements, many=True).data)


# ─── Departments (public for dropdowns) ──────────────────────────────────────

class DepartmentListView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        return Response(DepartmentSerializer(Department.objects.all(), many=True).data)

    def post(self, request):
        serializer = DepartmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=400)
