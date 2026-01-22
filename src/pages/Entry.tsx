import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { EntryDetail } from '@/components/journal/EntryDetail'
import { Editor } from '@/components/editor/Editor'
import { Button } from '@/components/ui/button'
import { useEntryStore } from '@/stores/entryStore'
import { useTagStore } from '@/stores/tagStore'
import { extractTags } from '@/utils/tags'
import type { JournalEntry } from '@/types'

export function Entry() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getEntryById, createEntry } = useEntryStore()
  const { ensureTagsExist } = useTagStore()
  const [entry, setEntry] = useState<JournalEntry | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [newContent, setNewContent] = useState('')

  const isNew = id === 'new'

  useEffect(() => {
    const loadEntry = async () => {
      if (isNew) {
        setIsLoading(false)
        return
      }

      if (id) {
        const found = await getEntryById(id)
        if (found) {
          setEntry(found)
        }
      }
      setIsLoading(false)
    }

    loadEntry()
  }, [id, isNew, getEntryById])

  const handleSaveNew = async () => {
    if (!newContent.trim()) return

    const tags = extractTags(newContent)
    await ensureTagsExist(tags)
    const newEntry = await createEntry(newContent)
    navigate(`/entry/${newEntry.id}`, { replace: true })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (isNew) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">新建日记</h1>
          <Button onClick={handleSaveNew} disabled={!newContent.trim()}>
            保存
          </Button>
        </div>

        <Editor
          value={newContent}
          onChange={setNewContent}
          placeholder="开始写作... (使用 #标签 来添加标签)"
          autoFocus
          className="min-h-[400px]"
        />
      </div>
    )
  }

  if (!entry) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <p>日记不存在</p>
        <Button
          variant="link"
          onClick={() => navigate('/')}
          className="mt-2"
        >
          返回首页
        </Button>
      </div>
    )
  }

  return <EntryDetail entry={entry} />
}
