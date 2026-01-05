import { useState, useCallback } from 'react'
import { notesApi } from '../services/api'
import type { Note, NoteMetadata } from '../types'

/**
 * Custom hook for managing notes state and API interactions
 * @returns {Object} Notes state and operations
 */
export function useNotes() {
  const [notes, setNotes] = useState<NoteMetadata[]>([])
  const [currentNote, setCurrentNote] = useState<Note | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Load list of notes with optional keyword filter
   * @param {string} keywords - Comma-separated keywords
   */
  const loadNotes = useCallback(async (keywords: string = '') => {
    setLoading(true)
    setError(null)
    try {
      const data = await notesApi.listNotes(keywords)
      setNotes(data)
    } catch (err) {
      console.error('Failed to load notes:', err)
      setError('Failed to load notes')
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Load a specific note by date
   * @param {string} date - Date in YYMMDD format or 'today'
   */
  const loadNote = useCallback(async (date: string) => {
    setLoading(true)
    setError(null)
    try {
      const data = await notesApi.getNote(date)
      setCurrentNote(data)
      return data
    } catch (err) {
      console.error('Failed to load note:', err)
      setError('Failed to load note')
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Save note content
   * @param {string} date - Date in YYMMDD format
   * @param {string} content - New content
   */
  const saveNote = useCallback(
    async (date: string, content: string) => {
      setError(null)
      try {
        const data = await notesApi.updateNote(date, content)
        setCurrentNote(data)
        // Refresh notes list to update metadata
        await loadNotes()
        return data
      } catch (err) {
        console.error('Failed to save note:', err)
        setError('Failed to save note')
        throw err
      }
    },
    [loadNotes]
  )

  /**
   * Create a new note
   * @param {string} date - Date in YYMMDD format
   * @param {string} content - Initial content
   */
  const createNote = useCallback(
    async (date: string, content: string = '') => {
      setError(null)
      try {
        const data = await notesApi.createNote(date, content)
        setCurrentNote(data)
        await loadNotes()
        return data
      } catch (err) {
        console.error('Failed to create note:', err)
        setError('Failed to create note')
        throw err
      }
    },
    [loadNotes]
  )

  /**
   * Delete a note
   * @param {string} date - Date in YYMMDD format
   */
  const deleteNote = useCallback(
    async (date: string) => {
      setError(null)
      try {
        await notesApi.deleteNote(date)
        // Refresh notes list
        await loadNotes()
        // Clear current note if it was deleted
        if (currentNote && currentNote.metadata.date === date) {
          setCurrentNote(null)
        }
      } catch (err) {
        console.error('Failed to delete note:', err)
        setError('Failed to delete note')
        throw err
      }
    },
    [loadNotes, currentNote]
  )

  /**
   * Rename a note (create new with same content, delete old)
   * @param {string} oldDate - Old date in YYMMDD format
   * @param {string} newDate - New date in YYMMDD format
   */
  const renameNote = useCallback(
    async (oldDate: string, newDate: string) => {
      setError(null)
      try {
        if (!currentNote) throw new Error('No note selected')

        // 1. Create new note with current content
        await notesApi.createNote(newDate, currentNote.content)

        // 2. Delete old note
        await notesApi.deleteNote(oldDate)

        // 3. Refresh and select new note
        const newNote = await loadNote(newDate)
        await loadNotes()

        return newNote
      } catch (err) {
        console.error('Failed to rename note:', err)
        setError('Failed to rename note')
        throw err
      }
    },
    [loadNotes, loadNote, currentNote]
  )

  return {
    notes,
    currentNote,
    loading,
    error,
    loadNotes,
    loadNote,
    saveNote,
    createNote,
    deleteNote,
    renameNote,
  }
}
