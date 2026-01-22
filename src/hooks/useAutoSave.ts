import { useEffect, useRef, useCallback } from 'react'
import { useUIStore } from '@/stores/uiStore'

export function useAutoSave(
  content: string,
  onSave: () => void | Promise<void>,
  enabled = true
) {
  const { autoSaveDelay } = useUIStore()
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const previousContentRef = useRef(content)

  const save = useCallback(async () => {
    if (content !== previousContentRef.current) {
      await onSave()
      previousContentRef.current = content
    }
  }, [content, onSave])

  useEffect(() => {
    if (!enabled) return

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    if (content !== previousContentRef.current) {
      timeoutRef.current = setTimeout(save, autoSaveDelay)
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [content, save, autoSaveDelay, enabled])

  // Save immediately (for manual save)
  const saveNow = useCallback(async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    await save()
  }, [save])

  return { saveNow }
}
