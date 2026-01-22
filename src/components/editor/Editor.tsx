import { useRef, useEffect, useCallback, useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { WordCount } from './WordCount'
import { useUIStore } from '@/stores/uiStore'

interface EditorProps {
  value: string
  onChange: (value: string) => void
  onSave?: () => void
  placeholder?: string
  autoFocus?: boolean
  className?: string
}

export function Editor({
  value,
  onChange,
  onSave,
  placeholder = '开始写作...',
  autoFocus = false,
  className = ''
}: EditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { showWordCount, autoSaveDelay } = useUIStore()
  const [isSaving, setIsSaving] = useState(false)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.max(textarea.scrollHeight, 200)}px`
    }
  }, [value])

  // Auto-focus
  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [autoFocus])

  // Auto-save with debounce
  const triggerAutoSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    setIsSaving(true)
    saveTimeoutRef.current = setTimeout(() => {
      onSave?.()
      setIsSaving(false)
    }, autoSaveDelay)
  }, [onSave, autoSaveDelay])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
    triggerAutoSave()
  }

  // Keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl/Cmd + S: Manual save
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault()
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
      onSave?.()
      setIsSaving(false)
    }

    // Tab: Insert 2 spaces
    if (e.key === 'Tab') {
      e.preventDefault()
      const textarea = textareaRef.current
      if (textarea) {
        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const newValue = value.substring(0, start) + '  ' + value.substring(end)
        onChange(newValue)
        // Restore cursor position
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2
        }, 0)
      }
    }
  }

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [])

  return (
    <div className={`relative ${className}`}>
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="min-h-[200px] resize-none border-0 bg-transparent p-0 text-base focus-visible:ring-0 focus-visible:ring-offset-0"
      />

      <div className="flex items-center justify-between mt-4 text-xs text-muted-foreground">
        {showWordCount && <WordCount content={value} />}
        {isSaving && (
          <span className="animate-pulse">正在保存...</span>
        )}
      </div>
    </div>
  )
}
