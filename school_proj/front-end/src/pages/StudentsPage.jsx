import { useState, useEffect } from "react";
import { Student } from "../components/Student";
import { StudentForm } from "../components/StudentForm";
import { createStudent, errorMessage, getStudents } from "../api";

export const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getStudents().then(setStudents).catch((e) => setError(errorMessage(e)));
  }, []);

  const addStudent = async (data) => {
    try {
      const student = await createStudent(data);
      setStudents([...students, student]);
      setError("");
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    }
  };

  return (
    <>
      <h3>Add a Student</h3>
      <StudentForm submitLabel="Create Student" onSubmit={addStudent} />
      {error && <p className="error">{error}</p>}
      {students.map((student) => (
        <Student key={student.id} student={student} />
      ))}
    </>
  );
};
