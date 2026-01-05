import { useState, useEffect, useCallback } from 'react'
import SearchBar from './components/SearchBar'
import NoteList from './components/NoteList'
import NoteEditor from './components/NoteEditor'
import NotePreview from './components/NotePreview'
import { useNotes } from './hooks/useNotes'
import { useDebounce } from './hooks/useDebounce'

function App() {
  const [keywords, setKeywords] = useState<string>('')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const debouncedKeywords = useDebounce<string>(keywords, 300)

  const {
    notes,
    currentNote,
    loading,
    loadNotes,
    loadNote,
    saveNote,
    renameNote,
    createNote,
    deleteNote,
  } = useNotes()

  const [isNewNoteModalOpen, setIsNewNoteModalOpen] = useState(false)
  const [newNoteDate, setNewNoteDate] = useState('')
  const [sidebarVisible, setSidebarVisible] = useState(false)
  const [editMode, setEditMode] = useState(false)

  // Load today's note on mount
  useEffect(() => {
    const init = async () => {
      const todayNote = await loadNote('today')
      if (todayNote) {
        setSelectedDate(todayNote.metadata.date)
      }
    }
    init()
  }, [loadNote])

  // Reload notes list when keywords change
  useEffect(() => {
    loadNotes(debouncedKeywords)
  }, [debouncedKeywords, loadNotes])

  // Load note when selection changes
  useEffect(() => {
    if (selectedDate) {
      loadNote(selectedDate)
    }
  }, [selectedDate, loadNote])

  const handleSelectNote = (date: string) => {
    setSelectedDate(date)
  }

  const handleSaveNote = useCallback(
    async (date: string, content: string) => {
      return await saveNote(date, content)
    },
    [saveNote]
  )

  const handleRenameNote = useCallback(
    async (oldDate: string, newDate: string) => {
      await renameNote(oldDate, newDate)
      setSelectedDate(newDate)
    },
    [renameNote]
  )

  const handleDeleteNote = useCallback(
    async (date: string) => {
      await deleteNote(date)
      // loadNotes will be called by deleteNote logic or we might need to trigger it
      // useNotes.deleteNote calls loadNotes so we just need to clear selection if needed.
      // Actually useNotes handles clearing currentNote if it matches.
      // But we need to update selectedDate just in case
      if (selectedDate === date) {
        setSelectedDate(null)
      }
    },
    [deleteNote, selectedDate]
  )

  const handleCreateNoteCallback = async () => {
    if (!newNoteDate) return
    // Convert YYYY-MM-DD (from date input) to YYMMDD (backend format)
    // newNoteDate from input type="date" is always YYYY-MM-DD
    const dateParts = newNoteDate.split('-')
    if (dateParts.length !== 3) return
    const formattedDate = `${dateParts[0].slice(2)}${dateParts[1]}${dateParts[2]}`

    try {
      await createNote(formattedDate, '')
      setSelectedDate(formattedDate)
      setIsNewNoteModalOpen(false)
      setNewNoteDate('')
    } catch (e) {
      console.error(e)
      alert('Failed to create note (maybe date already exists?)')
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>Worknotes</h1>
          <p className="subtitle">
            Daily notes, reflections, and quick thoughts.
          </p>
        </div>
        <div className={`header-right ${sidebarVisible ? 'visible' : ''}`}>
          <SearchBar value={keywords} onChange={setKeywords} />
        </div>
      </header>
      <main
        className={`main-content ${sidebarVisible ? 'sidebar-visible' : ''} ${editMode ? 'edit-mode' : ''}`}
      >
        <div className="content-toolbar">
          <button
            className={`toolbar-btn ${sidebarVisible ? 'active' : ''}`}
            onClick={() => setSidebarVisible(!sidebarVisible)}
            title={sidebarVisible ? 'Hide notes list' : 'Show notes list'}
          >
            {sidebarVisible ? '✕' : '☰'} Notes
          </button>
          <button
            className={`toolbar-btn ${editMode ? 'active' : ''}`}
            onClick={() => setEditMode(!editMode)}
            title={editMode ? 'Hide editor' : 'Show editor'}
          >
            ✎ Edit
          </button>
        </div>
        <aside className="note-list-panel">
          <div className="note-list-header">
            <button
              className="btn-new-note full-width"
              onClick={() => {
                setNewNoteDate(new Date().toISOString().split('T')[0])
                setIsNewNoteModalOpen(true)
              }}
            >
              + New Note
            </button>
          </div>
          <NoteList
            notes={notes}
            selectedDate={selectedDate}
            onSelectNote={handleSelectNote}
            loading={loading}
          />
        </aside>
        <section className="editor-panel">
          <NoteEditor
            key={currentNote?.metadata?.date || 'empty'}
            note={currentNote}
            onSave={handleSaveNote}
            onRename={handleRenameNote}
            onDelete={handleDeleteNote}
          />
        </section>
        <section className="preview-panel">
          <NotePreview note={currentNote} />
        </section>
      </main>

      {isNewNoteModalOpen && (
        <div
          className="modal-overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}
        >
          <div
            className="modal-content"
            style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '8px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              width: '300px',
            }}
          >
            <h3 style={{ marginBottom: '1rem' }}>Create New Note</h3>
            <input
              type="date"
              value={newNoteDate}
              onChange={(e) => setNewNoteDate(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem',
                marginBottom: '1rem',
                fontSize: '1rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
              autoFocus
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.5rem',
              }}
            >
              <button
                onClick={() => setIsNewNoteModalOpen(false)}
                style={{
                  padding: '0.5rem 1rem',
                  border: 'none',
                  background: '#f5f5f5',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateNoteCallback}
                style={{
                  padding: '0.5rem 1rem',
                  border: 'none',
                  background: '#4a90e2',
                  color: 'white',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
