const STORAGE_KEY = "campusdesk.students.v1";

const starterStudents = [
  { id: "STU-2401", name: "Olivia Bennett", email: "olivia.bennett@university.edu", course: "Computer Science", year: "3rd Year", status: "Active", enrolled: "2024-09-04" },
  { id: "STU-2402", name: "Ethan Parker", email: "ethan.parker@university.edu", course: "Business Administration", year: "2nd Year", status: "Active", enrolled: "2024-09-12" },
  { id: "STU-2403", name: "Sophia Chen", email: "sophia.chen@university.edu", course: "Graphic Design", year: "4th Year", status: "Active", enrolled: "2024-10-02" },
  { id: "STU-2404", name: "Liam Thompson", email: "liam.thompson@university.edu", course: "Computer Science", year: "1st Year", status: "Inactive", enrolled: "2024-10-17" },
  { id: "STU-2405", name: "Ava Rodriguez", email: "ava.rodriguez@university.edu", course: "Psychology", year: "3rd Year", status: "Active", enrolled: "2024-11-06" },
  { id: "STU-2406", name: "Noah Williams", email: "noah.williams@university.edu", course: "Business Administration", year: "Graduate", status: "Active", enrolled: "2024-11-21" },
  { id: "STU-2407", name: "Isabella Patel", email: "isabella.patel@university.edu", course: "Graphic Design", year: "2nd Year", status: "Active", enrolled: "2024-12-03" }
];

const avatarColors = [
  ["#f1eafd", "#8067bf"], ["#e6f4f1", "#459b83"], ["#fff0e8", "#ce8152"],
  ["#eaf0fd", "#5f7cbd"], ["#fbeaf0", "#bf6781"], ["#f3f0e2", "#9d8d45"]
];
const elements = {
  rows: document.querySelector("#student-rows"),
  search: document.querySelector("#search-input"),
  filter: document.querySelector("#status-filter"),
  modal: document.querySelector("#student-modal"),
  form: document.querySelector("#student-form"),
  formError: document.querySelector("#form-error"),
  emptyState: document.querySelector("#empty-state"),
  toast: document.querySelector("#toast")
};
let students = loadStudents();
let toastTimeout;
let previouslyFocusedElement;

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(starterStudents));
      return [...starterStudents];
    }
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Stored student records are not a list.");
    return parsed;
  } catch (error) {
    console.error("Could not load student records.", error);
    return [...starterStudents];
  }
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    return true;
  } catch (error) {
    console.error("Could not save student records.", error);
    showToast("Changes could not be saved in this browser.");
    return false;
  }
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function render() {
  const query = elements.search.value.trim().toLowerCase();
  const status = elements.filter.value;
  const filtered = students.filter((student) => {
    const matchesStatus = status === "all" || student.status === status;
    const matchesQuery = [student.name, student.email, student.id, student.course, student.year]
      .some((value) => String(value).toLowerCase().includes(query));
    return matchesStatus && matchesQuery;
  });

  elements.rows.innerHTML = filtered.map((student) => {
    const originalIndex = students.findIndex((record) => record.id === student.id);
    const [background, foreground] = avatarColors[originalIndex % avatarColors.length];
    const safeId = escapeHTML(student.id);
    const statusClass = student.status === "Active" ? "status-active" : "status-inactive";
    return `<tr>
      <td><div class="student-cell"><span class="student-avatar" style="background:${background};color:${foreground}">${escapeHTML(initials(student.name))}</span><span class="student-details"><a class="student-name-link" href="StudentProfile.html?id=${encodeURIComponent(student.id)}">${escapeHTML(student.name)}</a><span>${escapeHTML(student.email)}</span></span></div></td>
      <td class="student-id">${safeId}</td>
      <td class="course-name">${escapeHTML(student.course)}</td>
      <td class="year-label">${escapeHTML(student.year)}</td>
      <td><span class="status-pill ${statusClass}">${escapeHTML(student.status)}</span></td>
      <td class="enrolled-date">${formatDate(student.enrolled)}</td>
      <td><div class="row-actions">
        <button type="button" class="action-button edit-action" data-action="edit" data-id="${safeId}" aria-label="Edit ${escapeHTML(student.name)}" title="Edit student"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/></svg></button>
        <button type="button" class="action-button delete-action" data-action="delete" data-id="${safeId}" aria-label="Delete ${escapeHTML(student.name)}" title="Delete student"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5.5 7l1 13h11l1-13M9 7V4h6v3"/></svg></button>
      </div></td>
    </tr>`;
  }).join("");

  const hasResults = filtered.length > 0;
  elements.emptyState.hidden = hasResults;
  elements.rows.parentElement.hidden = !hasResults;
  document.querySelector("#empty-title").textContent = students.length === 0 ? "Your directory is empty" : "No students found";
  document.querySelector("#empty-description").textContent = students.length === 0
    ? "Add your first student to start building your directory."
    : "Try adjusting your search or filter to find a student.";
  document.querySelector("#empty-add-button").hidden = students.length > 0;
  document.querySelector("#total-students").textContent = students.length;
  document.querySelector("#active-students").textContent = students.filter((student) => student.status === "Active").length;
  document.querySelector("#course-count").textContent = new Set(students.map((student) => student.course.trim().toLowerCase())).size;
  const now = new Date();
  document.querySelector("#new-students").textContent = students.filter((student) => {
    const enrolled = new Date(`${student.enrolled}T00:00:00`);
    return enrolled.getFullYear() === now.getFullYear() && enrolled.getMonth() === now.getMonth();
  }).length;
  document.querySelector("#nav-count").textContent = students.length;
  document.querySelector("#record-count").textContent = `${filtered.length} ${filtered.length === 1 ? "record" : "records"}`;
  document.querySelector("#pagination-label").textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "student" : "students"}`;
}

function openModal(student) {
  previouslyFocusedElement = document.activeElement;
  elements.form.reset();
  elements.formError.hidden = true;
  document.querySelector("#student-record-id").value = student ? student.id : "";
  document.querySelector("#modal-title").textContent = student ? "Edit student" : "Add a student";
  document.querySelector("#modal-description").textContent = student
    ? "Update the student information below."
    : "Fill in the details below to create a student record.";
  document.querySelector("#save-student-button").textContent = student ? "Save changes" : "Add student";
  if (student) {
    document.querySelector("#student-name").value = student.name;
    document.querySelector("#student-email").value = student.email;
    document.querySelector("#student-course").value = student.course;
    document.querySelector("#student-year").value = student.year;
    document.querySelector("#student-status").value = student.status;
  }
  elements.modal.hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector("#student-name").focus();
}

function closeModal() {
  elements.modal.hidden = true;
  document.body.style.overflow = "";
  if (previouslyFocusedElement instanceof HTMLElement) previouslyFocusedElement.focus();
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => elements.toast.classList.remove("show"), 2800);
}

document.querySelector("#add-student-button").addEventListener("click", () => openModal());
document.querySelector("#empty-add-button").addEventListener("click", () => openModal());
document.querySelector("#close-modal-button").addEventListener("click", closeModal);
document.querySelector("#cancel-modal-button").addEventListener("click", closeModal);
elements.modal.addEventListener("click", (event) => {
  if (event.target === elements.modal) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !elements.modal.hidden) closeModal();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    elements.search.focus();
  }  
});
elements.search.addEventListener("input", render);
elements.filter.addEventListener("change", render);

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!elements.form.reportValidity()) return;

  const recordId = document.querySelector("#student-record-id").value;
  const email = document.querySelector("#student-email").value.trim();
  const duplicate = students.some((student) => student.email.toLowerCase() === email.toLowerCase() && student.id !== recordId);
  if (duplicate) {
    elements.formError.textContent = "A student with this email address already exists.";
    elements.formError.hidden = false;
    document.querySelector("#student-email").focus();
    return;
  }

  const values = {
    name: document.querySelector("#student-name").value.trim(),
    email,
    course: document.querySelector("#student-course").value.trim(),
    year: document.querySelector("#student-year").value,
    status: document.querySelector("#student-status").value
  };
  if (Object.values(values).some((value) => !value)) {
    elements.formError.textContent = "Please complete all required fields.";
    elements.formError.hidden = false;
    return;
  }

  const previousStudents = students.map((student) => ({ ...student }));
  if (recordId) {
    const index = students.findIndex((student) => student.id === recordId);
    if (index === -1) {
      elements.formError.textContent = "This student record could not be found. Close the form and try again.";
      elements.formError.hidden = false;
      return;
    }
    students[index] = { ...students[index], ...values };
  } else {
    const nextNumber = students.reduce((highest, student) => {
      const match = student.id.match(/^STU-(\d+)$/);
      return match ? Math.max(highest, Number(match[1])) : highest;
    }, 2400) + 1;
    students.unshift({ id: `STU-${nextNumber}`, ...values, enrolled: new Date().toISOString().slice(0, 10) });
  }

  if (!saveStudents()) {
    students = previousStudents;
    return;
  }
  render();
  closeModal();
  showToast(recordId ? "Student record updated." : "Student added to the directory.");
});

elements.rows.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const student = students.find((record) => record.id === button.dataset.id);
  if (!student) return;
  if (button.dataset.action === "edit") {
    openModal(student);
    return;
  }
  if (button.dataset.action === "delete" && window.confirm(`Delete ${student.name}'s student record? This cannot be undone.`)) {
    const previousStudents = students;
    students = students.filter((record) => record.id !== student.id);
    if (!saveStudents()) {
      students = previousStudents;
      render();
      return;
    }
    render();
    showToast("Student record deleted.");
  }
});

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("en", {
  weekday: "short", month: "short", day: "numeric"
}).format(new Date());
render();

const requestedStudentId = new URLSearchParams(window.location.search).get("edit");
if (requestedStudentId) {
  const requestedStudent = students.find((student) => student.id === requestedStudentId);
  if (requestedStudent) openModal(requestedStudent);
  else showToast("That student record could not be found.");
}
