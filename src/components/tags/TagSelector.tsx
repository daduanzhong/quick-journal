import { useState, useMemo } from 'react'
import { Check, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { useTagStore } from '@/stores/tagStore'
import { getTagColor, isValidTagName } from '@/utils/tags'

interface TagSelectorProps {
  selectedTags: string[]
  onChange: (tags: string[]) => void
}

export function TagSelector({ selectedTags, onChange }: TagSelectorProps) {
  const { tags, createTag } = useTagStore()
  const [search, setSearch] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  const filteredTags = useMemo(() => {
    if (!search) return tags
    const lower = search.toLowerCase()
    return tags.filter(tag => tag.name.toLowerCase().includes(lower))
  }, [tags, search])

  const canCreateTag = useMemo(() => {
    if (!search) return false
    if (!isValidTagName(search)) return false
    return !tags.some(t => t.name.toLowerCase() === search.toLowerCase())
  }, [search, tags])

  const toggleTag = (tagName: string) => {
    if (selectedTags.includes(tagName)) {
      onChange(selectedTags.filter(t => t !== tagName))
    } else {
      onChange([...selectedTags, tagName])
    }
  }

  const handleCreateTag = async () => {
    if (!canCreateTag) return
    await createTag(search)
    toggleTag(search)
    setSearch('')
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {selectedTags.map(tag => (
          <Badge
            key={tag}
            className={cn('cursor-pointer', getTagColor(tag))}
            onClick={() => toggleTag(tag)}
          >
            #{tag}
            <span className="ml-1 text-xs opacity-70">×</span>
          </Badge>
        ))}

        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-1" />
              添加标签
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="start">
            <div className="p-2">
              <Input
                placeholder="搜索或创建标签..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8"
              />
            </div>

            {filteredTags.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <div className="max-h-48 overflow-y-auto">
                  {filteredTags.map(tag => (
                    <DropdownMenuItem
                      key={tag.id}
                      onClick={() => toggleTag(tag.name)}
                    >
                      <Check
                        className={cn(
                          'h-4 w-4 mr-2',
                          selectedTags.includes(tag.name) ? 'opacity-100' : 'opacity-0'
                        )}
                      />
                      <Badge className={getTagColor(tag.name)}>
                        #{tag.name}
                      </Badge>
                    </DropdownMenuItem>
                  ))}
                </div>
              </>
            )}

            {canCreateTag && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleCreateTag}>
                  <Plus className="h-4 w-4 mr-2" />
                  创建 "#{search}"
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
