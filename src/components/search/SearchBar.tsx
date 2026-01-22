import { useEffect, useRef } from 'react'
import { Search, X, Clock } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useSearchStore } from '@/stores/searchStore'

interface SearchBarProps {
  autoFocus?: boolean
}

export function SearchBar({ autoFocus = false }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const { query, setQuery, searchHistory, clearHistory } = useSearchStore()

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus()
    }
  }, [autoFocus])

  const handleClear = () => {
    setQuery('')
    inputRef.current?.focus()
  }

  const handleHistoryClick = (historyQuery: string) => {
    setQuery(historyQuery)
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="search"
          placeholder="搜索日记内容、标签..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 pr-10 h-12 text-base"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
            onClick={handleClear}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {!query && searchHistory.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              搜索历史
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearHistory}
            >
              清除
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {searchHistory.map((historyQuery, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => handleHistoryClick(historyQuery)}
              >
                {historyQuery}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
