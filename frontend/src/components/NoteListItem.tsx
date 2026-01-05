import TagBadge from './TagBadge'

/**
 * NoteListItem component - displays a single note in the list
 */
interface NoteListItemProps {
  date: string
  formattedDate: string
  title: string
  tags: string[]
  isSelected: boolean
  onClick: () => void
}

/**
 * NoteListItem component - displays a single note in the list
 */
export default function NoteListItem({
  formattedDate,
  title,
  tags,
  isSelected,
  onClick,
}: NoteListItemProps) {
  return (
    <div
      className={`note-list-item ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
    >
      <div className="note-date">{formattedDate}</div>
      <h3 className="note-title">{title}</h3>
      {tags && tags.length > 0 && (
        <div className="note-tags">
          {tags.map((tag) => (
            <TagBadge key={tag} tag={tag} />
          ))}
        </div>
      )}
    </div>
  )
}
