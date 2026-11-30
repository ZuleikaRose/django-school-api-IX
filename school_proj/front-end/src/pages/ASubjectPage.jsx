import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { Subject } from "../components/Subject";
import { SubjectForm } from "../components/SubjectForm";
import { deleteSubject, errorMessage, getSubject, updateSubject } from "../api";

export const ASubjectPage = () => {
  const [subject, setSubject] = useState(null);
  const [error, setError] = useState("");
  const { name } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    getSubject(name).then(setSubject).catch((e) => setError(errorMessage(e)));
  }, [name]);

  const save = async (changes) => {
    try {
      const updated = await updateSubject(subject.subject_name, changes);
      setSubject(updated);
      setError("");
      if (updated.subject_name !== name) {
        navigate(`/subjects/${encodeURIComponent(updated.subject_name)}/`, { replace: true });
      }
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete ${subject.subject_name} and all of its grades?`)) return;
    try {
      await deleteSubject(subject.subject_name);
      navigate("/subjects/");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  if (!subject) return error ? <p className="error">{error}</p> : null;

  return (
    <>
      <Subject subject={subject} />
      <h3>Edit Subject</h3>
      <SubjectForm key={subject.subject_name} initial={subject} submitLabel="Save Changes" onSubmit={save} />
      <button onClick={remove}>Delete Subject</button>
      {error && <p className="error">{error}</p>}
    </>
  );
};
