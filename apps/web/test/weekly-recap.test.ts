import { expect, test } from "bun:test"
import { lastWeekUnread, weekKey, weeklyRecap } from "../src/sleevy/weekly-recap"

test("shows at most three oldest unread saves from the previous local Monday to Sunday", () => {
  const item = (day: number, isRead = false) => ({ lastSavedAt: new Date(2026, 11, day).toISOString(), isRead })
  const now = new Date(2026, 11, 12)
  expect(weeklyRecap([item(7), item(6), item(5), item(4), item(2, true), item(0), item(-1)], now))
    .toEqual([item(0), item(4), item(5)])
  expect(weeklyRecap([item(6), item(7)], new Date(2026, 11, 14))).toEqual([item(7)])
})

test("keys a hidden recap to the Monday of the current local week", () => {
  expect(weekKey(new Date(2026, 11, 21, 0, 0))).toBe("2026-12-21")
  expect(weekKey(new Date(2026, 11, 27, 23, 59))).toBe("2026-12-21")
  expect(weekKey(new Date(2026, 11, 28))).toBe("2026-12-28")
})

test("counts every unread save from last week, not only the three it shows", () => {
  const item = (day: number) => ({ lastSavedAt: new Date(2026, 11, day).toISOString(), isRead: false })
  expect(lastWeekUnread([item(7), item(8), item(9), item(10), item(15)], new Date(2026, 11, 16))).toHaveLength(4)
})
