import type { JournalEntry } from '@/types'
import { extractTags } from '@/utils/tags'

interface ImportResult {
  success: boolean
  entries: JournalEntry[]
  errors: string[]
}

interface JSONBackup {
  version: string
  exportedAt: string
  entries: Array<{
    id: string
    content: string
    createdAt: string
    updatedAt: string
    tags: string[]
  }>
}

export const importService = {
  // Import from markdown file
  async importMarkdown(file: File): Promise<ImportResult> {
    const errors: string[] = []
    const entries: JournalEntry[] = []

    try {
      const content = await this.readFile(file)

      // Split by separator
      const sections = content.split(/\n---\n/)

      for (const section of sections) {
        const trimmed = section.trim()
        if (!trimmed) continue

        // Try to extract date from header
        const dateMatch = trimmed.match(/^#\s*(\d{4}-\d{2}-\d{2}[\s\d:]*)/m)
        let createdAt = new Date()

        if (dateMatch) {
          const parsed = new Date(dateMatch[1])
          if (!isNaN(parsed.getTime())) {
            createdAt = parsed
          }
        }

        // Remove the header line for content
        const lines = trimmed.split('\n')
        const contentLines = dateMatch ? lines.slice(1) : lines
        let entryContent = contentLines.join('\n').trim()

        // Remove "Tags:" line if present
        entryContent = entryContent.replace(/\n*Tags:.*$/i, '').trim()

        if (!entryContent) continue

        const tags = extractTags(entryContent)

        entries.push({
          id: crypto.randomUUID(),
          content: entryContent,
          tags,
          createdAt,
          updatedAt: createdAt
        })
      }

      if (entries.length === 0) {
        errors.push('未能从文件中提取到有效的日记内容')
      }

    } catch (error) {
      errors.push(`读取文件失败: ${(error as Error).message}`)
    }

    return {
      success: errors.length === 0 && entries.length > 0,
      entries,
      errors
    }
  },

  // Import from JSON backup
  async importJSON(file: File): Promise<ImportResult> {
    const errors: string[] = []
    const entries: JournalEntry[] = []

    try {
      const content = await this.readFile(file)
      const data: JSONBackup = JSON.parse(content)

      if (!data.entries || !Array.isArray(data.entries)) {
        errors.push('无效的备份文件格式')
        return { success: false, entries, errors }
      }

      for (const item of data.entries) {
        if (!item.content) continue

        entries.push({
          id: crypto.randomUUID(), // Generate new ID to avoid conflicts
          content: item.content,
          tags: item.tags || extractTags(item.content),
          createdAt: new Date(item.createdAt),
          updatedAt: new Date(item.updatedAt)
        })
      }

    } catch (error) {
      errors.push(`解析文件失败: ${(error as Error).message}`)
    }

    return {
      success: errors.length === 0 && entries.length > 0,
      entries,
      errors
    }
  },

  // Auto-detect file type and import
  async importFile(file: File): Promise<ImportResult> {
    if (file.name.endsWith('.json')) {
      return this.importJSON(file)
    }
    return this.importMarkdown(file)
  },

  // Helper to read file as text
  readFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(new Error('文件读取失败'))
      reader.readAsText(file)
    })
  }
}
