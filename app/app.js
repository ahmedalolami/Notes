// عناصر من الـ DOM
const noteForm = document.getElementById("note-form");
const noteTitle = document.getElementById("not-title");
const noteText = document.getElementById("note-text");
const notesContainer = document.getElementById("notE-container");
const addButton = noteForm.querySelector("button");
const searchInput = document.getElementById("search");
const toggleDarkBtn = document.getElementById("toggle-dark");

// إضافة Folder و Color اختيارية
let noteFolder = document.createElement("select");
noteFolder.id = "note-folder";
["General", "Work", "Personal"].forEach(folder => {
    let option = document.createElement("option");
    option.value = folder;
    option.textContent = folder;
    noteFolder.appendChild(option);
});
noteForm.insertBefore(noteFolder, noteText);

let noteColor = document.createElement("input");
noteColor.type = "color";
noteColor.id = "note-color";
noteColor.value = "#565357";
noteForm.insertBefore(noteColor, addButton);

// مصفوفة للملاحظات والمسودّة
let notes = JSON.parse(localStorage.getItem("notes")) || [];
let trashNotes = JSON.parse(localStorage.getItem("trash")) || [];

// ----- Dark Mode -----
toggleDarkBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    if (document.body.classList.contains("dark-mode")) {
        localStorage.setItem("darkMode", "enabled");
        toggleDarkBtn.textContent = "☀️";
    } else {
        localStorage.setItem("darkMode", "disabled");
        toggleDarkBtn.textContent = "🌙";
    }
});

if (localStorage.getItem("darkMode") === "enabled") {
    document.body.classList.add("dark-mode");
    toggleDarkBtn.textContent = "☀️";
}

// ----- Text Formatting -----
function format(command) {
    document.execCommand(command, false, null);
}

// ----- Render Notes -----
function renderNotes(filter = "") {
    notesContainer.innerHTML = "";

    notes
        .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))
        .filter(note =>
            note.title.toLowerCase().includes(filter.toLowerCase()) ||
            note.text.toLowerCase().includes(filter.toLowerCase())
        )
        .forEach((note, index) => {
            const noteEl = document.createElement("div");
            noteEl.classList.add("note");
            noteEl.style.backgroundColor = note.color;

            noteEl.innerHTML = `
                <h2>${note.title}</h2>
                <p>${note.text}</p>
                <small>
                    Folder: ${note.folder} | 
                    Created: ${note.createdAt}${note.updatedAt ? ' | Updated: ' + note.updatedAt : ''}
                </small>
                <div class="actions">
                    <button class="pin" onclick="togglePin(${index})">${note.pinned ? "📌" : "📍"}</button>
                    <button class="edit" onclick="editNote(${index})">✏️ Edit</button>
                    <button class="delete" onclick="deleteNote(${index})">🗑️Delete</button>
                </div>
            `;

            notesContainer.appendChild(noteEl);
        });
}

// ----- Add Note -----
noteForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const newNote = {
        title: noteTitle.value,
        text: noteText.value,
        createdAt: new Date().toLocaleString(),
        updatedAt: null,
        pinned: false,
        folder: noteFolder.value,
        color: noteColor.value
    };

    notes.push(newNote);
    localStorage.setItem("notes", JSON.stringify(notes));

    noteTitle.value = "";
    noteText.value = "";

    renderNotes();
});

// ----- Edit Note -----
function editNote(index) {
    const note = notes[index];
    noteTitle.value = note.title;
    noteText.value = note.text;
    note.updatedAt = new Date().toLocaleString();

    notes.splice(index, 1);
    localStorage.setItem("notes", JSON.stringify(notes));
    renderNotes();
}

// ----- Delete Note with Animation + Trash -----
function deleteNote(index) {
    const noteElements = document.querySelectorAll(".note");
    const noteEl = noteElements[index];
    noteEl.classList.add("delete"); // animation class

    setTimeout(() => {
        trashNotes.push(notes[index]);
        localStorage.setItem("trash", JSON.stringify(trashNotes));

        notes.splice(index, 1);
        localStorage.setItem("notes", JSON.stringify(notes));
        renderNotes();
    }, 300);
}

// ----- Pin Note -----
function togglePin(index) {
    notes[index].pinned = !notes[index].pinned;
    localStorage.setItem("notes", JSON.stringify(notes));
    renderNotes();
}

// ----- Search -----
searchInput.addEventListener("input", (e) => {
    renderNotes(e.target.value);
});

// ----- Navigation with Enter / Arrow Keys -----
function handleNavigation(e, currentElement) {
    const focusable = [noteTitle, noteText, addButton];
    const index = focusable.indexOf(currentElement);

    if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        const nextIndex = (index + 1) % focusable.length;
        focusable[nextIndex].focus();
    } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prevIndex = (index - 1 + focusable.length) % focusable.length;
        focusable[prevIndex].focus();
    }
}

[noteTitle, noteText, addButton].forEach(el => {
    el.addEventListener("keydown", (e) => handleNavigation(e, el));
});

// ----- Initial Render -----
renderNotes();