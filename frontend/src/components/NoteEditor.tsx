import { useState } from 'react'
import type { Note } from '../types'

interface NoteEditorProps {
  note: Note | null
  onSave: (date: string, content: string) => Promise<Note>
  onRename: (oldDate: string, newDate: string) => Promise<void>
  onDelete: (date: string) => Promise<void>
}

/**
 * NoteEditor component - textarea for editing note content
 */
export default function NoteEditor({
  note,
  onSave,
  onRename,
  onDelete,
}: NoteEditorProps) {
  const [localContent, setLocalContent] = useState<string>(note?.content || '')
  const [saveStatus, setSaveStatus] = useState<string>(note ? 'saved' : '')
  const [isEditingDate, setIsEditingDate] = useState(false)
  const [newDate, setNewDate] = useState(note?.metadata.date || '')

  const handleSave = async () => {
    if (!note) return
    setSaveStatus('saving...')
    try {
      await onSave(note.metadata.date, localContent)
      setSaveStatus('saved')
    } catch {
      setSaveStatus('error')
    }
  }

  const handleDelete = async () => {
    if (!note) return
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await onDelete(note.metadata.date)
      } catch (e) {
        console.error(e)
        alert('Failed to delete note')
      }
    }
  }

  const handleRename = async () => {
    if (!note || !newDate) return
    if (newDate === note.metadata.date) {
      setIsEditingDate(false)
      return
    }

    try {
      await onRename(note.metadata.date, newDate)
      setIsEditingDate(false)
    } catch (e) {
      console.error(e)
      alert('Failed to rename note')
    }
  }

  if (!note) {
    return (
      <div className="note-editor-empty">
        <p>No note selected</p>
        <p className="note-editor-hint">
          Select a note from the list or create a new one
        </p>
      </div>
    )
  }

  return (
    <div className="note-editor">
      <div className="editor-header">
        <div className="editor-title-section">
          {isEditingDate ? (
            <div className="date-edit-container">
              <input
                type="text"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                placeholder="YYMMDD"
                className="date-input"
                autoFocus
              />
              <button
                className="btn-icon btn-confirm"
                onClick={handleRename}
                title="Confirm Rename"
              >
                ✓
              </button>
              <button
                className="btn-icon btn-cancel"
                onClick={() => setIsEditingDate(false)}
                title="Cancel"
              >
                ✕
              </button>
            </div>
          ) : (
            <h2
              onClick={() => setIsEditingDate(true)}
              title="Click to edit date"
              className="editable-title"
            >
              {note.metadata.formatted_date}
              <span className="edit-icon">✎</span>
            </h2>
          )}
          <span className="save-status">{saveStatus}</span>
        </div>
        <div className="editor-actions">
          <button
            className="btn-delete"
            onClick={handleDelete}
            title="Delete this note"
          >
            Delete
          </button>
          <button
            className="btn-save"
            onClick={handleSave}
            disabled={saveStatus === 'saving...'}
          >
            {saveStatus === 'saving...' ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
      <textarea
        className="editor-textarea"
        value={localContent}
        onChange={(e) => {
          setLocalContent(e.target.value)
          if (saveStatus === 'saved') setSaveStatus('unsaved')
        }}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault()
            handleSave()
          }
        }}
        placeholder="Start writing your notes here...

Use # for headings
Use #hashtags for tags
Use $ for inline math: $E = mc^2$
Use $$ for block equations:

$$
e^{ix} = \cos(x) + i\sin(x)
$$"
      />
    </div>
  )
}
