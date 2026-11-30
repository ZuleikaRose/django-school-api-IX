from rest_framework import serializers
from .models import Grade


class GradeSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.name", read_only=True)
    subject_name = serializers.CharField(source="a_subject.subject_name", read_only=True)

    class Meta:
        model = Grade
        fields = ["id", "grade", "student", "student_name", "a_subject", "subject_name"]
        extra_kwargs = {
            "student": {"required": True, "allow_null": False},
            "a_subject": {"required": True, "allow_null": False},
        }

    def validate(self, data):
        # Creating: a student can only hold one grade per subject.
        if self.instance is None:
            if Grade.objects.filter(student=data["student"], a_subject=data["a_subject"]).exists():
                raise serializers.ValidationError("This student already has a grade for this subject.")
        return data


class GradeUpdateSerializer(serializers.ModelSerializer):
    """Only the numeric value of a grade can change after it is created."""

    class Meta:
        model = Grade
        fields = ["grade"]
        extra_kwargs = {"grade": {"required": True}}
