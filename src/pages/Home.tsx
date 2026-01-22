import { useMemo } from 'react'
import { LayoutGrid, List, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Timeline } from '@/components/timeline/Timeline'
import { ListView } from '@/components/timeline/ListView'
import { CalendarView } from '@/components/timeline/CalendarView'
import { QuickInput } from '@/components/editor/QuickInput'
import { useEntryStore } from '@/stores/entryStore'
import { useTagStore } from '@/stores/tagStore'
import { useUIStore } from '@/stores/uiStore'

export function Home() {
  const { entries, deleteEntry } = useEntryStore()
  const { selectedTag } = useTagStore()
  const { viewMode, setViewMode } = useUIStore()

  // Filter entries by selected tag
  const filteredEntries = useMemo(() => {
    if (!selectedTag) return entries
    return entries.filter(entry => entry.tags.includes(selectedTag))
  }, [entries, selectedTag])

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这篇日记吗？')) {
      await deleteEntry(id)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Quick Input at top */}
      <div className="mb-6">
        <QuickInput />
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-muted-foreground">
            {selectedTag ? `#${selectedTag}` : '全部日记'}
            <span className="ml-2 text-sm font-normal">
              ({filteredEntries.length})
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === 'timeline' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('timeline')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>时间线视图</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>列表视图</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === 'calendar' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('calendar')}
              >
                <Calendar className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>日历视图</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {viewMode === 'timeline' && (
        <Timeline entries={filteredEntries} onDelete={handleDelete} />
      )}
      {viewMode === 'list' && (
        <ListView entries={filteredEntries} onDelete={handleDelete} />
      )}
      {viewMode === 'calendar' && (
        <CalendarView entries={filteredEntries} onDelete={handleDelete} />
      )}
    </div>
  )
}
