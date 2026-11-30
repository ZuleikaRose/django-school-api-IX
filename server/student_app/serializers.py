from rest_framework import serializers
from .models import Student
from subject_app.serializers import SubjectSerializer


class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ["name", "student_email", "locker_number"]


class StudentWriteSerializer(serializers.ModelSerializer):
    """Creates and updates a student's own fields. Subjects are managed through
    their own route, so a new student always starts with no subjects."""

    class Meta:
        model = Student
        fields = [
            "name",
            "student_email",
            "personal_email",
            "locker_number",
            "locker_combination",
            "good_student",
        ]


class StudentAllSerializer(serializers.ModelSerializer):
    subjects = SubjectSerializer(many=True)

    class Meta:
        model = Student
        fields = [
            "id",
            "name",
            "student_email",
            "personal_email",
            "locker_number",
            "locker_combination",
            "good_student",
            "subjects",
        ]
