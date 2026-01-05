import { useState, useEffect } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import type { Note } from '../types'

interface NoteEditorProps {
  note: Note | null
  onSave: (date: string, content: string) => Promise<Note>
}

/**
 * NoteEditor component - textarea for editing note content with autosave
 */
export default function NoteEditor({ note, onSave }: NoteEditorProps) {
  // Initialize state directly from prop (works because we use key in parent)
  const [localContent, setLocalContent] = useState<string>(note?.content || '')
  const [saveStatus, setSaveStatus] = useState<string>('saved')
  const debouncedContent = useDebounce<string>(localContent, 1000)

  // Auto-save when debounced content changes
  useEffect(() => {
    if (!note) return

    // Only save if content actually changed
    // We compare with note.content allowing for some drift if user typed fast,
    // but mainly we want to avoid saving initial load.
    // However, since we reset on key change, debouncedContent starts as initial content.
    // So this check is still valid.
    if (debouncedContent !== note.content) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSaveStatus('saving...')
      onSave(note.metadata.date, debouncedContent)
        .then(() => {
          setSaveStatus('saved')
        })
        .catch(() => {
          setSaveStatus('error saving')
        })
    }
  }, [debouncedContent, note, onSave])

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
