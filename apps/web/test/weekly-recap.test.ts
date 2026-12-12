import { expect, test } from "bun:test"
import { weeklyRecap } from "../src/sleevy/weekly-recap"

test("shows at most three oldest unread saves from the previous local Monday to Sunday", () => {
  const item = (day: number, isRead = false) => ({ lastSavedAt: new Date(2026, 11, day).toISOString(), isRead })
  const now = new Date(2026, 11, 12)
  expect(weeklyRecap([item(7), item(6), item(5), item(4), item(2, true), item(0), item(-1)], now))
    .toEqual([item(0), item(4), item(5)])
  expect(weeklyRecap([item(6), item(7)], new Date(2026, 11, 14))).toEqual([item(7)])
})
