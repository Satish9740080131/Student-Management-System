# Purpose: Register academic models in Django admin

from django.contrib import admin
from .models import Department, ClassRoom, Subject, Enrollment, SubjectAssignment

admin.site.register(Department)
admin.site.register(ClassRoom)
admin.site.register(Subject)
admin.site.register(Enrollment)
admin.site.register(SubjectAssignment)
