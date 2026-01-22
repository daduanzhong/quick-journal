import { useState, useRef, useEffect } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useEntryStore } from '@/stores/entryStore'
import { useTagStore } from '@/stores/tagStore'
import { extractTags, getTagColor } from '@/utils/tags'
import { cn } from '@/lib/utils'

export function QuickInput() {
  const [content, setContent] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { createEntry } = useEntryStore()
  const { ensureTagsExist } = useTagStore()

  const tags = extractTags(content)

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.max(textarea.scrollHeight, 56)}px`
    }
  }, [content])

  const handleSubmit = async () => {
    if (!content.trim()) return

    await ensureTagsExist(tags)
    await createEntry(content)
    setContent('')

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = '56px'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl/Cmd + Enter to submit
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <Card className={cn(
      'p-3 md:p-4 transition-shadow',
      isFocused && 'shadow-md ring-1 ring-ring'
    )}>
      <div className="space-y-2 md:space-y-3">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder="记录想法..."
          className="w-full min-h-[48px] md:min-h-[56px] max-h-[200px] resize-none bg-transparent text-sm md:text-base placeholder:text-muted-foreground focus:outline-none"
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1 flex-1 min-w-0">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className={cn('text-xs', getTagColor(tag))}
              >
                #{tag}
              </Badge>
            ))}
          </div>

          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={!content.trim()}
            className="shrink-0"
          >
            <Send className="h-4 w-4 md:mr-1.5" />
            <span className="hidden md:inline">发布</span>
          </Button>
        </div>
      </div>
    </Card>
  )
}
