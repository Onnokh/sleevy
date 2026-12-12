// Local calendar boundaries keep Monday at midnight even across DST.
export function weeklyRecap<T extends { lastSavedAt: string; isRead: boolean }>(items: readonly T[], now: Date) {
  const end = new Date(now)
  end.setHours(0, 0, 0, 0)
  end.setDate(end.getDate() - (end.getDay() + 6) % 7)
  const start = new Date(end)
  start.setDate(start.getDate() - 7)
  return items.filter(item => {
    const saved = Date.parse(item.lastSavedAt)
    return !item.isRead && saved >= start.getTime() && saved < end.getTime()
  }).sort((a, b) => Date.parse(a.lastSavedAt) - Date.parse(b.lastSavedAt)).slice(0, 3)
}
