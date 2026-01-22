import Dexie, { type EntityTable } from 'dexie'
import type { JournalEntry, Tag } from '@/types'

const db = new Dexie('QuickJournalDB') as Dexie & {
  entries: EntityTable<JournalEntry, 'id'>
  tags: EntityTable<Tag, 'id'>
}

db.version(1).stores({
  entries: 'id, createdAt, updatedAt, *tags',
  tags: 'id, name, createdAt'
})

export { db }

// Entry operations
export const entryService = {
  async getAll(): Promise<JournalEntry[]> {
    return db.entries.orderBy('createdAt').reverse().toArray()
  },

  async getById(id: string): Promise<JournalEntry | undefined> {
    return db.entries.get(id)
  },

  async create(entry: JournalEntry): Promise<string> {
    return db.entries.add(entry)
  },

  async update(id: string, changes: Partial<JournalEntry>): Promise<number> {
    return db.entries.update(id, { ...changes, updatedAt: new Date() })
  },

  async delete(id: string): Promise<void> {
    return db.entries.delete(id)
  },

  async getByTag(tagName: string): Promise<JournalEntry[]> {
    return db.entries.where('tags').equals(tagName).toArray()
  },

  async getByDateRange(start: Date, end: Date): Promise<JournalEntry[]> {
    return db.entries
      .where('createdAt')
      .between(start, end, true, true)
      .reverse()
      .toArray()
  },

  async count(): Promise<number> {
    return db.entries.count()
  },

  async bulkCreate(entries: JournalEntry[]): Promise<string[]> {
    return db.entries.bulkAdd(entries, { allKeys: true }) as Promise<string[]>
  },

  async bulkDelete(ids: string[]): Promise<void> {
    return db.entries.bulkDelete(ids)
  }
}

// Tag operations
export const tagService = {
  async getAll(): Promise<Tag[]> {
    return db.tags.orderBy('name').toArray()
  },

  async getById(id: string): Promise<Tag | undefined> {
    return db.tags.get(id)
  },

  async getByName(name: string): Promise<Tag | undefined> {
    return db.tags.where('name').equals(name).first()
  },

  async create(tag: Tag): Promise<string> {
    return db.tags.add(tag)
  },

  async update(id: string, changes: Partial<Tag>): Promise<number> {
    return db.tags.update(id, changes)
  },

  async delete(id: string): Promise<void> {
    return db.tags.delete(id)
  },

  async ensureTag(name: string): Promise<Tag> {
    const existing = await this.getByName(name)
    if (existing) return existing

    const newTag: Tag = {
      id: crypto.randomUUID(),
      name,
      createdAt: new Date()
    }
    await this.create(newTag)
    return newTag
  }
}
