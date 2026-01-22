import { motion, AnimatePresence } from 'framer-motion'
import { Tag as TagIcon, X, Edit2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Tag } from '@/types'
import { getTagColor } from '@/utils/tags'

interface TagListProps {
  tags: Tag[]
  counts?: Record<string, number>
  onSelect?: (tagName: string) => void
  onEdit?: (tag: Tag) => void
  onDelete?: (id: string) => void
  selectedTag?: string | null
  showActions?: boolean
}

export function TagList({
  tags,
  counts = {},
  onSelect,
  onEdit,
  onDelete,
  selectedTag,
  showActions = false
}: TagListProps) {
  if (tags.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <TagIcon className="h-12 w-12 mb-4 opacity-50" />
        <p>暂无标签</p>
        <p className="text-sm">在日记中使用 #标签 来创建标签</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {tags.map((tag) => (
          <motion.div
            key={tag.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="group flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors"
          >
            <button
              onClick={() => onSelect?.(tag.name)}
              className="flex items-center gap-3 flex-1"
            >
              <Badge className={getTagColor(tag.name)}>
                #{tag.name}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {counts[tag.name] || 0} 篇日记
              </span>
              {selectedTag === tag.name && (
                <Badge variant="secondary" className="text-xs">
                  已选中
                </Badge>
              )}
            </button>

            {showActions && (
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation()
                    onEdit?.(tag)
                  }}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete?.(tag.id)
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
