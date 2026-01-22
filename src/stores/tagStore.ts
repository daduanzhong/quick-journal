import { create } from 'zustand'
import type { Tag } from '@/types'
import { tagService } from '@/services/db'

interface TagState {
  tags: Tag[]
  selectedTag: string | null
  isLoading: boolean

  // Actions
  loadTags: () => Promise<void>
  createTag: (name: string, color?: string) => Promise<Tag>
  updateTag: (id: string, changes: Partial<Tag>) => Promise<void>
  deleteTag: (id: string) => Promise<void>
  setSelectedTag: (tagName: string | null) => void
  ensureTagsExist: (tagNames: string[]) => Promise<void>
}

export const useTagStore = create<TagState>((set, get) => ({
  tags: [],
  selectedTag: null,
  isLoading: false,

  loadTags: async () => {
    set({ isLoading: true })
    try {
      const tags = await tagService.getAll()
      set({ tags, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  createTag: async (name: string, color?: string) => {
    const tag: Tag = {
      id: crypto.randomUUID(),
      name,
      color,
      createdAt: new Date()
    }
    await tagService.create(tag)
    set(state => ({ tags: [...state.tags, tag].sort((a, b) => a.name.localeCompare(b.name)) }))
    return tag
  },

  updateTag: async (id: string, changes: Partial<Tag>) => {
    await tagService.update(id, changes)
    set(state => ({
      tags: state.tags.map(t => t.id === id ? { ...t, ...changes } : t)
    }))
  },

  deleteTag: async (id: string) => {
    const tag = get().tags.find(t => t.id === id)
    await tagService.delete(id)
    set(state => ({
      tags: state.tags.filter(t => t.id !== id),
      selectedTag: state.selectedTag === tag?.name ? null : state.selectedTag
    }))
  },

  setSelectedTag: (tagName) => {
    set({ selectedTag: tagName })
  },

  ensureTagsExist: async (tagNames: string[]) => {
    const { tags, createTag } = get()
    const existingNames = new Set(tags.map(t => t.name))

    for (const name of tagNames) {
      if (!existingNames.has(name)) {
        await createTag(name)
      }
    }
  }
}))
