import { useEffect } from 'react'
import { useTagStore } from '@/stores/tagStore'

export function useTags() {
  const store = useTagStore()

  useEffect(() => {
    if (store.tags.length === 0 && !store.isLoading) {
      store.loadTags()
    }
  }, [store])

  return store
}
