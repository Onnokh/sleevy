import { useEffect, useState } from "react"
import { Link } from "@tanstack/react-router"
import { X } from "lucide-react"

import { authClient } from "../../auth"
import { type SavedItem, useDeleteItem, useMarkAsRead, useSetReadState } from "../../sleevy/saved-items"
import { lastWeekUnread, useWeeklyRecapPreference, weekKey } from "../../sleevy/weekly-recap"
import { SavedCard } from "../saved-card/saved-card"
import styles from "./weekly-recap.module.scss"

type Props = { readonly items: readonly SavedItem[] }

/** What the person just did with the card, in this visit: the line that takes its place says it and offers the way back. */
type JustDid = "hid" | "turned-off" | null

/**
 * The Weekly Recap: the three oldest saves from last week that are still
 * unread, above the Recents rows, in the rows Recents already uses. Reading
 * one lets the next take its place; when none are left the card goes.
 *
 * Its close button hides it until next Monday. The line that takes its place
 * offers Undo and Turn off, so turning it off for good is one more click from
 * the card itself, as well as a switch in Settings and a Command Palette
 * action. All of it is kept on the Account.
 */
export function WeeklyRecap({ items }: Props) {
  const accountId = authClient.useSession().data?.user.id
  const recap = useWeeklyRecapPreference(accountId)
  const markAsRead = useMarkAsRead("weekly-recap")
  const setReadState = useSetReadState()
  const deleteItem = useDeleteItem()
  const now = useNow()
  const [justDid, setJustDid] = useState<JustDid>(null)

  if (justDid === "hid") {
    return (
      <p className={styles.notice} role="status">
        <span className={styles.noticeText}>Hidden until Monday.</span>
        <button type="button" className={styles.noticeAction} onClick={() => { recap.showAgain(); setJustDid(null) }}>Undo</button>
        <button type="button" className={styles.noticeAction} onClick={() => { recap.setEnabled(false); setJustDid("turned-off") }}>Turn off Weekly Recap</button>
      </p>
    )
  }

  if (justDid === "turned-off") {
    return (
      <p className={styles.notice} role="status">
        <span className={styles.noticeText}>
          Weekly Recap is off. Turn it on again in <Link to="/settings" className={styles.noticeLink}>Settings</Link>.
        </span>
        <button type="button" className={styles.noticeAction} onClick={() => { recap.setEnabled(true); recap.showAgain(); setJustDid(null) }}>Undo</button>
      </p>
    )
  }

  const unread = lastWeekUnread(items, now)
  if (!accountId || !recap.isLoaded || !recap.enabled || recap.hiddenWeek === weekKey(now) || unread.length === 0) return null

  return (
    <section className={styles.card} aria-labelledby="weekly-recap-title">
      <header className={styles.header}>
        <h2 id="weekly-recap-title" className={styles.title}>From last week</h2>
        <span className={styles.count}>{unread.length} unread</span>
        <button
          type="button"
          className={styles.dismiss}
          aria-label="Hide until next week"
          title="Hide until next week"
          onClick={() => { recap.hideUntilNextWeek(now); setJustDid("hid") }}
        >
          <X size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </header>
      <ul className="item-list">
        {unread.slice(0, 3).map((item) => (
          <li key={item.id}>
            <SavedCard
              item={item}
              onOpen={(id) => markAsRead.mutate(id)}
              onSetReadState={(id, isRead) => setReadState.mutate({ id, isRead })}
              onDelete={(id) => deleteItem.mutate(id)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** The time, read again when the window comes back, so a tab left open over the weekend rolls to the new week. */
function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const refresh = () => setNow(new Date())
    window.addEventListener("focus", refresh)
    return () => window.removeEventListener("focus", refresh)
  }, [])
  return now
}
