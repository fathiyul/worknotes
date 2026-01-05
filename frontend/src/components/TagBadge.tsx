interface TagBadgeProps {
  tag: string
}

/**
 * TagBadge component - displays a single tag as a badge
 */
export default function TagBadge({ tag }: TagBadgeProps) {
  return <span className="tag-badge">#{tag}</span>
}
