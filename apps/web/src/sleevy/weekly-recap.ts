import { useCallback, useEffect } from "react"

import { useAccountSettings, useUpdateAccountSettings } from "./account-settings"

/** Monday at local midnight of the week `now` is in. Local calendar boundaries keep it there across DST. */
function startOfLocalWeek(now: Date) {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - (start.getDay() + 6) % 7)
  return start
}

/** The week `now` is in, as its Monday's local date: the key a hidden Weekly Recap is kept under. */
export function weekKey(now: Date) {
  const monday = startOfLocalWeek(now)
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${monday.getFullYear()}-${pad(monday.getMonth() + 1)}-${pad(monday.getDate())}`
}

/** Every unread save last saved during the previous Monday to Sunday, oldest first. */
export function lastWeekUnread<T extends { lastSavedAt: string; isRead: boolean }>(items: readonly T[], now: Date) {
  const end = startOfLocalWeek(now)
  const start = new Date(end)
  start.setDate(start.getDate() - 7)
  return items.filter(item => {
    const saved = Date.parse(item.lastSavedAt)
    return !item.isRead && saved >= start.getTime() && saved < end.getTime()
  }).sort((a, b) => Date.parse(a.lastSavedAt) - Date.parse(b.lastSavedAt))
}

/** The three the Weekly Recap shows: the oldest of last week's unread saves. */
export function weeklyRecap<T extends { lastSavedAt: string; isRead: boolean }>(items: readonly T[], now: Date) {
  return lastWeekUnread(items, now).slice(0, 3)
}

/*
 * The preference is an Account setting, so turning it off or hiding it on one
 * computer does it on all of them. It is on until the person turns it off;
 * hiding it only puts it away until next Monday.
 *
 * The first version kept an opt-in "on" or "off" in this browser. A stored
 * "off" is sent to the Account once and then removed, so nobody who turned it
 * off sees it come back.
 */
const legacyKey = (accountId: string) => `sleevy:weekly-recap:${accountId}`

export function useWeeklyRecapPreference(accountId: string | undefined) {
  const settings = useAccountSettings(Boolean(accountId))
  const { mutate } = useUpdateAccountSettings()
  const loaded = settings.data

  useEffect(() => {
    if (!accountId || !loaded) return
    let legacy: string | null = null
    try { legacy = localStorage.getItem(legacyKey(accountId)) } catch { return }
    if (legacy === null) return
    if (legacy === "off" && loaded.weeklyRecap) mutate({ weeklyRecap: false })
    try { localStorage.removeItem(legacyKey(accountId)) } catch { /* Nothing to clean up */ }
  }, [accountId, loaded, mutate])

  return {
    /** Whether the Account's value has arrived, so the card never shows and then goes. */
    isLoaded: Boolean(loaded),
    enabled: loaded?.weeklyRecap ?? false,
    hiddenWeek: loaded?.weeklyRecapHiddenWeek ?? null,
    setEnabled: useCallback((on: boolean) => mutate({ weeklyRecap: on }), [mutate]),
    hideUntilNextWeek: useCallback((now: Date) => mutate({ weeklyRecapHiddenWeek: weekKey(now) }), [mutate]),
    showAgain: useCallback(() => mutate({ weeklyRecapHiddenWeek: null }), [mutate]),
  }
}
