import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Editor } from './Editor'
import { useEntryStore } from '@/stores/entryStore'
import { useTagStore } from '@/stores/tagStore'
import { extractTags } from '@/utils/tags'
import { Badge } from '@/components/ui/badge'
import { getTagColor } from '@/utils/tags'

interface QuickEditorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function QuickEditor({ open, onOpenChange }: QuickEditorProps) {
  const navigate = useNavigate()
  const [content, setContent] = useState('')
  const { createEntry } = useEntryStore()
  const { ensureTagsExist } = useTagStore()

  const tags = extractTags(content)

  const handleSave = useCallback(async () => {
    if (!content.trim()) return

    // Ensure tags exist in the store
    await ensureTagsExist(tags)

    // Create the entry
    const entry = await createEntry(content)

    // Reset and close
    setContent('')
    onOpenChange(false)

    // Navigate to the new entry
    navigate(`/entry/${entry.id}`)
  }, [content, tags, createEntry, ensureTagsExist, navigate, onOpenChange])

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && content.trim()) {
      // If closing with content, save it
      handleSave()
    } else {
      onOpenChange(newOpen)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>快速记录</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Editor
            value={content}
            onChange={setContent}
            placeholder="记录你的想法... (使用 #标签 来添加标签)"
            autoFocus
          />

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge
                  key={tag}
                  className={getTagColor(tag)}
                >
                  #{tag}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setContent('')
                onOpenChange(false)
              }}
            >
              取消
            </Button>
            <Button onClick={handleSave} disabled={!content.trim()}>
              保存
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
