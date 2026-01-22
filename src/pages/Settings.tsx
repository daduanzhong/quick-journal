import { useRef, useState } from 'react'
import { Settings as SettingsIcon, Download, Upload, Moon, Sun, Monitor, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useUIStore } from '@/stores/uiStore'
import { useEntryStore } from '@/stores/entryStore'
import { useTagStore } from '@/stores/tagStore'
import { exportService } from '@/services/exportService'
import { importService } from '@/services/importService'
import { cn } from '@/lib/utils'

export function Settings() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { theme, setTheme, autoSaveDelay, setAutoSaveDelay, showWordCount, setShowWordCount } = useUIStore()
  const { entries, loadEntries } = useEntryStore()
  const { ensureTagsExist, loadTags } = useTagStore()
  const [showClearDialog, setShowClearDialog] = useState(false)
  const [importMessage, setImportMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const handleExportMarkdown = () => {
    exportService.exportEntries(entries)
  }

  const handleExportJSON = () => {
    exportService.exportAsJSON(entries)
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const result = await importService.importFile(file)

    if (result.success) {
      // Import entries to database
      const { entryService } = await import('@/services/db')
      await entryService.bulkCreate(result.entries)

      // Ensure tags exist
      const allTags = [...new Set(result.entries.flatMap(e => e.tags))]
      await ensureTagsExist(allTags)

      // Reload data
      await loadEntries()
      await loadTags()

      setImportMessage({
        type: 'success',
        text: `成功导入 ${result.entries.length} 篇日记`
      })
    } else {
      setImportMessage({
        type: 'error',
        text: result.errors.join(', ')
      })
    }

    // Clear input
    e.target.value = ''

    // Clear message after 3 seconds
    setTimeout(() => setImportMessage(null), 3000)
  }

  const handleClearData = async () => {
    const { db } = await import('@/services/db')
    await db.entries.clear()
    await db.tags.clear()
    await loadEntries()
    await loadTags()
    setShowClearDialog(false)
  }

  const themeOptions = [
    { value: 'light' as const, icon: Sun, label: '浅色' },
    { value: 'dark' as const, icon: Moon, label: '深色' },
    { value: 'system' as const, icon: Monitor, label: '系统' },
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <SettingsIcon className="h-6 w-6" />
        <h1 className="text-2xl font-bold">设置</h1>
      </div>

      {/* Theme */}
      <Card>
        <CardHeader>
          <CardTitle>外观</CardTitle>
          <CardDescription>自定义应用的外观设置</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">主题</label>
            <div className="flex gap-2">
              {themeOptions.map(option => (
                <Button
                  key={option.value}
                  variant={theme === option.value ? 'default' : 'outline'}
                  onClick={() => setTheme(option.value)}
                  className="flex-1"
                >
                  <option.icon className="h-4 w-4 mr-2" />
                  {option.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Editor */}
      <Card>
        <CardHeader>
          <CardTitle>编辑器</CardTitle>
          <CardDescription>编辑器相关设置</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              自动保存延迟 (毫秒)
            </label>
            <Input
              type="number"
              value={autoSaveDelay}
              onChange={(e) => setAutoSaveDelay(Number(e.target.value))}
              min={100}
              max={5000}
              step={100}
              className="w-32"
            />
            <p className="text-xs text-muted-foreground mt-1">
              输入后等待多长时间自动保存 (100-5000ms)
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium">显示字数统计</label>
              <p className="text-xs text-muted-foreground">在编辑器底部显示字数和字符数</p>
            </div>
            <Button
              variant={showWordCount ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowWordCount(!showWordCount)}
            >
              {showWordCount ? '已开启' : '已关闭'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data */}
      <Card>
        <CardHeader>
          <CardTitle>数据管理</CardTitle>
          <CardDescription>导入、导出和管理你的日记数据</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground">
            当前共有 {entries.length} 篇日记
          </div>

          <Separator />

          <div className="space-y-2">
            <label className="text-sm font-medium">导出数据</label>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleExportMarkdown}>
                <Download className="h-4 w-4 mr-2" />
                导出 Markdown
              </Button>
              <Button variant="outline" onClick={handleExportJSON}>
                <Download className="h-4 w-4 mr-2" />
                导出 JSON 备份
              </Button>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <label className="text-sm font-medium">导入数据</label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.json"
              onChange={handleImport}
              className="hidden"
            />
            <Button variant="outline" onClick={handleImportClick}>
              <Upload className="h-4 w-4 mr-2" />
              导入文件
            </Button>
            <p className="text-xs text-muted-foreground">
              支持 Markdown (.md) 和 JSON 备份文件
            </p>
            {importMessage && (
              <p className={cn(
                'text-sm',
                importMessage.type === 'success' ? 'text-green-600' : 'text-destructive'
              )}>
                {importMessage.text}
              </p>
            )}
          </div>

          <Separator />

          <div className="space-y-2">
            <label className="text-sm font-medium text-destructive">危险操作</label>
            <Button
              variant="destructive"
              onClick={() => setShowClearDialog(true)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              清除所有数据
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle>关于</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Quick Journal v0.1.0
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            一款简洁的本地日记应用，你的数据完全存储在浏览器中。
          </p>
        </CardContent>
      </Card>

      {/* Clear data dialog */}
      <Dialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认清除数据</DialogTitle>
            <DialogDescription>
              此操作将永久删除所有日记和标签，且无法恢复。建议先导出备份。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowClearDialog(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleClearData}>
              确认清除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
