from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from subject_app.models import Subject
from .models import Grade
from .serializers import GradeSerializer, GradeUpdateSerializer


class All_grades(APIView):
    def get(self, request):
        grades = Grade.objects.select_related("student", "a_subject").order_by("id")
        student = request.query_params.get("student")
        subject = request.query_params.get("subject")
        if student:
            grades = grades.filter(student_id=student)
        if subject:
            grades = grades.filter(a_subject_id=subject)
        return Response(GradeSerializer(grades, many=True).data)

    def post(self, request):
        # The grade value is not taken from the request: every new grade starts at 100.00.
        # The subject can be given by id ("a_subject") or by name ("subject_name").
        a_subject = request.data.get("a_subject")
        subject_name = request.data.get("subject_name")
        if a_subject is None and subject_name:
            subject = Subject.objects.filter(subject_name__iexact=subject_name).first()
            if subject is None:
                return Response(
                    {"subject_name": [f'Subject "{subject_name}" does not exist.']},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            a_subject = subject.id
        data = {"student": request.data.get("student"), "a_subject": a_subject}
        serializer = GradeSerializer(data=data)
        if serializer.is_valid():
            grade = serializer.save()
            return Response(GradeSerializer(grade).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class A_grade(APIView):
    def get(self, request, id):
        grade = get_object_or_404(Grade, id=id)
        return Response(GradeSerializer(grade).data)

    def put(self, request, id):
        grade = get_object_or_404(Grade, id=id)
        serializer = GradeUpdateSerializer(grade, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(GradeSerializer(grade).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, id):
        grade = get_object_or_404(Grade, id=id)
        grade.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
