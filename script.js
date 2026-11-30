const form = document.querySelector("#note-form");
const textarea = document.querySelector("#note-content");
const saveButton = document.querySelector("#save-button");
const cancelButton = document.querySelector("#cancel-edit");
const statusEl = document.querySelector("#status");
const notesList = document.querySelector("#notes-list");
const noteCount = document.querySelector("#note-count");
const charCount = document.querySelector("#char-count");

let editingId = null;

textarea.addEventListener("input", () => {
  charCount.textContent = `${textarea.value.length} / 5000`;
});

function showStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

function formatDate(value) {
  const date = new Date(value);
  return date.toLocaleString([], {
    month: "short", day: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  });
}

async function loadNotes() {
  try {
    const response = await fetch("/api/notes");
    if (!response.ok) throw new Error("Could not load notes.");
    const notes = await response.json();
    renderNotes(notes);
  } catch (error) {
    notesList.innerHTML = '<div class="empty-state">Could not load notes. Please refresh.</div>';
  }
}

function renderNotes(notes) {
  noteCount.textContent = `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;
  if (!notes.length) {
    notesList.innerHTML = '<div class="empty-state">No saved notes yet. Write your first note!</div>';
    return;
  }

  notesList.replaceChildren();
  for (const note of notes) {
    const card = document.createElement("article");
    card.className = "note-card";

    const meta = document.createElement("div");
    meta.className = "note-meta";
    const date = document.createElement("span");
    date.textContent = formatDate(note.updated_at);
    const actions = document.createElement("div");
    actions.className = "note-actions";

    const edit = document.createElement("button");
    edit.className = "icon-button";
    edit.type = "button";
    edit.title = "Edit note";
    edit.setAttribute("aria-label", "Edit note");
    edit.textContent = "✎";
    edit.addEventListener("click", () => beginEdit(note));

    const remove = document.createElement("button");
    remove.className = "icon-button delete";
    remove.type = "button";
    remove.title = "Delete note";
    remove.setAttribute("aria-label", "Delete note");
    remove.textContent = "♲";
    remove.addEventListener("click", () => deleteNote(note.id));

    actions.append(edit, remove);
    meta.append(date, actions);

    const content = document.createElement("div");
    content.className = "note-content";
    content.textContent = note.content;

    card.append(meta, content);
    notesList.append(card);
  }
}

function beginEdit(note) {
  editingId = note.id;
  textarea.value = note.content;
  charCount.textContent = `${textarea.value.length} / 5000`;
  saveButton.textContent = "Save Changes";
  cancelButton.classList.remove("hidden");
  showStatus("Editing note.");
  textarea.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetEditor() {
  editingId = null;
  form.reset();
  charCount.textContent = "0 / 5000";
  saveButton.textContent = "＋ Save Note";
  cancelButton.classList.add("hidden");
}

cancelButton.addEventListener("click", () => {
  resetEditor();
  showStatus("");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const content = textarea.value.trim();
  if (!content) {
    showStatus("Please enter a note before saving.", true);
    textarea.focus();
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving…";
  const isEditing = editingId !== null;
  const url = isEditing ? `/api/notes/${editingId}` : "/api/notes";
  const method = isEditing ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not save note.");
    resetEditor();
    showStatus(isEditing ? "Note updated successfully." : "Note saved successfully.");
    await loadNotes();
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = editingId !== null ? "Save Changes" : "＋ Save Note";
  }
});

async function deleteNote(id) {
  if (!window.confirm("Delete this note? This cannot be undone.")) return;
  try {
    const response = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not delete note.");
    if (editingId === id) resetEditor();
    showStatus("Note deleted.");
    await loadNotes();
  } catch (error) {
    showStatus(error.message, true);
  }
}

loadNotes();
