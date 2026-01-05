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
  }
}
