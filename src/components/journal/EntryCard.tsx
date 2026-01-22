import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MoreHorizontal, Trash2, Edit } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { JournalEntry } from '@/types'
import { formatRelative } from '@/utils/date'
import { getTagColor } from '@/utils/tags'

interface EntryCardProps {
  entry: JournalEntry
  onDelete?: (id: string) => void
}

export function EntryCard({ entry, onDelete }: EntryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
    >
      <Card className="group hover:shadow-md transition-shadow">
        <CardContent className="p-3 md:p-4">
          <div className="flex items-start justify-between gap-2">
            <Link to={`/entry/${entry.id}`} className="flex-1 min-w-0">
              <p className="text-sm whitespace-pre-wrap line-clamp-3 md:line-clamp-4 group-hover:text-primary transition-colors">
                {entry.content}
              </p>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 md:h-8 md:w-8 shrink-0 opacity-60 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to={`/entry/${entry.id}`}>
                    <Edit className="h-4 w-4 mr-2" />
                    编辑
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => onDelete?.(entry.id)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  删除
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center justify-between mt-2 gap-2">
            <div className="flex flex-wrap gap-1 flex-1 min-w-0">
              {entry.tags.slice(0, 2).map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className={`text-xs ${getTagColor(tag)}`}
                >
                  #{tag}
                </Badge>
              ))}
              {entry.tags.length > 2 && (
                <Badge variant="secondary" className="text-xs">
                  +{entry.tags.length - 2}
                </Badge>
              )}
            </div>
            <span className="text-xs text-muted-foreground shrink-0">
              {formatRelative(entry.createdAt)}
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
