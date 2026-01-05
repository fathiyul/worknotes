import NoteListItem from './NoteListItem'
import type { NoteMetadata } from '../types'

interface NoteListProps {
  notes: NoteMetadata[]
  selectedDate: string | null
  onSelectNote: (date: string) => void
  loading: boolean
}

/**
 * NoteList component - displays list of all notes
 */
export default function NoteList({
  notes,
  selectedDate,
  onSelectNote,
  loading,
}: NoteListProps) {
  if (loading) {
    return <div className="note-list-loading">Loading notes...</div>
  }

  if (!notes || notes.length === 0) {
    return <div className="note-list-empty">No notes found</div>
  }

  return (
    <div className="note-list">
      {notes.map((note) => (
        <NoteListItem
          key={note.date}
          date={note.date}
          formattedDate={note.formatted_date}
          title={note.title}
          tags={note.tags}
          isSelected={note.date === selectedDate}
          onClick={() => onSelectNote(note.date)}
        />
      ))}
    </div>
  )
}
