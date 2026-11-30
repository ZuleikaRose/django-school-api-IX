from django.db import transaction
from django.shortcuts import get_object_or_404
from .serializers import Subject, SubjectSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

# Create your views here.

class All_subjects(APIView):
    def get(self, request):
        subjects = Subject.objects.all().order_by("id")
        serialized_subjects = SubjectSerializer(subjects, many=True)
        return Response(serialized_subjects.data)

    def post(self, request):
        # A new subject starts with no students and no grades.
        serializer = SubjectSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class A_subject(APIView):
    def get(self, request, subject):
        subject = get_object_or_404(Subject, subject_name = subject.title())
        return Response(SubjectSerializer(subject).data)

    def put(self, request, subject):
        # Only the name and the professor can change.
        subject = get_object_or_404(Subject, subject_name=subject.title())
        data = {k: v for k, v in request.data.items() if k in ("subject_name", "professor")}
        serializer = SubjectSerializer(subject, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, subject):
        subject = get_object_or_404(Subject, subject_name=subject.title())
        with transaction.atomic():
            # Grades only point at a subject with SET_NULL; remove them too.
            subject.grades.all().delete()
            subject.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
