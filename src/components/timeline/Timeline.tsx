import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { EntryList } from '@/components/journal/EntryList'
import type { JournalEntry } from '@/types'
import { groupEntriesByDate } from '@/utils/date'

interface TimelineProps {
  entries: JournalEntry[]
  onDelete?: (id: string) => void
}

export function Timeline({ entries, onDelete }: TimelineProps) {
  const groupedEntries = useMemo(() => {
    return groupEntriesByDate(entries)
  }, [entries])

  if (entries.length === 0) {
    return (
      <EntryList
        entries={[]}
        emptyMessage="开始记录你的第一篇日记吧"
      />
    )
  }

  return (
    <div className="space-y-8">
      {Array.from(groupedEntries.entries()).map(([date, dateEntries], index) => (
        <motion.section
          key={date}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <h2 className="text-lg font-semibold mb-4 sticky top-14 bg-background/95 backdrop-blur py-2 z-10">
            {date}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({dateEntries.length} 篇)
            </span>
          </h2>
          <EntryList
            entries={dateEntries}
            onDelete={onDelete}
          />
        </motion.section>
      ))}
    </div>
  )
}
