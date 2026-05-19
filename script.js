document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const noteList = document.getElementById('note-list');
    const addNoteBtn = document.getElementById('add-note-btn');
    const noteTitleInput = document.getElementById('note-title');
    const noteBodyInput = document.getElementById('note-body');
    const deleteNoteBtn = document.getElementById('delete-note-btn');
    const saveStatus = document.getElementById('save-status');
    const editorContainer = document.querySelector('.editor-container');

    // State
    let notes = JSON.parse(localStorage.getItem('simple-notes')) || [];
    let currentNoteId = null;

    // Initialize
    function init() {
        if (notes.length === 0) {
            createNewNote();
        } else {
            renderNoteList();
            selectNote(notes[0].id);
        }
    }

    // Save to Local Storage
    function saveNotes() {
        localStorage.setItem('simple-notes', JSON.stringify(notes));
    }

    // Render Note List
    function renderNoteList() {
        noteList.innerHTML = '';
        
        // Sort notes by updated date (newest first)
        const sortedNotes = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);

        sortedNotes.forEach(note => {
            const li = document.createElement('li');
            li.className = `note-item ${note.id === currentNoteId ? 'active' : ''}`;
            li.dataset.id = note.id;

            const title = document.createElement('div');
            title.className = 'note-item-title';
            title.textContent = note.title || '無題のメモ';

            const preview = document.createElement('div');
            preview.className = 'note-item-preview';
            preview.textContent = note.body || 'テキストがありません';

            const date = document.createElement('span');
            date.className = 'note-item-date';
            const dateObj = new Date(note.updatedAt);
            date.textContent = `${dateObj.toLocaleDateString()} ${dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;

            li.appendChild(title);
            li.appendChild(preview);
            li.appendChild(date);

            li.addEventListener('click', () => selectNote(note.id));
            noteList.appendChild(li);
        });
    }

    // Select a Note
    function selectNote(id) {
        currentNoteId = id;
        const note = notes.find(n => n.id === id);
        
        if (note) {
            showEditor();
            noteTitleInput.value = note.title;
            noteBodyInput.value = note.body;
            noteTitleInput.disabled = false;
            noteBodyInput.disabled = false;
            deleteNoteBtn.disabled = false;
            
            // Highlight in list
            document.querySelectorAll('.note-item').forEach(item => {
                if (item.dataset.id === id) {
                    item.classList.add('active');
                } else {
                    item.classList.remove('active');
                }
            });
            
            saveStatus.textContent = '保存済み';
            saveStatus.style.color = 'var(--text-muted)';
        } else {
            clearEditor();
        }
    }

    // Create New Note
    function createNewNote() {
        const newNote = {
            id: Date.now().toString(),
            title: '',
            body: '',
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        
        notes.unshift(newNote); // Add to beginning
        saveNotes();
        renderNoteList();
        selectNote(newNote.id);
        
        // Focus title
        setTimeout(() => noteTitleInput.focus(), 50);
    }

    // Update Current Note
    function updateCurrentNote() {
        if (!currentNoteId) return;

        const noteIndex = notes.findIndex(n => n.id === currentNoteId);
        if (noteIndex !== -1) {
            notes[noteIndex].title = noteTitleInput.value;
            notes[noteIndex].body = noteBodyInput.value;
            notes[noteIndex].updatedAt = Date.now();
            
            saveNotes();
            
            // Show saving status
            saveStatus.textContent = '保存しました';
            saveStatus.style.color = 'var(--primary-color)';
            
            setTimeout(() => {
                saveStatus.textContent = '自動保存されています';
                saveStatus.style.color = 'var(--text-muted)';
            }, 2000);

            // Re-render list to reflect changes and sorting
            renderNoteList();
        }
    }

    // Delete Current Note
    function deleteCurrentNote() {
        if (!currentNoteId) return;
        
        if (confirm('このメモを削除してもよろしいですか？')) {
            notes = notes.filter(n => n.id !== currentNoteId);
            saveNotes();
            
            if (notes.length > 0) {
                selectNote(notes[0].id);
                renderNoteList();
            } else {
                currentNoteId = null;
                renderNoteList();
                clearEditor();
            }
        }
    }

    // Clear Editor
    function clearEditor() {
        noteTitleInput.value = '';
        noteBodyInput.value = '';
        noteTitleInput.disabled = true;
        noteBodyInput.disabled = true;
        deleteNoteBtn.disabled = true;
        saveStatus.textContent = '';
        
        // Temporarily hide editor contents
        noteTitleInput.style.display = 'none';
        noteBodyInput.style.display = 'none';
        deleteNoteBtn.style.display = 'none';
        document.querySelector('.editor-header').style.display = 'none';
        document.querySelector('.editor-footer').style.display = 'none';
        
        // Append empty state if it doesn't exist
        if (!document.querySelector('.empty-state')) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = '<p>左上の「+」ボタンからメモを作成してください</p>';
            editorContainer.appendChild(emptyState);
        }
    }
    
    // Show Editor (Remove empty state)
    function showEditor() {
        noteTitleInput.style.display = '';
        noteBodyInput.style.display = '';
        deleteNoteBtn.style.display = '';
        document.querySelector('.editor-header').style.display = 'flex';
        document.querySelector('.editor-footer').style.display = 'block';
        
        const emptyState = document.querySelector('.empty-state');
        if (emptyState) {
            emptyState.remove();
        }
    }

    // Event Listeners
    addNoteBtn.addEventListener('click', createNewNote);
    deleteNoteBtn.addEventListener('click', deleteCurrentNote);
    
    // Debounce for input fields to avoid saving on every keystroke
    let timeoutId;
    function handleInput() {
        clearTimeout(timeoutId);
        saveStatus.textContent = '保存中...';
        timeoutId = setTimeout(updateCurrentNote, 500);
    }

    noteTitleInput.addEventListener('input', handleInput);
    noteBodyInput.addEventListener('input', handleInput);

    // Run
    init();
});
