import { useEffect, useState } from "react"

import { authClient } from "../../auth"
import { useOpenSavedItem } from "../../hooks/use-open-saved-item"
import type { SavedItem } from "../../sleevy/saved-items"
import { weeklyRecap } from "../../sleevy/weekly-recap"
import styles from "./weekly-recap.module.scss"

type Props = { items: readonly SavedItem[] }

export function WeeklyRecap(props: Props) {
  const id = authClient.useSession().data?.user.id
  return id ? <Recap key={id} {...props} storageKey={`sleevy:weekly-recap:${id}`} /> : null
}

function Recap({ items, storageKey }: Props & { storageKey: string }) {
  const onOpen = useOpenSavedItem(undefined, "weekly-recap")
  const [enabled, setEnabled] = useState(false)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    try { setEnabled(localStorage.getItem(storageKey) === "on") } catch { /* Session only */ }
    const refresh = () => setNow(new Date())
    window.addEventListener("focus", refresh)
    return () => window.removeEventListener("focus", refresh)
  }, [storageKey])

  const picks = weeklyRecap(items, now)
  if (!enabled && !picks.length) return null

  return (
    <section className={styles.recap} aria-label="Weekly recap">
      <label>
        <input type="checkbox" checked={enabled} onChange={(event) => {
          const checked = event.currentTarget.checked
          setEnabled(checked)
          try { localStorage.setItem(storageKey, checked ? "on" : "off") } catch { /* Session only */ }
        }} />
        Show up to three unread saves from last week in this browser
      </label>
      {enabled && (picks.length ? (
        <ul>
          {picks.map(item => (
            <li key={item.id}>
              <button type="button" onClick={() => onOpen(item)}>{item.title || item.host}</button>
            </li>
          ))}
        </ul>
      ) : <p>No unread saves from last week in this list.</p>)}
    </section>
  )
}
