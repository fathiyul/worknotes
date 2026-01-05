import axios from 'axios'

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
   * @returns {Promise<Array>} List of note metadata
   */
  listNotes: async (keywords = '') => {
    const params = keywords ? { keywords } : {}
    const response = await api.get('/api/notes/', { params })
    return response.data
  },

  /**
   * Get a specific note by date
   * @param {string} date - Date in YYMMDD format or 'today'
   * @returns {Promise<Object>} Note object
   */
  getNote: async (date) => {
    const endpoint = date === 'today' ? '/api/notes/today' : `/api/notes/${date}`
    const response = await api.get(endpoint)
    return response.data
  },

  /**
   * Update a note's content
   * @param {string} date - Date in YYMMDD format
   * @param {string} content - New content
   * @returns {Promise<Object>} Updated note object
   */
  updateNote: async (date, content) => {
    const response = await api.put(`/api/notes/${date}`, { content })
    return response.data
  },

  /**
   * Get today's note (or create if doesn't exist)
   * @returns {Promise<Object>} Today's note object
   */
  getTodayNote: async () => {
    const response = await api.get('/api/notes/today')
    return response.data
  },

  /**
   * Create a new note
   * @param {string} date - Date in YYMMDD format
   * @param {string} content - Initial content
   * @returns {Promise<Object>} Created note object
   */
  createNote: async (date, content = '') => {
    const response = await api.post('/api/notes/', { date, content })
    return response.data
  },

  /**
   * Delete a note
   * @param {string} date - Date in YYMMDD format
   * @returns {Promise<Object>} Success message
   */
  deleteNote: async (date) => {
    const response = await api.delete(`/api/notes/${date}`)
    return response.data
  },
}
