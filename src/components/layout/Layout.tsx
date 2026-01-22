import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { QuickEditor } from '@/components/editor/QuickEditor'
import { useUIStore } from '@/stores/uiStore'
import { useEntryStore } from '@/stores/entryStore'

export function Layout() {
  const { quickEditorOpen, setQuickEditorOpen } = useUIStore()
  const { loadEntries } = useEntryStore()

  // Load entries on mount
  useEffect(() => {
    loadEntries()
  }, [loadEntries])

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + N: New entry
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault()
        setQuickEditorOpen(true)
      }

      // Escape: Close quick editor
      if (e.key === 'Escape' && quickEditorOpen) {
        setQuickEditorOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [quickEditorOpen, setQuickEditorOpen])

  return (
    <TooltipProvider>
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex flex-1 flex-col">
          <Header />
          <main className="flex-1 p-3 md:p-6">
            <Outlet />
          </main>
        </div>
      </div>

      <QuickEditor
        open={quickEditorOpen}
        onOpenChange={setQuickEditorOpen}
      />
    </TooltipProvider>
  )
}
