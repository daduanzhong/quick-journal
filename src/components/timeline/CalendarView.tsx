import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths
} from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { JournalEntry } from '@/types'
import { EntryList } from '@/components/journal/EntryList'

interface CalendarViewProps {
  entries: JournalEntry[]
  onDelete?: (id: string) => void
}

export function CalendarView({ entries, onDelete }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  // Group entries by date
  const entriesByDate = useMemo(() => {
    const map = new Map<string, JournalEntry[]>()
    entries.forEach(entry => {
      const key = format(entry.createdAt, 'yyyy-MM-dd')
      const existing = map.get(key) || []
      existing.push(entry)
      map.set(key, existing)
    })
    return map
  }, [entries])

  const days = useMemo(() => {
    const start = startOfMonth(currentMonth)
    const end = endOfMonth(currentMonth)
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  // Get the day of week for the first day (0 = Sunday)
  const firstDayOfWeek = useMemo(() => {
    return startOfMonth(currentMonth).getDay()
  }, [currentMonth])

  const selectedEntries = useMemo(() => {
    if (!selectedDate) return []
    const key = format(selectedDate, 'yyyy-MM-dd')
    return entriesByDate.get(key) || []
  }, [selectedDate, entriesByDate])

  const weekDays = ['日', '一', '二', '三', '四', '五', '六']

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {format(currentMonth, 'yyyy年M月', { locale: zhCN })}
        </h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentMonth(new Date())}
          >
            今天
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-lg border">
        {/* Week day headers */}
        <div className="grid grid-cols-7 border-b">
          {weekDays.map(day => (
            <div
              key={day}
              className="p-2 text-center text-sm font-medium text-muted-foreground"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="grid grid-cols-7">
          {/* Empty cells for days before the first day of month */}
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="p-2 h-20 border-b border-r" />
          ))}

          {days.map((day) => {
            const dateKey = format(day, 'yyyy-MM-dd')
            const dayEntries = entriesByDate.get(dateKey) || []
            const isSelected = selectedDate && isSameDay(day, selectedDate)
            const isToday = isSameDay(day, new Date())

            return (
              <motion.button
                key={dateKey}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedDate(isSelected ? null : day)}
                className={cn(
                  'p-2 h-20 border-b border-r text-left transition-colors',
                  'hover:bg-accent',
                  isSelected && 'bg-accent',
                  !isSameMonth(day, currentMonth) && 'text-muted-foreground'
                )}
              >
                <div className="flex flex-col h-full">
                  <span
                    className={cn(
                      'text-sm',
                      isToday && 'font-bold text-primary'
                    )}
                  >
                    {format(day, 'd')}
                  </span>
                  {dayEntries.length > 0 && (
                    <div className="mt-1">
                      <span className="inline-flex items-center justify-center w-5 h-5 text-xs rounded-full bg-primary text-primary-foreground">
                        {dayEntries.length}
                      </span>
                    </div>
                  )}
                </div>
              </motion.button>
            )
          })}

          {/* Empty cells for remaining grid */}
          {Array.from({ length: (7 - ((firstDayOfWeek + days.length) % 7)) % 7 }).map((_, i) => (
            <div key={`empty-end-${i}`} className="p-2 h-20 border-b border-r" />
          ))}
        </div>
      </div>

      {/* Selected date entries */}
      {selectedDate && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h3 className="text-lg font-medium mb-4">
            {format(selectedDate, 'M月d日 EEEE', { locale: zhCN })}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({selectedEntries.length} 篇)
            </span>
          </h3>
          <EntryList
            entries={selectedEntries}
            onDelete={onDelete}
            emptyMessage="这一天没有日记"
          />
        </motion.div>
      )}
    </div>
  )
}
