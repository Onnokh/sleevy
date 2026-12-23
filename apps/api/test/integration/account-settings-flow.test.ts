import { beforeAll, beforeEach, describe, expect, test } from "bun:test"
import { randomUUID } from "node:crypto"
import { Effect } from "effect"
import { Pool } from "pg"

import type { UserId } from "../../src/domain/SavedItem.js"
import { AccountSettingsRepository } from "../../src/modules/settings/AccountSettingsRepository.js"
import {
  cleanTestDatabase,
  setupTestDatabase,
  testDatabaseUrl,
  withTestDatabaseUrl,
} from "../lib/postgres.js"

const run = <A, E>(effect: Effect.Effect<A, E, AccountSettingsRepository>) =>
  withTestDatabaseUrl(() =>
    Effect.runPromise(effect.pipe(Effect.provide(AccountSettingsRepository.defaultLayer))))

const newUser = async () => {
  const userId = `integration-user-${randomUUID()}` as UserId
  const pool = new Pool({ connectionString: testDatabaseUrl })
  try {
    await pool.query(
      `insert into "user" (id, name, email, email_verified, created_at, updated_at)
       values ($1, 'Integration User', $2, true, now(), now())`,
      [userId, `${userId}@example.com`],
    )
  } finally {
    await pool.end()
  }
  return userId
}

beforeAll(async () => {
  await setupTestDatabase()
})

beforeEach(async () => {
  await cleanTestDatabase()
})

describe("account settings integration flow", () => {
  test("reads the Weekly Recap as on and not hidden for a new Account", async () => {
    const userId = await newUser()
    const settings = await run(AccountSettingsRepository.use((repo) => repo.findByUser(userId)))
    expect(settings).toEqual({ autoFiling: true, weeklyRecap: true, weeklyRecapHiddenWeek: null })
  })

  test("hides the Weekly Recap for one week, shows it again, and turns it off, each change leaving the rest alone", async () => {
    const userId = await newUser()
    const [hidden, shown, off] = await run(Effect.gen(function* () {
      const repo = yield* AccountSettingsRepository
      yield* repo.update(userId, { autoFiling: false })
      const hidden = yield* repo.update(userId, { weeklyRecapHiddenWeek: "2026-12-21" })
      const shown = yield* repo.update(userId, { weeklyRecapHiddenWeek: null })
      const off = yield* repo.update(userId, { weeklyRecap: false })
      return [hidden, shown, off] as const
    }))

    expect(hidden).toEqual({ autoFiling: false, weeklyRecap: true, weeklyRecapHiddenWeek: "2026-12-21" })
    expect(shown).toEqual({ autoFiling: false, weeklyRecap: true, weeklyRecapHiddenWeek: null })
    expect(off).toEqual({ autoFiling: false, weeklyRecap: false, weeklyRecapHiddenWeek: null })
  })
})
