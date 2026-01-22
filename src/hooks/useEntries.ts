import { useEffect } from 'react'
import { useEntryStore } from '@/stores/entryStore'

export function useEntries() {
  const store = useEntryStore()

  useEffect(() => {
    if (store.entries.length === 0 && !store.isLoading) {
      store.loadEntries()
    }
  }, [store])

  return store
}
