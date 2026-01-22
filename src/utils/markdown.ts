import { marked } from 'marked'
import type { JournalEntry } from '@/types'
import { formatDateTime } from './date'

// Convert entry to markdown
export function entryToMarkdown(entry: JournalEntry): string {
  const dateStr = formatDateTime(entry.createdAt)
  const tagsStr = entry.tags.length > 0 ? `\n\nTags: ${entry.tags.map(t => `#${t}`).join(' ')}` : ''

  return `# ${dateStr}\n\n${entry.content}${tagsStr}\n`
}

// Convert multiple entries to markdown
export function entriesToMarkdown(entries: JournalEntry[]): string {
  return entries
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map(entryToMarkdown)
    .join('\n---\n\n')
}

// Parse markdown to HTML
export function markdownToHtml(markdown: string): string {
  return marked.parse(markdown, { async: false }) as string
}

// Get plain text preview from content
export function getPreview(content: string, maxLength = 100): string {
  const plainText = content
    .replace(/#[\u4e00-\u9fa5\w-]+/g, '') // Remove tags
    .replace(/\n+/g, ' ') // Replace newlines with spaces
    .trim()

  if (plainText.length <= maxLength) return plainText
  return plainText.slice(0, maxLength).trim() + '...'
}

// Get first line as title
export function getTitle(content: string): string {
  const firstLine = content.split('\n')[0].trim()
  if (!firstLine) return '无标题'

  // Remove tags from title
  const cleanTitle = firstLine.replace(/#[\u4e00-\u9fa5\w-]+/g, '').trim()
  if (!cleanTitle) return '无标题'

  if (cleanTitle.length > 50) {
    return cleanTitle.slice(0, 50) + '...'
  }
  return cleanTitle
}

// Count words (including CJK characters)
export function countWords(content: string): number {
  // Count CJK characters
  const cjkChars = content.match(/[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f]/g) || []

  // Count English words
  const englishWords = content
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf\u3000-\u303f]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 0)

  return cjkChars.length + englishWords.length
}

// Count characters
export function countCharacters(content: string): number {
  return content.replace(/\s/g, '').length
}
