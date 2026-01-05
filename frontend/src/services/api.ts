import axios from 'axios'
import type { Note, NoteMetadata } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const notesApi = {
  /**
   * List all notes with optional keyword filtering
   * @param {string} keywords - Comma-separated keywords
   * @returns {Promise<NoteMetadata[]>} List of note metadata
   */
  listNotes: async (keywords: string = ''): Promise<NoteMetadata[]> => {
    const params = keywords ? { keywords } : {}
    const response = await api.get<NoteMetadata[]>('/api/notes/', { params })
    return response.data
  },

  /**
   * Get a specific note by date
   * @param {string} date - Date in YYMMDD format or 'today'
   * @returns {Promise<Note>} Note object
   */
  getNote: async (date: string): Promise<Note> => {
    const endpoint =
      date === 'today' ? '/api/notes/today' : `/api/notes/${date}`
    const response = await api.get<Note>(endpoint)
    return response.data
  },

  /**
   * Update a note's content
   * @param {string} date - Date in YYMMDD format
   * @param {string} content - New content
   * @returns {Promise<Note>} Updated note object
   */
  updateNote: async (date: string, content: string): Promise<Note> => {
    const response = await api.put<Note>(`/api/notes/${date}`, { content })
    return response.data
  },

  /**
   * Get today's note (or create if doesn't exist)
   * @returns {Promise<Note>} Today's note object
   */
  getTodayNote: async (): Promise<Note> => {
    const response = await api.get<Note>('/api/notes/today')
    return response.data
  },

  /**
   * Create a new note
   * @param {string} date - Date in YYMMDD format
   * @param {string} content - Initial content
   * @returns {Promise<Note>} Created note object
   */
  createNote: async (date: string, content: string = ''): Promise<Note> => {
    const response = await api.post<Note>('/api/notes/', { date, content })
    return response.data
  },

  /**
   * Delete a note
   * @param {string} date - Date in YYMMDD format
   * @returns {Promise<{ message: string }>} Success message
   */
  deleteNote: async (date: string): Promise<{ message: string }> => {
    const response = await api.delete(`/api/notes/${date}`)
    return response.data
  },
}
