import { useState } from 'react'
import { Plus, Tag as TagIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { TagList } from './TagList'
import { useTagStore } from '@/stores/tagStore'
import { useEntryStore } from '@/stores/entryStore'
import type { Tag } from '@/types'
import { isValidTagName } from '@/utils/tags'

export function TagManager() {
  const { tags, createTag, updateTag, deleteTag, setSelectedTag } = useTagStore()
  const { entries } = useEntryStore()
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [currentTag, setCurrentTag] = useState<Tag | null>(null)
  const [newTagName, setNewTagName] = useState('')

  // Calculate tag counts from entries
  const tagCounts = entries.reduce((acc, entry) => {
    entry.tags.forEach(tag => {
      acc[tag] = (acc[tag] || 0) + 1
    })
    return acc
  }, {} as Record<string, number>)

  const handleCreate = async () => {
    if (!isValidTagName(newTagName)) return
    if (tags.some(t => t.name === newTagName)) return

    await createTag(newTagName)
    setNewTagName('')
    setShowCreateDialog(false)
  }

  const handleEdit = (tag: Tag) => {
    setCurrentTag(tag)
    setNewTagName(tag.name)
    setShowEditDialog(true)
  }

  const handleUpdate = async () => {
    if (!currentTag || !isValidTagName(newTagName)) return
    if (newTagName !== currentTag.name && tags.some(t => t.name === newTagName)) return

    await updateTag(currentTag.id, { name: newTagName })
    setCurrentTag(null)
    setNewTagName('')
    setShowEditDialog(false)
  }

  const handleDeleteConfirm = (tag: Tag) => {
    setCurrentTag(tag)
    setShowDeleteDialog(true)
  }

  const handleDelete = async () => {
    if (!currentTag) return
    await deleteTag(currentTag.id)
    setCurrentTag(null)
    setShowDeleteDialog(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <TagIcon className="h-6 w-6" />
            标签管理
          </h2>
          <p className="text-muted-foreground">
            共 {tags.length} 个标签
          </p>
        </div>

        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          新建标签
        </Button>
      </div>

      <TagList
        tags={tags}
        counts={tagCounts}
        onSelect={(name) => setSelectedTag(name)}
        onEdit={handleEdit}
        onDelete={(id) => {
          const tag = tags.find(t => t.id === id)
          if (tag) handleDeleteConfirm(tag)
        }}
        showActions
      />

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新建标签</DialogTitle>
            <DialogDescription>
              输入新标签的名称（支持中文、英文、数字和连字符）
            </DialogDescription>
          </DialogHeader>
          <Input
            placeholder="标签名称"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              取消
            </Button>
            <Button onClick={handleCreate} disabled={!isValidTagName(newTagName)}>
              创建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑标签</DialogTitle>
            <DialogDescription>
              修改标签名称
            </DialogDescription>
          </DialogHeader>
          <Input
            placeholder="标签名称"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleUpdate()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              取消
            </Button>
            <Button onClick={handleUpdate} disabled={!isValidTagName(newTagName)}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除标签 "#{currentTag?.name}" 吗？这不会删除相关的日记内容。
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
