# Purpose: Management command to seed the database with demo users, departments, classrooms, subjects, and results

import random
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from academics.models import Department, ClassRoom, Subject, Enrollment, SubjectAssignment
from results.models import Result, Announcement

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed the database with demo data for testing'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding database...')

        # ── Admin ─────────────────────────────────────────────────────────────
        admin, created = User.objects.get_or_create(username='admin')
        admin.set_password('admin123')
        admin.role       = 'admin'
        admin.first_name = 'Admin'
        admin.last_name  = 'User'
        admin.email      = 'admin@sms.com'
        admin.is_staff   = True
        admin.is_superuser = True
        admin.save()
        self.stdout.write(f'  {"Created" if created else "Updated"} admin')

        # ── Teachers ──────────────────────────────────────────────────────────
        teachers = []
        teacher_data = [
            ('teacher1', 'Alice',  'Smith',  'alice@sms.com'),
            ('teacher2', 'Bob',    'Johnson','bob@sms.com'),
        ]
        for username, first, last, email in teacher_data:
            t, created = User.objects.get_or_create(username=username)
            t.set_password('teach123')
            t.role       = 'teacher'
            t.first_name = first
            t.last_name  = last
            t.email      = email
            t.save()
            teachers.append(t)
            self.stdout.write(f'  {"Created" if created else "Updated"} {username}')

        # ── Students ──────────────────────────────────────────────────────────
        students = []
        student_data = [
            ('student1', 'Rahul',   'Sharma',  'rahul@sms.com'),
            ('student2', 'Priya',   'Patel',   'priya@sms.com'),
            ('student3', 'Amit',    'Kumar',   'amit@sms.com'),
            ('student4', 'Sneha',   'Gupta',   'sneha@sms.com'),
            ('student5', 'Vikram',  'Singh',   'vikram@sms.com'),
            ('student6', 'Anjali',  'Verma',   'anjali@sms.com'),
        ]
        for username, first, last, email in student_data:
            s, created = User.objects.get_or_create(username=username)
            s.set_password('stud123')
            s.role       = 'student'
            s.first_name = first
            s.last_name  = last
            s.email      = email
            s.save()
            students.append(s)
            self.stdout.write(f'  {"Created" if created else "Updated"} {username}')

        # ── Department ────────────────────────────────────────────────────────
        dept, _ = Department.objects.get_or_create(name='BCA', defaults={'code': 'BCA'})
        self.stdout.write('  Department: BCA')

        # ── Classrooms ────────────────────────────────────────────────────────
        cr_a, _ = ClassRoom.objects.get_or_create(
            name='BCA Sem 3 A',
            defaults={
                'department':    dept,
                'semester':      3,
                'academic_year': '2024-2025',
                'class_teacher': teachers[0],
            },
        )
        cr_b, _ = ClassRoom.objects.get_or_create(
            name='BCA Sem 3 B',
            defaults={
                'department':    dept,
                'semester':      3,
                'academic_year': '2024-2025',
                'class_teacher': teachers[1],
            },
        )
        self.stdout.write('  Classrooms: BCA Sem 3 A, BCA Sem 3 B')

        # ── Subjects ──────────────────────────────────────────────────────────
        subject_data = [
            ('Python Programming', 'PY301'),
            ('Database Management Systems', 'DBMS301'),
            ('Web Development', 'WD301'),
            ('Data Structures', 'DS301'),
        ]
        subjects = []
        for name, code in subject_data:
            subj, _ = Subject.objects.get_or_create(
                code=code,
                defaults={'name': name, 'department': dept, 'max_marks': 100, 'credits': 4},
            )
            subjects.append(subj)
        self.stdout.write(f'  Subjects: {", ".join(s.name for s in subjects)}')

        # ── Enroll students ───────────────────────────────────────────────────
        for i, student in enumerate(students):
            classroom = cr_a if i < 3 else cr_b
            Enrollment.objects.get_or_create(student=student, classroom=classroom)
        self.stdout.write('  Enrolled 3 students in each classroom')

        # ── Assign subjects to teachers ───────────────────────────────────────
        # teacher1 teaches Python + DBMS in both classrooms
        # teacher2 teaches Web Dev + Data Structures in both classrooms
        for classroom in [cr_a, cr_b]:
            for subj in subjects[:2]:
                SubjectAssignment.objects.get_or_create(
                    subject=subj, classroom=classroom,
                    defaults={'teacher': teachers[0]},
                )
            for subj in subjects[2:]:
                SubjectAssignment.objects.get_or_create(
                    subject=subj, classroom=classroom,
                    defaults={'teacher': teachers[1]},
                )
        self.stdout.write('  Subject assignments created')

        # ── Generate random results ───────────────────────────────────────────
        for student in students:
            enrollment = Enrollment.objects.get(student=student)
            classroom  = enrollment.classroom
            for subject in subjects:
                marks = random.randint(40, 100)
                Result.objects.update_or_create(
                    student=student, subject=subject, classroom=classroom,
                    defaults={
                        'marks_obtained': marks,
                        'uploaded_by':    admin,
                        'remarks':        'Seeded',
                    },
                )
        self.stdout.write('  Random results generated (marks 40–100)')

        # ── Sample announcement ───────────────────────────────────────────────
        Announcement.objects.get_or_create(
            title='Welcome to the new semester!',
            defaults={
                'message':     'Results for Semester 3 have been uploaded. Please check your dashboard.',
                'created_by':  admin,
                'target_role': 'all',
            },
        )
        self.stdout.write('  Sample announcement created')

        self.stdout.write(self.style.SUCCESS('\nSeed data created successfully!'))
        self.stdout.write('  admin    / admin123')
        self.stdout.write('  teacher1 / teach123')
        self.stdout.write('  teacher2 / teach123')
        self.stdout.write('  student1–6 / stud123')
