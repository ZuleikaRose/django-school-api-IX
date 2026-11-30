from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from subject_app.models import Subject
from .models import Student
from .serializers import StudentAllSerializer, StudentWriteSerializer


class All_students(APIView):
    def get(self, request):
        students = Student.objects.all().order_by("id")
        serialized_students = StudentAllSerializer(students, many=True)
        return Response(serialized_students.data)

    def post(self, request):
        # Fields left out of the request get the model defaults
        # (locker 110, combination 12-12-12, good student); subjects start empty.
        serializer = StudentWriteSerializer(data=request.data)
        if serializer.is_valid():
            student = serializer.save()
            return Response(StudentAllSerializer(student).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class A_student(APIView):
    def get(self, request, id):
        student = get_object_or_404(Student, id=id)
        return Response(StudentAllSerializer(student).data)

    def put(self, request, id):
        student = get_object_or_404(Student, id=id)
        serializer = StudentWriteSerializer(student, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(StudentAllSerializer(student).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, id):
        student = get_object_or_404(Student, id=id)
        with transaction.atomic():
            # Grades only point at a student with SET_NULL; remove them so they
            # don't linger without a student and skew subject averages.
            student.grades.all().delete()
            student.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class Student_subjects(APIView):
    """Add a subject to a student (POST) or drop it (DELETE).
    Body: {"subject_name": "Python"}"""

    def get_subject(self, request):
        name = request.data.get("subject_name")
        if not name:
            return None, Response(
                {"subject_name": ["This field is required."]},
                status=status.HTTP_400_BAD_REQUEST,
            )
        subject = Subject.objects.filter(subject_name__iexact=name).first()
        if subject is None:
            return None, Response(
                {"subject_name": [f'Subject "{name}" does not exist.']},
                status=status.HTTP_404_NOT_FOUND,
            )
        return subject, None

    def post(self, request, id):
        student = get_object_or_404(Student, id=id)
        subject, error = self.get_subject(request)
        if error:
            return error
        if student.subjects.filter(id=subject.id).exists():
            return Response(
                {"detail": f"{student.name} is already taking {subject.subject_name}."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if subject.students.count() >= 31:
            return Response({"detail": "This subject is full!"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            student.add_subject(subject.id)
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(StudentAllSerializer(student).data, status=status.HTTP_201_CREATED)

    def delete(self, request, id):
        student = get_object_or_404(Student, id=id)
        subject, error = self.get_subject(request)
        if error:
            return error
        if not student.subjects.filter(id=subject.id).exists():
            return Response(
                {"detail": f"{student.name} is not taking {subject.subject_name}."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        student.remove_subject(subject.id)
        return Response(StudentAllSerializer(student).data)
