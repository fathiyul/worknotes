import { useState, useEffect } from 'react'
import { useDebounce } from '../hooks/useDebounce'

/**
 * NoteEditor component - textarea for editing note content with autosave
 */
export default function NoteEditor({ note, onSave }) {
  const [localContent, setLocalContent] = useState('')
  const [saveStatus, setSaveStatus] = useState('saved')
  const debouncedContent = useDebounce(localContent, 1000)

  // Update local content when note changes
  useEffect(() => {
    if (note) {
      setLocalContent(note.content || '')
      setSaveStatus('saved')
    }
  }, [note?.metadata?.date]) // Only reset when switching notes

  // Auto-save when debounced content changes
  useEffect(() => {
    if (!note) return

    // Only save if content actually changed
    if (debouncedContent !== note.content) {
      setSaveStatus('saving...')
      onSave(note.metadata.date, debouncedContent)
        .then(() => {
          setSaveStatus('saved')
        })
        .catch(() => {
          setSaveStatus('error saving')
        })
    }
  }, [debouncedContent])

  if (!note) {
    return (
      <div className="note-editor-empty">
        <p>No note selected</p>
        <p className="note-editor-hint">Select a note from the list or create a new one</p>
      </div>
    )
  }

  return (
    <div className="note-editor">
      <div className="editor-header">
        <div className="editor-title">
          <h2>{note.metadata.formatted_date}</h2>
          <span className="save-status">{saveStatus}</span>
        </div>
      </div>
      <textarea
        className="editor-textarea"
        value={localContent}
        onChange={(e) => setLocalContent(e.target.value)}
        placeholder="Start writing your notes here...

Use # for headings
Use #hashtags for tags
Use $ for inline math: $E = mc^2$
Use $$ for block equations:

$$
e^{ix} = \\cos(x) + i\\sin(x)
$$"
      />
    </div>
  )
}
