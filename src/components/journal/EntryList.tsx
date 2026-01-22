import { AnimatePresence } from 'framer-motion'
import { FileText } from 'lucide-react'
import { EntryCard } from './EntryCard'
import type { JournalEntry } from '@/types'

interface EntryListProps {
  entries: JournalEntry[]
  onDelete?: (id: string) => void
  emptyMessage?: string
}

export function EntryList({
  entries,
  onDelete,
  emptyMessage = '暂无日记'
}: EntryListProps) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <FileText className="h-12 w-12 mb-4 opacity-50" />
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {entries.map((entry) => (
          <EntryCard
            key={entry.id}
            entry={entry}
            onDelete={onDelete}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
