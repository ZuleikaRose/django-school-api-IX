import { useState } from "react";

export const GradeRow = ({ grade, onSave, onDelete }) => {
  const [value, setValue] = useState(grade.grade);

  return (
    <li>
      {grade.subject_name}:{" "}
      <input type="number" min="0" max="100" step="0.01" value={value} onChange={(e) => setValue(e.target.value)} />
      <button onClick={() => onSave(grade.id, value)}>Save</button>
      <button onClick={() => onDelete(grade.id)}>Delete</button>
    </li>
  );
};
