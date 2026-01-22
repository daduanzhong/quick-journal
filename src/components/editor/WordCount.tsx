import { useMemo } from 'react'
import { countWords, countCharacters } from '@/utils/markdown'

interface WordCountProps {
  content: string
}

export function WordCount({ content }: WordCountProps) {
  const stats = useMemo(() => ({
    words: countWords(content),
    characters: countCharacters(content)
  }), [content])

  return (
    <div className="flex items-center gap-4">
      <span>{stats.words} 字</span>
      <span>{stats.characters} 字符</span>
    </div>
  )
}
