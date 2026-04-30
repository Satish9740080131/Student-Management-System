# Purpose: Views for result management — upload, update, student view, class view, PDF report

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.http import FileResponse
from django.contrib.auth import get_user_model

from .models import Result, Announcement
from .serializers import (
    ResultSerializer, ResultUploadSerializer,
    ClassResultSerializer, AnnouncementSerializer,
)
from .pdf_utils import generate_report_card
from academics.models import Subject, ClassRoom, Enrollment, SubjectAssignment
from users.permissions import IsTeacher, IsStudent, IsAdminOrTeacher

User = get_user_model()


# ─── Teacher: Upload Results ──────────────────────────────────────────────────

class TeacherResultUploadView(APIView):
    """Teacher bulk-uploads results for a classroom + subject."""
    permission_classes = [IsTeacher]

    def post(self, request):
        serializer = ResultUploadSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        classroom_id = serializer.validated_data['classroom']
        subject_id   = serializer.validated_data['subject']
        results_data = serializer.validated_data['results']

        classroom = ClassRoom.objects.get(pk=classroom_id)
        subject   = Subject.objects.get(pk=subject_id)

        created = []
        errors  = []
        for item in results_data:
            student_id     = item.get('student')
            marks_obtained = item.get('marks_obtained')
            remarks        = item.get('remarks', '')

            if not student_id or marks_obtained is None:
                errors.append({'student': student_id, 'error': 'Missing fields'})
                continue

            try:
                result, _ = Result.objects.update_or_create(
                    student_id=student_id,
                    subject=subject,
                    classroom=classroom,
                    defaults={
                        'marks_obtained': marks_obtained,
                        'remarks': remarks,
                        'uploaded_by': request.user,
                    },
                )
                created.append(ResultSerializer(result).data)
            except Exception as e:
                errors.append({'student': student_id, 'error': str(e)})

        return Response({'created': created, 'errors': errors}, status=status.HTTP_201_CREATED)


class TeacherResultUpdateView(APIView):
    """Teacher updates a single result."""
    permission_classes = [IsTeacher]

    def patch(self, request, pk):
        try:
            result = Result.objects.get(pk=pk)
        except Result.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ResultSerializer(result, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TeacherClassResultsView(APIView):
    """Teacher views all results for a classroom."""
    permission_classes = [IsTeacher]

    def get(self, request, classroom_id):
        results = Result.objects.filter(classroom_id=classroom_id).select_related(
            'student', 'subject', 'classroom'
        )
        return Response(ClassResultSerializer(results, many=True).data)


# ─── Student: My Results ──────────────────────────────────────────────────────

class StudentMyResultsView(APIView):
    """Student views all their results across all classrooms."""
    permission_classes = [IsStudent]

    def get(self, request):
        results = Result.objects.filter(student=request.user).select_related('subject', 'classroom')
        # Group by classroom
        classrooms = {}
        for r in results:
            cid = r.classroom_id
            if cid not in classrooms:
                classrooms[cid] = {
                    'classroom_id':   cid,
                    'classroom_name': r.classroom.name,
                    'semester':       r.classroom.semester,
                    'academic_year':  r.classroom.academic_year,
                    'results':        [],
                }
            classrooms[cid]['results'].append(ResultSerializer(r).data)
        return Response(list(classrooms.values()))


class StudentClassroomResultsView(APIView):
    """Student views results for a specific classroom."""
    permission_classes = [IsStudent]

    def get(self, request, classroom_id):
        results = Result.objects.filter(
            student=request.user, classroom_id=classroom_id
        ).select_related('subject', 'classroom')
        return Response(ResultSerializer(results, many=True).data)


# ─── PDF Report ───────────────────────────────────────────────────────────────

class ResultPDFView(APIView):
    """Generate and serve a PDF report card for a student in a classroom."""
    permission_classes = [IsAdminOrTeacher]

    def get(self, request, student_id, classroom_id):
        try:
            student   = User.objects.get(pk=student_id, role='student')
            classroom = ClassRoom.objects.select_related('department').get(pk=classroom_id)
        except (User.DoesNotExist, ClassRoom.DoesNotExist):
            return Response({'error': 'Student or classroom not found'}, status=404)

        results = Result.objects.filter(
            student=student, classroom=classroom
        ).select_related('subject')

        if not results.exists():
            return Response({'error': 'No results found'}, status=404)

        buffer = generate_report_card(student, classroom, results)
        filename = f"report_{student.username}_{classroom.name.replace(' ', '_')}.pdf"
        return FileResponse(
            buffer,
            as_attachment=True,
            filename=filename,
            content_type='application/pdf',
        )
