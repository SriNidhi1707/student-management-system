const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "students.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]", "utf8");
}
function readStudents() {
  ensureDataFile();
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch { throw new Error("Student data file is not valid JSON."); }
}
function writeStudents(students) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2), "utf8");
}
function clean(value) { return typeof value === "string" ? value.trim() : ""; }
function validateStudent(body, students, currentId = null) {
  const student = {
    name: clean(body.name),
    email: clean(body.email).toLowerCase(),
    age: Number(body.age),
    course: clean(body.course),
    phone: clean(body.phone)
  };
  const errors = [];
  if (!student.name) errors.push("Name is required.");
  if (!student.email) errors.push("Email is required.");
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) errors.push("Enter a valid email address.");
  if (!Number.isInteger(student.age) || student.age < 1 || student.age > 120) errors.push("Enter a valid age.");
  if (!student.course) errors.push("Select a course.");
  if (!student.phone || !/^[0-9+()\-\s]{7,20}$/.test(student.phone)) errors.push("Enter a valid phone number.");
  if (students.some(s => s.email.toLowerCase() === student.email && s.id !== currentId)) errors.push("That email address is already registered.");
  return { student, errors };
}

app.get("/api/students", (req, res) => {
  try {
    const students = readStudents();
    const q = clean(req.query.q).toLowerCase();
    const filtered = q ? students.filter(s => [s.name, s.email, s.course, s.phone].some(v => String(v).toLowerCase().includes(q))) : students;
    res.json({ success: true, count: filtered.length, data: filtered });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
app.get("/api/students/:id", (req, res) => {
  const student = readStudents().find(s => s.id === req.params.id);
  if (!student) return res.status(404).json({ success: false, message: "Student not found." });
  res.json({ success: true, data: student });
});
app.post("/api/students", (req, res) => {
  try {
    const students = readStudents();
    const { student, errors } = validateStudent(req.body, students);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(" "), errors });
    const newStudent = { id: String(students.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0) + 1), ...student, createdAt: new Date().toISOString() };
    students.push(newStudent); writeStudents(students);
    res.status(201).json({ success: true, message: "Student added successfully.", data: newStudent });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
app.put("/api/students/:id", (req, res) => {
  try {
    const students = readStudents();
    const index = students.findIndex(s => s.id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: "Student not found." });
    const { student, errors } = validateStudent(req.body, students, req.params.id);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(" "), errors });
    students[index] = { ...students[index], ...student, updatedAt: new Date().toISOString() };
    writeStudents(students);
    res.json({ success: true, message: "Student updated successfully.", data: students[index] });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
app.delete("/api/students/:id", (req, res) => {
  try {
    const students = readStudents();
    const index = students.findIndex(s => s.id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: "Student not found." });
    const [removed] = students.splice(index, 1); writeStudents(students);
    res.json({ success: true, message: "Student deleted successfully.", data: removed });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
app.get("/api/health", (_req, res) => res.json({ success: true, message: "Student Management API is running." }));
app.listen(PORT, () => { ensureDataFile(); console.log(`Student Management System running at http://localhost:${PORT}`); });
