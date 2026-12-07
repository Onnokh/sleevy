import { and, eq, exists, isNotNull, or, sql } from "drizzle-orm"
import { QueryBuilder } from "drizzle-orm/pg-core"
import { Context, Effect, Layer } from "effect"

import type { LinkId } from "../../domain/SavedItem.js"
import { PostgresClient } from "../persistence/PostgresClient.js"
import { linkMetadataTable, savedItemsTable } from "../persistence/schema.js"
import { publicSavedItemFilter } from "../profiles/PublicSavedItems.js"
import { ImageCheck, LINK_IMAGE_FIELDS, type LinkImages } from "./ImageCheck.js"

// The Image Check again, on the image addresses already stored in Link Metadata.
//
// Enrichment checks an address once, on the day the Link is saved. An image can
// break after that: the host removes it, a preview deployment expires, a site
// moves to a new domain. The Image Recheck runs the same check on the Links a
// Public Profile shows, once a day, so a crawler or a visitor is not given an
// address that has since broken or started to redirect. It writes what the
// Image Check decides and nothing else: a valid address becomes the address it
// resolved to, a broken one is removed, and an unknown one is kept.

export type LinkImageRow = { readonly linkId: string } & {
  readonly [Field in (typeof LINK_IMAGE_FIELDS)[number]]: string | null
}

export type ImageRecheckOutcome = {
  readonly linkId: string
  readonly before: LinkImages
  readonly after: Required<LinkImages>
  readonly changed: ReadonlyArray<(typeof LINK_IMAGE_FIELDS)[number]>
}

export const linkImages = (row: LinkImageRow): LinkImages => ({
  imageUrl: row.imageUrl ?? undefined,
  authorAvatarUrl: row.authorAvatarUrl ?? undefined,
  faviconUrl: row.faviconUrl ?? undefined,
  faviconLightUrl: row.faviconLightUrl ?? undefined,
  faviconDarkUrl: row.faviconDarkUrl ?? undefined,
})

/** The image fields the check changed. */
export const changedImageFields = (before: LinkImages, after: Required<LinkImages>) =>
  LINK_IMAGE_FIELDS.filter((field) => before[field] !== after[field])

export const linkImageColumns = {
  linkId: linkMetadataTable.linkId,
  imageUrl: linkMetadataTable.imageUrl,
  authorAvatarUrl: linkMetadataTable.authorAvatarUrl,
  faviconUrl: linkMetadataTable.faviconUrl,
  faviconLightUrl: linkMetadataTable.faviconLightUrl,
  faviconDarkUrl: linkMetadataTable.faviconDarkUrl,
}

export const hasAnyImage = or(
  ...LINK_IMAGE_FIELDS.map((field) => isNotNull(linkMetadataTable[field])),
)

// A Link that at least one Public Profile shows, by the shared filter. Passing
// the Saved Item's own owner column makes the filter hold for any Account.
const shownOnAPublicProfile = exists(
  new QueryBuilder()
    .select({ one: sql`1` })
    .from(savedItemsTable)
    .where(
      and(
        eq(savedItemsTable.linkId, linkMetadataTable.linkId),
        publicSavedItemFilter(savedItemsTable.userId),
      ),
    ),
)

export class ImageRecheck extends Context.Service<ImageRecheck>()(
  "@app/modules/metadata/ImageRecheck",
  {
    make: Effect.gen(function* () {
      const { db } = yield* PostgresClient
      const imageCheck = yield* ImageCheck

      /**
       * Checks the image addresses of one Link and, with `apply`, writes the
       * changed columns. A column is written only while it still holds the
       * address that was checked, so an Enrichment Job that stored a new
       * address in the meantime wins.
       */
      const recheckLink = Effect.fn("ImageRecheck.recheckLink")(function* (
        row: LinkImageRow,
        options: { readonly apply: boolean },
      ) {
        const before = linkImages(row)
        const after = yield* imageCheck.checkImages(before)
        const changed = changedImageFields(before, after)

        if (options.apply && changed.length > 0) {
          yield* db
            .update(linkMetadataTable)
            .set({
              ...Object.fromEntries(changed.map((field) => [field, after[field] ?? null])),
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(linkMetadataTable.linkId, row.linkId as LinkId),
                ...changed.map((field) => eq(linkMetadataTable[field], before[field] as string)),
              ),
            )
        }

        return { linkId: row.linkId, before, after, changed } satisfies ImageRecheckOutcome
      })

      return {
        recheckLink,

        /**
         * One pass over every Link a Public Profile shows. Links are checked
         * one after another, so no image host gets a burst of requests, and a
         * Link that fails is logged and skipped rather than ending the pass.
         */
        recheckPublished: Effect.fn("ImageRecheck.recheckPublished")(function* () {
          const rows = yield* db
            .select(linkImageColumns)
            .from(linkMetadataTable)
            .where(and(hasAnyImage, shownOnAPublicProfile))
            .orderBy(linkMetadataTable.linkId)

          let changedLinks = 0
          for (const row of rows) {
            const outcome = yield* recheckLink(row, { apply: true }).pipe(
              Effect.catchCause((cause) =>
                Effect.logWarning("image recheck failed for a Link", { linkId: row.linkId, cause }).pipe(
                  Effect.as(undefined),
                ),
              ),
            )
            if (outcome && outcome.changed.length > 0) changedLinks += 1
          }

          yield* Effect.logInfo("image recheck finished", { links: rows.length, changedLinks })
          return { links: rows.length, changedLinks }
        }),
      }
    }),
  },
) {
  static readonly layer = Layer.effect(ImageRecheck, ImageRecheck.make)

  static readonly defaultLayer = ImageRecheck.layer.pipe(
    Layer.provide(ImageCheck.defaultLayer),
    Layer.provide(PostgresClient.defaultLayer),
  )
}
