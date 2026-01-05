import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'

import type { Note } from '../types'

interface NotePreviewProps {
  note: Note | null
}

/**
 * NotePreview component - renders markdown with LaTeX support
 */
export default function NotePreview({ note }: NotePreviewProps) {
  if (!note) {
    return (
      <div className="note-preview-empty">
        <p>Preview will appear here</p>
      </div>
    )
  }

  const content = note.content || '*No content yet*'

  return (
    <div className="note-preview">
      <div className="preview-header">
        <h2>Preview</h2>
      </div>
      <div className="preview-content">
        <ReactMarkdown
          remarkPlugins={[remarkMath]}
          rehypePlugins={[rehypeKatex]}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  )
}
