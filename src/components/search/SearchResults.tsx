import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, FileText } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { SearchResult } from '@/types'
import { formatRelative } from '@/utils/date'
import { getTitle } from '@/utils/markdown'
import { getTagColor } from '@/utils/tags'

interface SearchResultsProps {
  results: SearchResult[]
  query: string
  isSearching: boolean
}

export function SearchResults({ results, query, isSearching }: SearchResultsProps) {
  if (!query.trim()) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Search className="h-12 w-12 mb-4 opacity-50" />
        <p>输入关键词开始搜索</p>
      </div>
    )
  }

  if (isSearching) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
        <p className="mt-4">搜索中...</p>
      </div>
    )
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <FileText className="h-12 w-12 mb-4 opacity-50" />
        <p>未找到相关日记</p>
        <p className="text-sm">尝试使用其他关键词</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        找到 {results.length} 条结果
      </p>

      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {results.map((result, index) => (
            <SearchResultCard
              key={result.entry.id}
              result={result}
              query={query}
              index={index}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

interface SearchResultCardProps {
  result: SearchResult
  query: string
  index: number
}

function SearchResultCard({ result, query, index }: SearchResultCardProps) {
  const { entry, matches } = result
  const title = getTitle(entry.content)

  // Highlight matching text
  const highlightedContent = useMemo(() => {
    const contentMatch = matches.find(m => m.key === 'content')
    if (!contentMatch) {
      // Return first 150 characters if no match
      return entry.content.slice(0, 150) + (entry.content.length > 150 ? '...' : '')
    }

    // Get context around the first match
    const firstIndex = contentMatch.indices[0]
    const start = Math.max(0, firstIndex[0] - 50)
    const end = Math.min(entry.content.length, firstIndex[1] + 100)
    let snippet = entry.content.slice(start, end)

    if (start > 0) snippet = '...' + snippet
    if (end < entry.content.length) snippet = snippet + '...'

    // Highlight the query (case-insensitive)
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
    return snippet.replace(regex, '<mark class="bg-yellow-200 dark:bg-yellow-800 rounded px-0.5">$1</mark>')
  }, [entry.content, matches, query])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link to={`/entry/${entry.id}`}>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <h3 className="font-medium mb-2">{title}</h3>
            <p
              className="text-sm text-muted-foreground mb-3 line-clamp-2"
              dangerouslySetInnerHTML={{ __html: highlightedContent }}
            />

            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-1">
                {entry.tags.slice(0, 3).map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className={`text-xs ${getTagColor(tag)}`}
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                {formatRelative(entry.createdAt)}
              </span>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  )
}
