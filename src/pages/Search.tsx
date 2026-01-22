import { useEffect } from 'react'
import { SearchBar } from '@/components/search/SearchBar'
import { SearchResults } from '@/components/search/SearchResults'
import { useSearchStore } from '@/stores/searchStore'
import { useEntryStore } from '@/stores/entryStore'

export function Search() {
  const { entries } = useEntryStore()
  const { query, results, isSearching, search, addToHistory } = useSearchStore()

  // Search when query changes
  useEffect(() => {
    search(entries)
  }, [query, entries, search])

  // Add to history when searching
  useEffect(() => {
    if (query.trim() && results.length > 0) {
      const timer = setTimeout(() => {
        addToHistory(query)
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [query, results.length, addToHistory])

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">搜索</h1>

      <SearchBar autoFocus />

      <SearchResults
        results={results}
        query={query}
        isSearching={isSearching}
      />
    </div>
  )
}
