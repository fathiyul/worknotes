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

  const { notes, currentNote, loading, loadNotes, loadNote, saveNote } =
    useNotes()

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

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>Worknotes</h1>
          <p className="subtitle">
            Daily notes, reflections, and quick thoughts.
          </p>
        </div>
        <SearchBar value={keywords} onChange={setKeywords} />
      </header>
      <main className="main-content">
        <aside className="note-list-panel">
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
          />
        </section>
        <section className="preview-panel">
          <NotePreview note={currentNote} />
        </section>
      </main>
    </div>
  )
}

export default App
