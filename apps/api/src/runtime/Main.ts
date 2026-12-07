import { Effect, Schedule } from "effect"

import { ConnectCodeRepository } from "../modules/connect/ConnectCodeRepository.js"
import { ImageRecheck } from "../modules/metadata/ImageRecheck.js"
import { ContentPassageWorker } from "../modules/search/ContentPassageWorker.js"
import { appLayer } from "./AppLayer.js"
import { AppConfig } from "./Config.js"
import { makeApiWebHandler } from "./HttpApp.js"

const program = Effect.gen(function* () {
  const config = yield* AppConfig
  yield* ContentPassageWorker
  const fetch = yield* makeApiWebHandler

  const server = yield* Effect.acquireRelease(
    Effect.sync(() =>
      Bun.serve({
        port: config.http.port,
        fetch,
      }),
    ),
    // Runs on interruption (SIGTERM/SIGINT) thanks to BunRuntime.runMain.
    // `server.stop()` drains in-flight requests before resolving; the Postgres
    // pool is closed afterwards by SharedPool's own release (LIFO order).
    (server) =>
      Effect.log("Shutting down Sleevy API…").pipe(
        Effect.andThen(Effect.promise(() => server.stop())),
      ),
  )

  const portlessUrl = process.env.PORTLESS_URL
  yield* Effect.log(
    portlessUrl
      ? `Sleevy API listening on ${portlessUrl} (portless)`
      : `Sleevy API listening on ${server.url}`,
  )

  const connectCodes = yield* ConnectCodeRepository
  yield* connectCodes
    .cleanupExpired()
    .pipe(
      Effect.ignore({ log: true }),
      Effect.repeat(Schedule.spaced("1 hour")),
      Effect.forkDetach,
    )

  // The Image Recheck, once a day. The first pass starts a few minutes after
  // startup rather than at once, so a restart in development does not start a
  // pass on every file save. After a deploy, that first pass is what brings
  // already-stored image addresses in line with the current Image Check.
  const imageRecheck = yield* ImageRecheck
  yield* imageRecheck
    .recheckPublished()
    .pipe(
      Effect.ignore({ log: true }),
      Effect.repeat(Schedule.spaced("1 day")),
      Effect.delay("5 minutes"),
      Effect.forkDetach,
    )

  return yield* Effect.never
})

export const main = program.pipe(Effect.provide(appLayer))
