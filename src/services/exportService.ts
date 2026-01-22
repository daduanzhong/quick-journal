import type { JournalEntry } from '@/types'
import { entriesToMarkdown, entryToMarkdown } from '@/utils/markdown'
import { formatDate } from '@/utils/date'

export const exportService = {
  // Export single entry as markdown file
  exportEntry(entry: JournalEntry): void {
    const markdown = entryToMarkdown(entry)
    const filename = `journal-${formatDate(entry.createdAt)}.md`
    this.downloadFile(markdown, filename, 'text/markdown')
  },

  // Export multiple entries as a single markdown file
  exportEntries(entries: JournalEntry[]): void {
    if (entries.length === 0) return

    const markdown = entriesToMarkdown(entries)
    const now = new Date()
    const filename = `journal-export-${formatDate(now)}.md`
    this.downloadFile(markdown, filename, 'text/markdown')
  },

  // Export all entries as JSON (for backup)
  exportAsJSON(entries: JournalEntry[]): void {
    const data = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      entries: entries.map(entry => ({
        ...entry,
        createdAt: entry.createdAt.toISOString(),
        updatedAt: entry.updatedAt.toISOString()
      }))
    }

    const json = JSON.stringify(data, null, 2)
    const filename = `journal-backup-${formatDate(new Date())}.json`
    this.downloadFile(json, filename, 'application/json')
  },

  // Helper to trigger file download
  downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
}
