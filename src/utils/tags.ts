// Extract tags from content (e.g., #tag1 #tag2)
export function extractTags(content: string): string[] {
  const tagRegex = /#([\u4e00-\u9fa5\w-]+)/g
  const matches = content.match(tagRegex)
  if (!matches) return []

  // Remove # prefix and deduplicate
  const tags = matches.map(tag => tag.slice(1))
  return [...new Set(tags)]
}

// Highlight tags in content for display
export function highlightTags(content: string): string {
  return content.replace(
    /#([\u4e00-\u9fa5\w-]+)/g,
    '<span class="tag-highlight">#$1</span>'
  )
}

// Get tag color based on name (consistent hashing)
export function getTagColor(name: string): string {
  const colors = [
    'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    'bg-lime-100 text-lime-800 dark:bg-lime-900 dark:text-lime-200',
    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
    'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200',
    'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200',
    'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200',
    'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
    'bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200',
    'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900 dark:text-fuchsia-200',
    'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
  ]

  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }

  return colors[Math.abs(hash) % colors.length]
}

// Validate tag name
export function isValidTagName(name: string): boolean {
  return /^[\u4e00-\u9fa5\w-]+$/.test(name) && name.length > 0 && name.length <= 20
}
