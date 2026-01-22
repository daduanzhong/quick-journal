import { format, formatDistanceToNow, isToday, isYesterday, isThisWeek, isThisYear } from 'date-fns'
import { zhCN } from 'date-fns/locale'

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd', { locale: zhCN })
}

export function formatTime(date: Date): string {
  return format(date, 'HH:mm', { locale: zhCN })
}

export function formatDateTime(date: Date): string {
  return format(date, 'yyyy-MM-dd HH:mm', { locale: zhCN })
}

export function formatRelative(date: Date): string {
  if (isToday(date)) {
    return `今天 ${formatTime(date)}`
  }
  if (isYesterday(date)) {
    return `昨天 ${formatTime(date)}`
  }
  if (isThisWeek(date)) {
    return format(date, 'EEEE HH:mm', { locale: zhCN })
  }
  if (isThisYear(date)) {
    return format(date, 'M月d日 HH:mm', { locale: zhCN })
  }
  return format(date, 'yyyy年M月d日', { locale: zhCN })
}

export function formatRelativeShort(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true, locale: zhCN })
}

export function getDateGroup(date: Date): string {
  if (isToday(date)) return '今天'
  if (isYesterday(date)) return '昨天'
  if (isThisWeek(date)) return '本周'
  if (isThisYear(date)) return format(date, 'M月', { locale: zhCN })
  return format(date, 'yyyy年', { locale: zhCN })
}

export function groupEntriesByDate<T extends { createdAt: Date }>(
  entries: T[]
): Map<string, T[]> {
  const groups = new Map<string, T[]>()

  for (const entry of entries) {
    const key = getDateGroup(entry.createdAt)
    const existing = groups.get(key) || []
    existing.push(entry)
    groups.set(key, existing)
  }

  return groups
}
