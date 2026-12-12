import { expect, test } from "bun:test"
import { report } from "../../scripts/reading-cohorts.js"

const end = Date.UTC(2026, 11, 12)
const row = (id: string, name: string, hour: number, properties = {}) => ({
  identified_user_id: id, type: "custom_event", event_name: name,
  timestamp: new Date(end + (hour - 24 * 10) * 3600000).toISOString().slice(0, 19).replace("T", " "),
  properties: JSON.stringify(properties),
})

test("counts accounts once and excludes immature signups, resaves and repeated pairings", () => {
  const { cohorts: [previous, current], recapLast28Days } = report([
    row("a", "item_opened", 23), row("a", "item_opened", 22),
    row("a", "account_created", 0), row("b", "account_created", 0),
    row("a", "capture", 2, { result: "created", channel: "ios-share-extension" }),
    row("a", "client_connected", 3, { client: "raycast" }),
    row("a", "client_connected", 4, { client: "raycast" }),
    row("b", "capture", 1, { result: "updated" }), row("b", "item_opened", 24),
    row("a", "item_opened", 168, { source: "weekly-recap" }), row("c", "account_created", 72),
    row("z", "account_created", -720),
  ], end)
  expect(previous.accounts).toBe(1)
  expect(recapLast28Days).toEqual({ opens: 1, accounts: 1 })
  expect(current.accounts).toBe(2)
  expect(current.firstSave7d.percent).toBe(50)
  expect(current.opened24h.percent).toBe(50)
  expect(current.returned24hTo7d.count).toBe(1)
  expect(current.twoPairedClients7d.count).toBe(0)
  expect(current.twoObservedClients7d.count).toBe(1)
})

test("avoids misleading zeros when identity or observations are missing", () => {
  expect(report([], end).cohorts[1].opened24h.percent).toBeNull()
  expect(() => report([row("", "account_created", 0)], end)).toThrow("Missing identified account")
})
