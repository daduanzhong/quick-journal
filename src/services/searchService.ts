import Fuse, { IFuseOptions } from 'fuse.js'
import type { JournalEntry, SearchResult } from '@/types'

const fuseOptions: IFuseOptions<JournalEntry> = {
  keys: [
    { name: 'content', weight: 0.7 },
    { name: 'tags', weight: 0.3 }
  ],
  includeMatches: true,
  includeScore: true,
  threshold: 0.3,
  minMatchCharLength: 2,
  ignoreLocation: true,
  useExtendedSearch: true
}

export const searchService = {
  fuse: null as Fuse<JournalEntry> | null,

  // Initialize or update the search index
  buildIndex(entries: JournalEntry[]): void {
    this.fuse = new Fuse(entries, fuseOptions)
  },

  // Search entries
  search(query: string): SearchResult[] {
    if (!this.fuse || !query.trim()) {
      return []
    }

    const fuseResults = this.fuse.search(query)

    return fuseResults.map(result => ({
      entry: result.item,
      matches: result.matches?.map(m => ({
        indices: m.indices as [number, number][],
        value: m.value || '',
        key: m.key || ''
      })) || [],
      score: result.score || 0
    }))
  },

  // Search by tag
  searchByTag(tagName: string, entries: JournalEntry[]): JournalEntry[] {
    return entries.filter(entry =>
      entry.tags.some(tag =>
        tag.toLowerCase() === tagName.toLowerCase()
      )
    )
  },

  // Search by date range
  searchByDateRange(
    entries: JournalEntry[],
    start: Date,
    end: Date
  ): JournalEntry[] {
    return entries.filter(entry =>
      entry.createdAt >= start && entry.createdAt <= end
    )
  }
}
