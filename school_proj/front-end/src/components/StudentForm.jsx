import { useState } from "react";

// Used to create a student (only the required fields) and to edit one (every field).
export const StudentForm = ({ initial = {}, allFields = false, submitLabel, onSubmit }) => {
  const [form, setForm] = useState({
    name: initial.name ?? "",
    student_email: initial.student_email ?? "",
    personal_email: initial.personal_email ?? "",
    locker_number: initial.locker_number ?? 110,
    locker_combination: initial.locker_combination ?? "12-12-12",
    good_student: initial.good_student ?? true,
  });

  const change = (e) => {
    const { name, type, value, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const submit = async (e) => {
    e.preventDefault();
    const { name, student_email, personal_email } = form;
    const data = allFields
      ? { ...form, locker_number: Number(form.locker_number) }
      : { name, student_email, personal_email };
    const ok = await onSubmit(data);
    if (ok && !allFields) {
      setForm({ ...form, name: "", student_email: "", personal_email: "" });
    }
  };

  return (
    <form onSubmit={submit}>
      <input name="name" placeholder="First M. Last" value={form.name} onChange={change} required />
      <input name="student_email" type="email" placeholder="name@school.com" value={form.student_email} onChange={change} required />
      <input name="personal_email" type="email" placeholder="Personal email" value={form.personal_email} onChange={change} required />
      {allFields && (
        <>
          <input name="locker_number" type="number" min="1" max="200" value={form.locker_number} onChange={change} required />
          <input name="locker_combination" placeholder="12-12-12" value={form.locker_combination} onChange={change} required />
          <label>
            <input name="good_student" type="checkbox" checked={form.good_student} onChange={change} />
            Good student
          </label>
        </>
      )}
      <button type="submit">{submitLabel}</button>
    </form>
  );
};
