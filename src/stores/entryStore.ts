import { create } from 'zustand'
import type { JournalEntry } from '@/types'
import { entryService } from '@/services/db'
import { extractTags } from '@/utils/tags'

interface EntryState {
  entries: JournalEntry[]
  currentEntry: JournalEntry | null
  isLoading: boolean
  error: string | null

  // Actions
  loadEntries: () => Promise<void>
  createEntry: (content: string) => Promise<JournalEntry>
  updateEntry: (id: string, content: string) => Promise<void>
  deleteEntry: (id: string) => Promise<void>
  setCurrentEntry: (entry: JournalEntry | null) => void
  getEntryById: (id: string) => Promise<JournalEntry | undefined>
}

export const useEntryStore = create<EntryState>((set, get) => ({
  entries: [],
  currentEntry: null,
  isLoading: false,
  error: null,

  loadEntries: async () => {
    set({ isLoading: true, error: null })
    try {
      const entries = await entryService.getAll()
      set({ entries, isLoading: false })
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false })
    }
  },

  createEntry: async (content: string) => {
    const tags = extractTags(content)
    const now = new Date()
    const entry: JournalEntry = {
      id: crypto.randomUUID(),
      content,
      tags,
      createdAt: now,
      updatedAt: now
    }

    await entryService.create(entry)
    set(state => ({ entries: [entry, ...state.entries] }))
    return entry
  },

  updateEntry: async (id: string, content: string) => {
    const tags = extractTags(content)
    await entryService.update(id, { content, tags })

    set(state => ({
      entries: state.entries.map(e =>
        e.id === id ? { ...e, content, tags, updatedAt: new Date() } : e
      ),
      currentEntry: state.currentEntry?.id === id
        ? { ...state.currentEntry, content, tags, updatedAt: new Date() }
        : state.currentEntry
    }))
  },

  deleteEntry: async (id: string) => {
    await entryService.delete(id)
    set(state => ({
      entries: state.entries.filter(e => e.id !== id),
      currentEntry: state.currentEntry?.id === id ? null : state.currentEntry
    }))
  },

  setCurrentEntry: (entry) => {
    set({ currentEntry: entry })
  },

  getEntryById: async (id: string) => {
    const cached = get().entries.find(e => e.id === id)
    if (cached) return cached
    return entryService.getById(id)
  }
}))
