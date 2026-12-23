import { eq } from "drizzle-orm"
import { Context, Effect, Layer } from "effect"

import type { UserId } from "../../domain/SavedItem.js"
import { PostgresClient } from "../persistence/PostgresClient.js"
import { accountSettingsTable } from "../persistence/schema.js"

export type AccountSettings = {
  readonly autoFiling: boolean
  readonly weeklyRecap: boolean
  /** The Monday (`YYYY-MM-DD`, local to the client) of the one week the Weekly Recap is hidden for. */
  readonly weeklyRecapHiddenWeek: string | null
}

export type AccountSettingsChange = { readonly [K in keyof AccountSettings]?: AccountSettings[K] | undefined }

/// What an Account without a row reads as: the settings a new Account starts
/// with. Accounts that existed before a setting shipped have a row that says
/// otherwise, written by the migration that added it.
const DEFAULTS: AccountSettings = {
  autoFiling: true,
  weeklyRecap: true,
  weeklyRecapHiddenWeek: null,
}

const toSettings = (row: typeof accountSettingsTable.$inferSelect): AccountSettings => ({
  autoFiling: row.autoFiling,
  weeklyRecap: row.weeklyRecap,
  weeklyRecapHiddenWeek: row.weeklyRecapHiddenWeek,
})

/// Only the settings the change names, so a setting that is left out keeps its value.
const named = (change: AccountSettingsChange) => {
  const set: { -readonly [K in keyof AccountSettings]?: AccountSettings[K] } = {}
  if (change.autoFiling !== undefined) set.autoFiling = change.autoFiling
  if (change.weeklyRecap !== undefined) set.weeklyRecap = change.weeklyRecap
  if (change.weeklyRecapHiddenWeek !== undefined) set.weeklyRecapHiddenWeek = change.weeklyRecapHiddenWeek
  return set
}

export class AccountSettingsRepository extends Context.Service<AccountSettingsRepository>()(
  "@app/modules/settings/AccountSettingsRepository",
  {
    make: Effect.gen(function* () {
      const { db } = yield* PostgresClient

      const findByUser = Effect.fn("AccountSettingsRepository.findByUser")(function* (userId: UserId) {
        const [row] = yield* db
          .select()
          .from(accountSettingsTable)
          .where(eq(accountSettingsTable.userId, userId))
          .limit(1)
        return row ? toSettings(row) : DEFAULTS
      })

      return {
        findByUser,

        // A setting that is left out keeps its value. The row is created by
        // the first change, from the defaults.
        update: Effect.fn("AccountSettingsRepository.update")(function* (userId: UserId, change: AccountSettingsChange) {
          const set = named(change)
          if (Object.keys(set).length === 0) return yield* findByUser(userId)

          const now = new Date()
          const [row] = yield* db
            .insert(accountSettingsTable)
            .values({ userId, ...set, updatedAt: now })
            .onConflictDoUpdate({
              target: accountSettingsTable.userId,
              set: { ...set, updatedAt: now },
            })
            .returning()
          return row ? toSettings(row) : yield* findByUser(userId)
        }),
      }
    }),
  },
) {
  static readonly layer = Layer.effect(AccountSettingsRepository, AccountSettingsRepository.make)

  static readonly defaultLayer = AccountSettingsRepository.layer.pipe(
    Layer.provide(PostgresClient.defaultLayer),
  )
}
