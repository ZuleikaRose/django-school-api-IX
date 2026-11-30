import { useState, useEffect } from "react";
import { Subject } from "../components/Subject";
import { SubjectForm } from "../components/SubjectForm";
import { createSubject, errorMessage, getSubjects } from "../api";

export const SubjectsPage = () => {
  const [subjects, setSubjects] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getSubjects().then(setSubjects).catch((e) => setError(errorMessage(e)));
  }, []);

  const addSubject = async (data) => {
    try {
      const subject = await createSubject(data);
      setSubjects([...subjects, subject]);
      setError("");
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    }
  };

  return (
    <>
      <h3>Add a Subject</h3>
      <SubjectForm submitLabel="Create Subject" onSubmit={addSubject} resetOnSuccess />
      {error && <p className="error">{error}</p>}
      {subjects.map((subject) => (
        <Subject key={subject.subject_name} subject={subject} />
      ))}
    </>
  );
};
