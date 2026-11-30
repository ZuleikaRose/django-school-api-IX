import { useState } from "react";

export const SubjectForm = ({ initial = {}, submitLabel, onSubmit, resetOnSuccess = false }) => {
  const [subjectName, setSubjectName] = useState(initial.subject_name ?? "");
  const [professor, setProfessor] = useState(initial.professor ?? "");

  const submit = async (e) => {
    e.preventDefault();
    const ok = await onSubmit({ subject_name: subjectName, professor });
    if (ok && resetOnSuccess) {
      setSubjectName("");
      setProfessor("");
    }
  };

  return (
    <form onSubmit={submit}>
      <input placeholder="Subject Name" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} required />
      <input placeholder="Professor Name" value={professor} onChange={(e) => setProfessor(e.target.value)} required />
      <button type="submit">{submitLabel}</button>
    </form>
  );
};
