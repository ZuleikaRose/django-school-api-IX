import axios from "axios";

export const api = axios.create({ baseURL: "http://127.0.0.1:8000/api/v1/" });

// Subject names go in the URL ("C#" must become "C%23").
const subjectPath = (name) => `subjects/${encodeURIComponent(name)}/`;

// Students
export const getStudents = async () => (await api.get("students/")).data;
export const getStudent = async (id) => (await api.get(`students/${id}/`)).data;
export const createStudent = async (student) => (await api.post("students/", student)).data;
export const updateStudent = async (id, student) => (await api.put(`students/${id}/`, student)).data;
export const deleteStudent = (id) => api.delete(`students/${id}/`);
export const addSubjectToStudent = async (id, subjectName) =>
  (await api.post(`students/${id}/subjects/`, { subject_name: subjectName })).data;
export const removeSubjectFromStudent = async (id, subjectName) =>
  (await api.delete(`students/${id}/subjects/`, { data: { subject_name: subjectName } })).data;

// Subjects
export const getSubjects = async () => (await api.get("subjects/")).data;
export const getSubject = async (name) => (await api.get(subjectPath(name))).data;
export const createSubject = async (subject) => (await api.post("subjects/", subject)).data;
export const updateSubject = async (name, changes) => (await api.put(subjectPath(name), changes)).data;
export const deleteSubject = (name) => api.delete(subjectPath(name));

// Grades
export const getGradesForStudent = async (studentId) =>
  (await api.get("grades/", { params: { student: studentId } })).data;
// New grades always start at 100.00; the server ignores any grade sent here.
export const createGrade = async (studentId, subjectName) =>
  (await api.post("grades/", { student: studentId, subject_name: subjectName })).data;
export const updateGrade = async (id, grade) => (await api.put(`grades/${id}/`, { grade })).data;
export const deleteGrade = (id) => api.delete(`grades/${id}/`);

// Turns a DRF error response into one readable line.
export const errorMessage = (error) => {
  const data = error?.response?.data;
  if (!data) return error?.message ?? "Something went wrong.";
  if (typeof data === "string") return data;
  return Object.entries(data)
    .map(([field, msgs]) => {
      const text = Array.isArray(msgs) ? msgs.join(" ") : String(msgs);
      return field === "detail" || field === "non_field_errors" ? text : `${field}: ${text}`;
    })
    .join(" | ");
};
