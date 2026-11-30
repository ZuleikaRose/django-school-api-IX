import { jest } from "@jest/globals";

// Swap axios for a fake client so the tests check exactly which requests the app sends.
const client = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
};
jest.unstable_mockModule("axios", () => ({ default: { create: jest.fn(() => client) } }));

const api = await import("../api.js");

beforeEach(() => {
  for (const fn of Object.values(client)) fn.mockReset().mockResolvedValue({ data: "ok" });
});

describe("students", () => {
  test("creates a student with only the fields given", async () => {
    const body = { name: "Ada B. Lovelace", student_email: "ada@school.com", personal_email: "ada@gmail.com" };
    await expect(api.createStudent(body)).resolves.toBe("ok");
    expect(client.post).toHaveBeenCalledWith("students/", body);
  });

  test("updates every field of a student with PUT", async () => {
    const body = { name: "Ada C. Lovelace", locker_number: 12, good_student: false };
    await api.updateStudent(7, body);
    expect(client.put).toHaveBeenCalledWith("students/7/", body);
  });

  test("deletes a student", async () => {
    await api.deleteStudent(7);
    expect(client.delete).toHaveBeenCalledWith("students/7/");
  });

  test("adds and removes a subject by name", async () => {
    await api.addSubjectToStudent(7, "Python");
    expect(client.post).toHaveBeenCalledWith("students/7/subjects/", { subject_name: "Python" });
    await api.removeSubjectFromStudent(7, "Python");
    expect(client.delete).toHaveBeenCalledWith("students/7/subjects/", { data: { subject_name: "Python" } });
  });
});

describe("subjects", () => {
  test("creates a subject", async () => {
    await api.createSubject({ subject_name: "Biology", professor: "Professor Kim" });
    expect(client.post).toHaveBeenCalledWith("subjects/", { subject_name: "Biology", professor: "Professor Kim" });
  });

  test("encodes names like C# in the URL", async () => {
    await api.updateSubject("C#", { professor: "Professor Lee" });
    expect(client.put).toHaveBeenCalledWith("subjects/C%23/", { professor: "Professor Lee" });
    await api.deleteSubject("C#");
    expect(client.delete).toHaveBeenCalledWith("subjects/C%23/");
  });
});

describe("grades", () => {
  test("creates a grade without sending a grade value", async () => {
    await api.createGrade(7, "Python");
    expect(client.post).toHaveBeenCalledWith("grades/", { student: 7, subject_name: "Python" });
  });

  test("updates only the numeric value", async () => {
    await api.updateGrade(3, "88.50");
    expect(client.put).toHaveBeenCalledWith("grades/3/", { grade: "88.50" });
  });

  test("lists a student's grades and deletes one", async () => {
    await api.getGradesForStudent(7);
    expect(client.get).toHaveBeenCalledWith("grades/", { params: { student: 7 } });
    await api.deleteGrade(3);
    expect(client.delete).toHaveBeenCalledWith("grades/3/");
  });
});

describe("errorMessage", () => {
  test("joins field errors from Django REST Framework", () => {
    const error = { response: { data: { name: ["Bad format."], locker_number: ["Too high.", "Taken."] } } };
    expect(api.errorMessage(error)).toBe("name: Bad format. | locker_number: Too high. Taken.");
  });

  test("shows detail messages without a field label", () => {
    expect(api.errorMessage({ response: { data: { detail: "This subject is full!" } } })).toBe("This subject is full!");
  });

  test("falls back to the error message when there is no response", () => {
    expect(api.errorMessage(new Error("Network Error"))).toBe("Network Error");
  });
});
