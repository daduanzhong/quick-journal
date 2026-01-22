import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeMode, ViewMode } from '@/types'

interface UIState {
  // Theme
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void

  // Sidebar
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void

  // View
  viewMode: ViewMode
  setViewMode: (mode: ViewMode) => void

  // Quick editor
  quickEditorOpen: boolean
  setQuickEditorOpen: (open: boolean) => void

  // Settings
  autoSaveDelay: number
  setAutoSaveDelay: (delay: number) => void
  showWordCount: boolean
  setShowWordCount: (show: boolean) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      // Theme
      theme: 'system',
      setTheme: (theme) => {
        set({ theme })
        applyTheme(theme)
      },

      // Sidebar
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set(state => ({ sidebarOpen: !state.sidebarOpen })),

      // View
      viewMode: 'timeline',
      setViewMode: (mode) => set({ viewMode: mode }),

      // Quick editor
      quickEditorOpen: false,
      setQuickEditorOpen: (open) => set({ quickEditorOpen: open }),

      // Settings
      autoSaveDelay: 500,
      setAutoSaveDelay: (delay) => set({ autoSaveDelay: delay }),
      showWordCount: true,
      setShowWordCount: (show) => set({ showWordCount: show })
    }),
    {
      name: 'quick-journal-ui',
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        viewMode: state.viewMode,
        autoSaveDelay: state.autoSaveDelay,
        showWordCount: state.showWordCount
      })
    }
  )
)

function applyTheme(theme: ThemeMode) {
  const root = document.documentElement

  if (theme === 'system') {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    root.classList.toggle('dark', systemDark)
  } else {
    root.classList.toggle('dark', theme === 'dark')
  }
}

// Initialize theme on load
if (typeof window !== 'undefined') {
  const stored = localStorage.getItem('quick-journal-ui')
  if (stored) {
    const { state } = JSON.parse(stored)
    if (state?.theme) {
      applyTheme(state.theme)
    }
  }

  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const state = useUIStore.getState()
    if (state.theme === 'system') {
      applyTheme('system')
    }
  })
}
