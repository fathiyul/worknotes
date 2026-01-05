interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

/**
 * SearchBar component - input for keyword filtering
 */
export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <input
      type="text"
      className="search-bar"
      placeholder="Search keywords (comma separated)..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}
