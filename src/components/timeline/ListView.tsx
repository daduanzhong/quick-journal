import { EntryList } from '@/components/journal/EntryList'
import type { JournalEntry } from '@/types'

interface ListViewProps {
  entries: JournalEntry[]
  onDelete?: (id: string) => void
}

export function ListView({ entries, onDelete }: ListViewProps) {
  return (
    <EntryList
      entries={entries}
      onDelete={onDelete}
      emptyMessage="暂无日记"
    />
  )
}
