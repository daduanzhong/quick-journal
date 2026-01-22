import { useEffect } from 'react'
import { useSearchStore } from '@/stores/searchStore'
import { useEntryStore } from '@/stores/entryStore'

export function useSearch() {
  const { entries } = useEntryStore()
  const searchStore = useSearchStore()

  useEffect(() => {
    if (searchStore.query) {
      searchStore.search(entries)
    }
  }, [searchStore.query, entries, searchStore])

  return searchStore
}
