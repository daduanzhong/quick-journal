import { create } from 'zustand'
import Fuse from 'fuse.js'
import type { JournalEntry, SearchResult } from '@/types'

interface SearchState {
  query: string
  results: SearchResult[]
  isSearching: boolean
  searchHistory: string[]

  // Actions
  setQuery: (query: string) => void
  search: (entries: JournalEntry[]) => void
  clearSearch: () => void
  addToHistory: (query: string) => void
  clearHistory: () => void
}

const fuseOptions = {
  keys: ['content', 'tags'],
  includeMatches: true,
  includeScore: true,
  threshold: 0.3,
  minMatchCharLength: 2,
  ignoreLocation: true
}

export const useSearchStore = create<SearchState>((set, get) => ({
  query: '',
  results: [],
  isSearching: false,
  searchHistory: [],

  setQuery: (query) => set({ query }),

  search: (entries) => {
    const { query } = get()

    if (!query.trim()) {
      set({ results: [], isSearching: false })
      return
    }

    set({ isSearching: true })

    const fuse = new Fuse(entries, fuseOptions)
    const fuseResults = fuse.search(query)

    const results: SearchResult[] = fuseResults.map(result => ({
      entry: result.item,
      matches: result.matches?.map(m => ({
        indices: m.indices as [number, number][],
        value: m.value || '',
        key: m.key || ''
      })) || [],
      score: result.score || 0
    }))

    set({ results, isSearching: false })
  },

  clearSearch: () => set({ query: '', results: [] }),

  addToHistory: (query) => {
    if (!query.trim()) return

    set(state => {
      const history = state.searchHistory.filter(h => h !== query)
      return {
        searchHistory: [query, ...history].slice(0, 10)
      }
    })
  },

  clearHistory: () => set({ searchHistory: [] })
}))
