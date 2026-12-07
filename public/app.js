const tableBody = document.getElementById("studentsTable");
const form = document.getElementById("studentForm");
const formError = document.getElementById("formError");
const searchInput = document.getElementById("searchInput");
let allStudents = [];
let editingId = null;

async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Something went wrong.");
  return result;
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);
}
function showAlert(message) {
  document.getElementById("alertMessage").textContent = message;
  document.getElementById("successAlert").classList.remove("hidden");
}
function renderStudents(students) {
  if (!students.length) {
    tableBody.innerHTML = '<tr><td colspan="7" class="empty-state">No students found. Add a student to get started.</td></tr>';
  } else {
    tableBody.innerHTML = students.map(s => `<tr>
      <td>${escapeHtml(s.id)}</td><td class="student-name">${escapeHtml(s.name)}</td><td>${escapeHtml(s.email)}</td>
      <td>${escapeHtml(s.age)}</td><td>${escapeHtml(s.course)}</td><td>${escapeHtml(s.phone)}</td>
      <td><div class="row-actions"><button class="small-btn edit" data-action="edit" data-id="${escapeHtml(s.id)}">✎ Edit</button><button class="small-btn delete" data-action="delete" data-id="${escapeHtml(s.id)}">▤ Delete</button></div></td>
    </tr>`).join("");
  }
  document.getElementById("resultCount").textContent = `${students.length} student${students.length === 1 ? "" : "s"}`;
}
async function loadStudents() {
  try {
    const q = searchInput.value.trim();
    const result = await api(`/api/students${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    allStudents = result.data;
    renderStudents(allStudents);
  } catch (error) {
    tableBody.innerHTML = `<tr><td colspan="7" class="empty-state">${escapeHtml(error.message)}</td></tr>`;
  }
}
function resetForm() {
  form.reset(); editingId = null; formError.textContent = "";
  document.getElementById("formTitle").textContent = "Add Student";
  document.getElementById("saveBtn").textContent = "Add Student";
  document.getElementById("cancelEdit").classList.add("hidden");
}
function setPage(page) {
  document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  const add = document.getElementById("addPanel");
  const students = document.getElementById("studentsPanel");
  const about = document.getElementById("aboutPanel");
  document.getElementById("pageTitle").textContent = page === "about" ? "About" : "Student Management System";
  add.classList.toggle("hidden", page === "about");
  students.classList.toggle("hidden", page === "about");
  about.classList.toggle("hidden", page !== "about");
  if (page === "add") { document.querySelector('[name="name"]').focus(); }
  if (page === "students") document.getElementById("searchInput").focus();
}
document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => setPage(button.dataset.page)));
document.getElementById("closeAlert").addEventListener("click", () => document.getElementById("successAlert").classList.add("hidden"));
document.getElementById("cancelEdit").addEventListener("click", resetForm);
searchInput.addEventListener("input", () => { clearTimeout(loadStudents.timer); loadStudents.timer = setTimeout(loadStudents, 180); });
form.addEventListener("submit", async event => {
  event.preventDefault(); formError.textContent = "";
  const payload = Object.fromEntries(new FormData(form).entries()); delete payload.id;
  const wasEditing = Boolean(editingId);
  try {
    await api(wasEditing ? `/api/students/${editingId}` : "/api/students", { method: wasEditing ? "PUT" : "POST", body: JSON.stringify(payload) });
    resetForm(); await loadStudents(); showAlert(wasEditing ? "Student updated successfully!" : "Student added successfully!");
    setPage("dashboard");
  } catch (error) { formError.textContent = error.message; }
});
tableBody.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]"); if (!button) return;
  const student = allStudents.find(s => s.id === button.dataset.id); if (!student) return;
  if (button.dataset.action === "edit") {
    editingId = student.id;
    for (const key of ["name", "email", "age", "course", "phone"]) form.elements[key].value = student[key] ?? "";
    formError.textContent = ""; document.getElementById("formTitle").textContent = "Edit Student";
    document.getElementById("saveBtn").textContent = "Update Student";
    document.getElementById("cancelEdit").classList.remove("hidden"); setPage("add");
  }
  if (button.dataset.action === "delete" && confirm(`Delete ${student.name}'s record? This cannot be undone.`)) {
    try { await api(`/api/students/${student.id}`, { method: "DELETE" }); await loadStudents(); showAlert("Student deleted successfully!"); }
    catch (error) { formError.textContent = error.message; }
  }
});
loadStudents();
