import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Trash2, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Editor } from '@/components/editor/Editor'
import type { JournalEntry } from '@/types'
import { useEntryStore } from '@/stores/entryStore'
import { useTagStore } from '@/stores/tagStore'
import { formatDateTime } from '@/utils/date'
import { extractTags, getTagColor } from '@/utils/tags'
import { entryToMarkdown } from '@/utils/markdown'

interface EntryDetailProps {
  entry: JournalEntry
}

export function EntryDetail({ entry }: EntryDetailProps) {
  const navigate = useNavigate()
  const [content, setContent] = useState(entry.content)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const { updateEntry, deleteEntry } = useEntryStore()
  const { ensureTagsExist } = useTagStore()

  // Sync content when entry changes
  useEffect(() => {
    setContent(entry.content)
  }, [entry.content])

  const tags = extractTags(content)

  const handleSave = useCallback(async () => {
    if (content !== entry.content) {
      await ensureTagsExist(tags)
      await updateEntry(entry.id, content)
    }
  }, [content, entry.content, entry.id, tags, updateEntry, ensureTagsExist])

  const handleDelete = async () => {
    await deleteEntry(entry.id)
    navigate('/')
  }

  const handleExport = () => {
    const markdown = entryToMarkdown(entry)
    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `journal-${formatDateTime(entry.createdAt).replace(/[:\s]/g, '-')}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            导出
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            删除
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="text-sm text-muted-foreground">
          创建于 {formatDateTime(entry.createdAt)}
          {entry.updatedAt > entry.createdAt && (
            <span> · 更新于 {formatDateTime(entry.updatedAt)}</span>
          )}
        </div>

        <Editor
          value={content}
          onChange={setContent}
          onSave={handleSave}
          autoFocus
          className="min-h-[400px]"
        />

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-4 border-t">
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
      </div>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除这篇日记吗？此操作无法撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
