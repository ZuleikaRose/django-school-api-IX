import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Student } from "../components/Student";
import { StudentForm } from "../components/StudentForm";
import { GradeRow } from "../components/GradeRow";
import {
  addSubjectToStudent,
  createGrade,
  deleteGrade,
  deleteStudent,
  errorMessage,
  getGradesForStudent,
  getStudent,
  getSubjects,
  removeSubjectFromStudent,
  updateGrade,
  updateStudent,
} from "../api";

export const AStudentPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [grades, setGrades] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [subjectToAdd, setSubjectToAdd] = useState("");
  const [gradeSubject, setGradeSubject] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getStudent(id), getGradesForStudent(id), getSubjects()])
      .then(([s, g, subs]) => {
        setStudent(s);
        setGrades(g);
        setAllSubjects(subs);
      })
      .catch((e) => setError(errorMessage(e)));
  }, [id]);

  // Runs an API call, shows its error if it fails, and reports success.
  const attempt = async (fn) => {
    try {
      await fn();
      setError("");
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    }
  };

  const save = (data) => attempt(async () => setStudent(await updateStudent(id, data)));

  const remove = async () => {
    if (!window.confirm(`Delete ${student.name} and all of their grades?`)) return;
    if (await attempt(() => deleteStudent(id))) navigate("/students/");
  };

  const addSubject = () =>
    subjectToAdd &&
    attempt(async () => {
      setStudent(await addSubjectToStudent(id, subjectToAdd));
      setSubjectToAdd("");
    });

  const dropSubject = (name) =>
    attempt(async () => setStudent(await removeSubjectFromStudent(id, name)));

  const addGrade = () =>
    gradeSubject &&
    attempt(async () => {
      const grade = await createGrade(Number(id), gradeSubject);
      setGrades([...grades, grade]);
      setGradeSubject("");
    });

  const saveGrade = (gradeId, value) =>
    attempt(async () => {
      const updated = await updateGrade(gradeId, value);
      setGrades(grades.map((g) => (g.id === gradeId ? updated : g)));
    });

  const removeGrade = (gradeId) =>
    attempt(async () => {
      await deleteGrade(gradeId);
      setGrades(grades.filter((g) => g.id !== gradeId));
    });

  if (!student) return error ? <p className="error">{error}</p> : null;

  const takenNames = student.subjects.map((s) => s.subject_name);
  const gradedNames = grades.map((g) => g.subject_name);
  const subjectsToAdd = allSubjects.filter((s) => !takenNames.includes(s.subject_name));
  const subjectsToGrade = takenNames.filter((n) => !gradedNames.includes(n));

  return (
    <>
      <Student student={student} />
      {error && <p className="error">{error}</p>}

      <h3>Edit Student</h3>
      <StudentForm key={JSON.stringify(student)} initial={student} allFields submitLabel="Save Changes" onSubmit={save} />
      <button onClick={remove}>Delete Student</button>

      <h3>Subjects</h3>
      <ul>
        {takenNames.map((name) => (
          <li key={name}>
            {name} <button onClick={() => dropSubject(name)}>Remove</button>
          </li>
        ))}
      </ul>
      <select value={subjectToAdd} onChange={(e) => setSubjectToAdd(e.target.value)}>
        <option value="">Choose a subject</option>
        {subjectsToAdd.map((s) => (
          <option key={s.subject_name} value={s.subject_name}>{s.subject_name}</option>
        ))}
      </select>
      <button onClick={addSubject} disabled={!subjectToAdd}>Add Subject</button>

      <h3>Grades</h3>
      <ul>
        {grades.map((g) => (
          <GradeRow key={`${g.id}-${g.grade}`} grade={g} onSave={saveGrade} onDelete={removeGrade} />
        ))}
      </ul>
      <select value={gradeSubject} onChange={(e) => setGradeSubject(e.target.value)}>
        <option value="">Choose one of the student&apos;s subjects</option>
        {subjectsToGrade.map((n) => (
          <option key={n} value={n}>{n}</option>
        ))}
      </select>
      <button onClick={addGrade} disabled={!gradeSubject}>Add Grade (starts at 100.00)</button>
    </>
  );
};
