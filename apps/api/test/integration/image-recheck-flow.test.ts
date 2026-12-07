import { beforeAll, beforeEach, describe, expect, test } from "bun:test"
import { randomUUID } from "node:crypto"
import { Effect, Layer } from "effect"
import { Pool } from "pg"

import { applyImageCheck, ImageCheck, type ImageCheckResult } from "../../src/modules/metadata/ImageCheck.js"
import { ImageRecheck } from "../../src/modules/metadata/ImageRecheck.js"
import { PostgresClient } from "../../src/modules/persistence/PostgresClient.js"
import {
  cleanTestDatabase,
  setupTestDatabase,
  testDatabaseUrl,
  withTestDatabaseUrl,
} from "../lib/postgres.js"

// The Image Check is replaced by fixed answers, so the test pins what the
// Image Recheck reads and writes, not what an image host answers.
const answers = new Map<string, ImageCheckResult>([
  ["https://img.test/moved.png", { _tag: "valid", url: "https://cdn.img.test/moved.png" }],
  ["https://img.test/gone.png", { _tag: "broken" }],
  ["https://img.test/busy.png", { _tag: "unknown" }],
])
const checked: string[] = []

const stubImageCheck = Layer.succeed(
  ImageCheck,
  ImageCheck.of({
    check: () => Effect.succeed({ _tag: "unknown" }),
    checkImages: (images) =>
      Effect.sync(() => {
        for (const value of Object.values(images)) if (value) checked.push(value)
        return applyImageCheck(images, answers)
      }),
  }),
)

const run = <A, E>(effect: Effect.Effect<A, E, ImageRecheck>) =>
  withTestDatabaseUrl(() =>
    Effect.runPromise(
      effect.pipe(
        Effect.provide(
          ImageRecheck.layer.pipe(
            Layer.provide(stubImageCheck),
            Layer.provide(PostgresClient.defaultLayer),
          ),
        ),
      ),
    ),
  )

const withPool = async <A>(work: (pool: Pool) => Promise<A>) => {
  const pool = new Pool({ connectionString: testDatabaseUrl })
  try {
    return await work(pool)
  } finally {
    await pool.end()
  }
}

const insertAccount = (visibility: "private" | "public") =>
  withPool(async (pool) => {
    const userId = randomUUID()
    await pool.query(
      `insert into "user" (id, name, email, email_verified, created_at, updated_at)
       values ($1, 'Recheck User', $2, true, now(), now())`,
      [userId, `${userId}@example.com`],
    )
    await pool.query(
      `insert into "profiles" (id, user_id, handle, visibility) values ($1, $2, $3, $4)`,
      [randomUUID(), userId, `h${userId.slice(0, 8)}`, visibility],
    )
    return userId
  })

const insertFolder = (userId: string, isPublished: boolean) =>
  withPool(async (pool) => {
    const folderId = randomUUID()
    await pool.query(
      `insert into "folders" (id, user_id, name, is_published) values ($1, $2, $3, $4)`,
      [folderId, userId, `Folder ${folderId.slice(0, 8)}`, isPublished],
    )
    return folderId
  })

const insertSavedLink = (
  userId: string,
  folderId: string | null,
  images: { readonly imageUrl?: string; readonly faviconUrl?: string },
) =>
  withPool(async (pool) => {
    const linkId = randomUUID()
    const url = `https://example.com/${linkId}`
    await pool.query(
      `insert into "links" (id, original_url, normalized_url, host) values ($1, $2, $2, 'example.com')`,
      [linkId, url],
    )
    await pool.query(
      `insert into "link_metadata" (link_id, favicon_url, image_url) values ($1, $2, $3)`,
      [linkId, images.faviconUrl ?? null, images.imageUrl ?? null],
    )
    await pool.query(
      `insert into "saved_items" (id, user_id, link_id, folder_id, tags) values ($1, $2, $3, $4, '{}')`,
      [randomUUID(), userId, linkId, folderId],
    )
    return linkId
  })

const imagesOf = (linkId: string) =>
  withPool(async (pool) => {
    const result = await pool.query(
      `select image_url, favicon_url from "link_metadata" where link_id = $1`,
      [linkId],
    )
    return result.rows[0] as { image_url: string | null; favicon_url: string | null }
  })

describe("Image Recheck", () => {
  beforeAll(async () => {
    await setupTestDatabase()
  })

  beforeEach(async () => {
    await cleanTestDatabase()
    checked.length = 0
  })

  test("rewrites the images of Links a Public Profile shows, and only those", async () => {
    const publicUser = await insertAccount("public")
    const privateUser = await insertAccount("private")
    const published = await insertFolder(publicUser, true)
    const unpublished = await insertFolder(publicUser, false)
    const privateFolder = await insertFolder(privateUser, true)

    const shown = await insertSavedLink(publicUser, published, {
      imageUrl: "https://img.test/moved.png",
      faviconUrl: "https://img.test/gone.png",
    })
    const busy = await insertSavedLink(publicUser, published, {
      imageUrl: "https://img.test/busy.png",
    })
    const inUnpublishedFolder = await insertSavedLink(publicUser, unpublished, {
      imageUrl: "https://img.test/gone.png",
    })
    const onPrivateProfile = await insertSavedLink(privateUser, privateFolder, {
      imageUrl: "https://img.test/gone.png",
    })
    const inNoFolder = await insertSavedLink(publicUser, null, {
      imageUrl: "https://img.test/gone.png",
    })

    const summary = await run(ImageRecheck.use((recheck) => recheck.recheckPublished()))

    expect(summary).toEqual({ links: 2, changedLinks: 1 })
    expect(await imagesOf(shown)).toEqual({
      image_url: "https://cdn.img.test/moved.png",
      favicon_url: null,
    })
    expect(await imagesOf(busy)).toEqual({ image_url: "https://img.test/busy.png", favicon_url: null })
    for (const hidden of [inUnpublishedFolder, onPrivateProfile, inNoFolder]) {
      expect(await imagesOf(hidden)).toEqual({ image_url: "https://img.test/gone.png", favicon_url: null })
    }
    expect(checked.sort()).toEqual([
      "https://img.test/busy.png",
      "https://img.test/gone.png",
      "https://img.test/moved.png",
    ])
  })

  test("leaves a column that changed after it was read", async () => {
    const userId = await insertAccount("public")
    const folderId = await insertFolder(userId, true)
    const linkId = await insertSavedLink(userId, folderId, { imageUrl: "https://img.test/gone.png" })

    // The row as it was read; an Enrichment Job has since stored a new image.
    const stale = {
      linkId,
      imageUrl: "https://img.test/gone.png",
      authorAvatarUrl: null,
      faviconUrl: null,
      faviconLightUrl: null,
      faviconDarkUrl: null,
    }
    await withPool((pool) =>
      pool.query(`update "link_metadata" set image_url = $2 where link_id = $1`, [
        linkId,
        "https://img.test/fresh.png",
      ]),
    )

    const outcome = await run(
      ImageRecheck.use((recheck) => recheck.recheckLink(stale, { apply: true })),
    )

    expect(outcome.changed).toEqual(["imageUrl"])
    expect(await imagesOf(linkId)).toEqual({ image_url: "https://img.test/fresh.png", favicon_url: null })
  })

  test("a dry run writes nothing", async () => {
    const userId = await insertAccount("public")
    const folderId = await insertFolder(userId, true)
    const linkId = await insertSavedLink(userId, folderId, { imageUrl: "https://img.test/gone.png" })

    const outcome = await run(
      ImageRecheck.use((recheck) =>
        recheck.recheckLink(
          {
            linkId,
            imageUrl: "https://img.test/gone.png",
            authorAvatarUrl: null,
            faviconUrl: null,
            faviconLightUrl: null,
            faviconDarkUrl: null,
          },
          { apply: false },
        ),
      ),
    )

    expect(outcome.changed).toEqual(["imageUrl"])
    expect(await imagesOf(linkId)).toEqual({ image_url: "https://img.test/gone.png", favicon_url: null })
  })
})
