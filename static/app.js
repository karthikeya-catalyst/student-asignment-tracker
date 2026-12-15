/* ============================================================
   app.js — Assignment Tracker client-side logic
   Sub-Task 4: Fetch, Render, Filter, Modal, CRUD actions
   ============================================================ */

// ── Module-level state ────────────────────────────────────────
/** Local cache of all assignment rows from the API. */
let assignments = [];

// ── Fetch ─────────────────────────────────────────────────────
/**
 * Loads all assignments from GET /api/assignments,
 * stores them in the local cache, then re-renders the UI.
 */
async function fetchAssignments() {
  const res = await fetch("/api/assignments");
  assignments = await res.json();
  populateSubjectFilter();
  render();
  updateDashboard();
}

// ── Dashboard ─────────────────────────────────────────────────
/**
 * Computes summary counts from the local cache and updates
 * the four stat cards in the dashboard.
 */
function updateDashboard() {
  const today = new Date().toISOString().split("T")[0];

  const total     = assignments.length;
  const completed = assignments.filter(a => a.done === 1).length;
  const overdue   = assignments.filter(a => a.done === 0 && a.due_date < today).length;
  const pending   = assignments.filter(a => a.done === 0).length;

  document.querySelector("#stat-total .stat-number").textContent     = total;
  document.querySelector("#stat-pending .stat-number").textContent   = pending;
  document.querySelector("#stat-completed .stat-number").textContent = completed;
  document.querySelector("#stat-overdue .stat-number").textContent   = overdue;
}

// ── Subject dropdown ──────────────────────────────────────────
/**
 * Populates #filter-subject with one <option> per unique subject
 * found in the local cache. Preserves the first "All Subjects" option.
 */
function populateSubjectFilter() {
  const select = document.getElementById("filter-subject");
  // Remember current selection so we can restore it after rebuild
  const current = select.value;

  // Remove all options except the first ("All Subjects")
  while (select.options.length > 1) {
    select.remove(1);
  }

  // Build sorted unique subject list
  const subjects = [...new Set(assignments.map(a => a.subject))].sort();
  subjects.forEach(subject => {
    const opt = document.createElement("option");
    opt.value = subject;
    opt.textContent = subject;
    select.appendChild(opt);
  });

  // Restore previous selection if it still exists
  select.value = current;
}

// ── Render ────────────────────────────────────────────────────
/**
 * Applies active filter values, builds <tr> HTML for each
 * matching assignment, and injects the result into #assignments-body.
 */
function render() {
  const today = new Date().toISOString().split("T")[0];

  // Read filter values
  const search   = document.getElementById("filter-search").value.trim().toLowerCase();
  const subject  = document.getElementById("filter-subject").value;
  const priority = document.getElementById("filter-priority").value;
  const status   = document.getElementById("filter-status").value;

  // Apply filters
  const filtered = assignments.filter(a => {
    // Text search: subject or title contains the query
    if (search && !a.subject.toLowerCase().includes(search) &&
                  !a.title.toLowerCase().includes(search)) return false;

    // Subject exact match
    if (subject && a.subject !== subject) return false;

    // Priority exact match
    if (priority && a.priority !== priority) return false;

    // Status filter
    if (status) {
      const isOverdue   = a.done === 0 && a.due_date < today;
      const isCompleted = a.done === 1;
      const isPending   = a.done === 0 && !isOverdue;

      if (status === "overdue"   && !isOverdue)   return false;
      if (status === "completed" && !isCompleted) return false;
      if (status === "pending"   && !isPending)   return false;
    }

    return true;
  });

  // Build HTML
  if (filtered.length === 0) {
    document.getElementById("assignments-body").innerHTML =
      `<tr><td colspan="6" style="text-align:center;color:var(--muted)">No assignments found.</td></tr>`;
    return;
  }

  const rows = filtered.map(a => {
    // Determine row class
    let rowClass = "";
    if (a.done === 1) {
      rowClass = "row-done";
    } else if (a.due_date < today) {
      rowClass = "row-overdue";
    } else if (a.due_date === today) {
      rowClass = "row-due-today";
    }

    // Status text
    let statusText;
    if (a.done === 1) {
      statusText = "✅ Done";
    } else if (a.due_date < today) {
      statusText = "⚠️ Overdue";
    } else if (a.due_date === today) {
      statusText = "📅 Due Today";
    } else {
      statusText = "⏳ Pending";
    }

    // Priority badge
    const badge = `<span class="badge badge-${a.priority.toLowerCase()}">${a.priority}</span>`;

    // Action buttons
    const toggleLabel = a.done === 1 ? "Undo" : "Done";
    const editBtn = a.done === 1
      ? ""
      : `<button class="btn btn-sm btn-secondary" data-action="edit" data-id="${a.id}">Edit</button>`;

    return `
      <tr class="${rowClass}" data-id="${a.id}">
        <td>${escHtml(a.subject)}</td>
        <td>${escHtml(a.title)}</td>
        <td>${badge}</td>
        <td>${a.due_date}</td>
        <td>${statusText}</td>
        <td class="actions-cell">
          <button class="btn btn-sm btn-primary"  data-action="toggle" data-id="${a.id}">${toggleLabel}</button>
          ${editBtn}
          <button class="btn btn-sm btn-danger"   data-action="delete" data-id="${a.id}">Delete</button>
        </td>
      </tr>`;
  });

  document.getElementById("assignments-body").innerHTML = rows.join("");
}

// ── Utility ───────────────────────────────────────────────────
/** Escapes HTML special characters to prevent XSS in rendered text. */
function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Modal helpers ─────────────────────────────────────────────
/**
 * Opens the Add/Edit modal.
 * @param {Object|null} assignment — if provided, pre-fills the form for editing.
 */
function openModal(assignment = null) {
  const modal = document.getElementById("modal");
  const form  = document.getElementById("assignment-form");

  if (assignment) {
    document.getElementById("modal-title").textContent = "Edit Assignment";
    document.getElementById("form-subject").value  = assignment.subject;
    document.getElementById("form-title").value    = assignment.title;
    document.getElementById("form-priority").value = assignment.priority;
    document.getElementById("form-due-date").value = assignment.due_date;
    form.dataset.editId = assignment.id;
  } else {
    document.getElementById("modal-title").textContent = "Add Assignment";
    form.reset();
    delete form.dataset.editId;
  }

  modal.classList.remove("hidden");
}

/** Closes the modal and resets the form. */
function closeModal() {
  const form = document.getElementById("assignment-form");
  document.getElementById("modal").classList.add("hidden");
  form.reset();
  delete form.dataset.editId;
}

// ── Form submit (POST / PUT) ───────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {

  document.getElementById("assignment-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form   = e.target;
    const editId = form.dataset.editId;

    const payload = {
      subject:  document.getElementById("form-subject").value.trim(),
      title:    document.getElementById("form-title").value.trim(),
      priority: document.getElementById("form-priority").value,
      due_date: document.getElementById("form-due-date").value,
    };

    const url    = editId ? `/api/assignments/${editId}` : "/api/assignments";
    const method = editId ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    closeModal();
    fetchAssignments();
  });

  // ── Event delegation on #assignments-body ───────────────────
  document.getElementById("assignments-body").addEventListener("click", async (e) => {
    const { action, id } = e.target.dataset;
    if (!action || !id) return;

    if (action === "toggle") {
      await fetch(`/api/assignments/${id}/done`, { method: "PATCH" });
      fetchAssignments();

    } else if (action === "edit") {
      const assignment = assignments.find(a => String(a.id) === String(id));
      if (assignment) openModal(assignment);

    } else if (action === "delete") {
      if (confirm("Delete this assignment?")) {
        await fetch(`/api/assignments/${id}`, { method: "DELETE" });
        fetchAssignments();
      }
    }
  });

  // ── Live filter listeners ────────────────────────────────────
  document.getElementById("filter-search").addEventListener("input",  render);
  document.getElementById("filter-subject").addEventListener("change", render);
  document.getElementById("filter-priority").addEventListener("change", render);
  document.getElementById("filter-status").addEventListener("change",  render);

  // ── Add button & modal close ─────────────────────────────────
  document.getElementById("btn-add").addEventListener("click", () => openModal());
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("form-cancel").addEventListener("click", closeModal);

  // Close modal when clicking the overlay backdrop (not the box itself)
  document.getElementById("modal").addEventListener("click", (e) => {
    if (e.target.id === "modal") closeModal();
  });

  // ── Kick-off ─────────────────────────────────────────────────
  fetchAssignments();
});
