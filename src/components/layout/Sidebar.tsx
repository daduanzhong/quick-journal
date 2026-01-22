import { useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home,
  Tag,
  Search,
  Settings,
  X,
  FileText
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { useUIStore } from '@/stores/uiStore'
import { useTagStore } from '@/stores/tagStore'
import { useEntryStore } from '@/stores/entryStore'
import { getTagColor } from '@/utils/tags'

const navItems = [
  { to: '/', icon: Home, label: '首页' },
  { to: '/search', icon: Search, label: '搜索' },
  { to: '/tags', icon: Tag, label: '标签' },
  { to: '/settings', icon: Settings, label: '设置' },
]

export function Sidebar() {
  const location = useLocation()
  const { sidebarOpen, setSidebarOpen } = useUIStore()
  const { tags, loadTags, selectedTag, setSelectedTag } = useTagStore()
  const { entries } = useEntryStore()

  useEffect(() => {
    loadTags()
  }, [loadTags])

  // Close sidebar on mobile when route changes
  useEffect(() => {
    if (window.innerWidth < 768) {
      setSidebarOpen(false)
    }
  }, [location.pathname, setSidebarOpen])

  // Get tag counts from entries
  const tagCounts = entries.reduce((acc, entry) => {
    entry.tags.forEach(tag => {
      acc[tag] = (acc[tag] || 0) + 1
    })
    return acc
  }, {} as Record<string, number>)

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x: sidebarOpen ? 0 : -260,
          width: 260,
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={cn(
          'fixed left-0 top-0 z-50 h-full border-r bg-background',
          'md:relative md:z-0 md:translate-x-0',
          !sidebarOpen && 'md:w-0 md:border-0'
        )}
      >
        <div className="flex h-12 md:h-14 items-center justify-between border-b px-3 md:px-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 md:h-6 md:w-6" />
            <span className="font-semibold text-sm md:text-base">Quick Journal</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 md:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <ScrollArea className="h-[calc(100vh-3rem)] md:h-[calc(100vh-3.5rem)]">
          <div className="p-4 space-y-4">
            {/* Navigation */}
            <nav className="space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <Separator />

            {/* Tags */}
            <div>
              <h3 className="mb-2 px-3 text-xs font-semibold uppercase text-muted-foreground">
                标签
              </h3>
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedTag(null)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors',
                    selectedTag === null
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <span>全部</span>
                  <Badge variant="secondary">{entries.length}</Badge>
                </button>

                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => setSelectedTag(tag.name)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors',
                      selectedTag === tag.name
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span className={cn('inline-block w-2 h-2 rounded-full', getTagColor(tag.name).split(' ')[0])} />
                      #{tag.name}
                    </span>
                    <Badge variant="secondary">{tagCounts[tag.name] || 0}</Badge>
                  </button>
                ))}

                {tags.length === 0 && (
                  <p className="px-3 py-2 text-xs text-muted-foreground">
                    暂无标签
                  </p>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </motion.aside>
    </>
  )
}
