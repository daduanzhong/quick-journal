export interface JournalEntry {
  id: string
  content: string
  createdAt: Date
  updatedAt: Date
  tags: string[]
}

export interface Tag {
  id: string
  name: string
  color?: string
  createdAt: Date
}

export interface SearchResult {
  entry: JournalEntry
  matches: {
    indices: [number, number][]
    value: string
    key: string
  }[]
  score: number
}

export type ViewMode = 'timeline' | 'list' | 'calendar'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface AppSettings {
  theme: ThemeMode
  autoSaveDelay: number
  showWordCount: boolean
  defaultView: ViewMode
}
