export interface NoteMetadata {
  date: string
  formatted_date: string
  title: string
  tags: string[]
  preview: string
  word_count: number
}

export interface Note {
  metadata: NoteMetadata
  content: string
}

export interface ApiError {
  message: string
}
