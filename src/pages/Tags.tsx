import { useNavigate } from 'react-router-dom'
import { TagManager } from '@/components/tags/TagManager'
import { useTagStore } from '@/stores/tagStore'

export function Tags() {
  const navigate = useNavigate()
  const { selectedTag } = useTagStore()

  // If a tag is selected, navigate to home to show filtered results
  if (selectedTag) {
    navigate('/')
    return null
  }

  return (
    <div className="max-w-3xl mx-auto">
      <TagManager />
    </div>
  )
}
