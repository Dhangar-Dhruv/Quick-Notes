const noteInput = document.getElementById("noteInput");
const saveBtn = document.getElementById("saveBtn");
const notesList = document.getElementById("notesList");
const emptyState = document.getElementById("emptyState");

const clearBtn = document.getElementById("clearBtn");
const exportTxtBtn = document.getElementById("exportTxtBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");

const themeToggle = document.getElementById("themeToggle");

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();

  URL.revokeObjectURL(url);
}

function renderNotes(notes) {
  notesList.innerHTML = "";

  if (notes.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  notes.forEach((note, index) => {
    const li = document.createElement("li");
    li.className = "noteItem";
    li.textContent = note;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "deleteBtn";
    deleteBtn.textContent = "✕";
    deleteBtn.addEventListener("click", () => deleteNote(index));

    li.appendChild(deleteBtn);
    notesList.appendChild(li);
  });
}

function loadNotes() {
  chrome.storage.sync.get({ notes: [] }, (result) => {
    renderNotes(result.notes);
  });
}

function saveNote() {
  const text = noteInput.value.trim();
  if (!text) return;

  chrome.storage.sync.get({ notes: [] }, (result) => {
    const notes = result.notes;
    notes.unshift(text); // newest first

    chrome.storage.sync.set({ notes }, () => {
      noteInput.value = "";
      loadNotes();
    });
  });
}

function deleteNote(index) {
  chrome.storage.sync.get({ notes: [] }, (result) => {
    const notes = result.notes;
    notes.splice(index, 1);

    chrome.storage.sync.set({ notes }, () => {
      loadNotes();
    });
  });
}

/* ---------- Theme Logic ---------- */
function applyTheme(theme) {
  if (theme === "light") {
    document.body.classList.add("light");
    themeToggle.textContent = "☀️";
  } else {
    document.body.classList.remove("light");
    themeToggle.textContent = "🌙";
  }
}

function loadTheme() {
  chrome.storage.sync.get({ theme: "dark" }, (result) => {
    applyTheme(result.theme);
  });
}

function toggleTheme() {
  chrome.storage.sync.get({ theme: "dark" }, (result) => {
    const newTheme = result.theme === "dark" ? "light" : "dark";
    chrome.storage.sync.set({ theme: newTheme }, () => {
      applyTheme(newTheme);
    });
  });
}

/* ---------- Clear All Notes ---------- */
function clearAllNotes() {
  chrome.storage.sync.get({ notes: [] }, (result) => {
    if (result.notes.length === 0) return;

    const ok = confirm("Are you sure you want to delete ALL notes?");
    if (!ok) return;

    chrome.storage.sync.set({ notes: [] }, () => {
      loadNotes();
    });
  });
}

/* ---------- Export Notes ---------- */
function exportAsTxt() {
  chrome.storage.sync.get({ notes: [] }, (result) => {
    const notes = result.notes;

    if (notes.length === 0) {
      alert("No notes to export!");
      return;
    }

    const content = notes
      .map((note, i) => `${i + 1}. ${note}`)
      .join("\n\n");

    downloadFile("cs50_quick_notes.txt", content, "text/plain");
  });
}

function exportAsJson() {
  chrome.storage.sync.get({ notes: [] }, (result) => {
    const notes = result.notes;

    if (notes.length === 0) {
      alert("No notes to export!");
      return;
    }

    const jsonContent = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        totalNotes: notes.length,
        notes: notes
      },
      null,
      2
    );

    downloadFile("cs50_quick_notes.json", jsonContent, "application/json");
  });
}

/* ---------- Events ---------- */
saveBtn.addEventListener("click", saveNote);
themeToggle.addEventListener("click", toggleTheme);
clearBtn.addEventListener("click", clearAllNotes);
exportTxtBtn.addEventListener("click", exportAsTxt);
exportJsonBtn.addEventListener("click", exportAsJson);

document.addEventListener("DOMContentLoaded", () => {
  loadTheme();
  loadNotes();
  noteInput.focus();
});
