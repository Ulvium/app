export * as UsageLimits from "./usage-limits.js"

import { UsageLimits } from "@opencode/schema/usage-limits"
import { makeLocationNode } from "@opencode/util/effect/app-node"
import { httpClient } from "@opencode/util/effect/app-node-platform"
import { Context, Duration, Effect, Layer, Schema } from "effect"
import { HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http"
import { ULVIUM_PROVIDER_ID, ulviumApiURL } from "./config/ulvium.js"
import { Integration } from "./integration.js"

export const Info = UsageLimits.Info
export type Info = UsageLimits.Info

export class UnavailableError extends Schema.TaggedError<UnavailableError>()("UsageLimits.UnavailableError", {
  message: Schema.String,
}) {}

export interface Interface {
  /** The usage limits of the OpenCode Console workspace this location is signed in to, if it is. */
  readonly get: () => Effect.Effect<Info | undefined, UnavailableError>
}

export class Service extends Context.Service<Service, Interface>()("@opencode/UsageLimits") {}

export const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const integrations = yield* Integration.Service
    const http = yield* HttpClient.HttpClient

    const get = Effect.fn("UsageLimits.get")(function* () {
      const connection = yield* integrations.connection.active(Integration.ID.make(ULVIUM_PROVIDER_ID))
      if (!connection) return undefined
      const credential = yield* integrations.connection
        .resolve(connection)
        .pipe(Effect.mapError((error) => new UnavailableError({ message: error.message })))
      const token = process.env.ULVIUM_API_KEY
        ? process.env.ULVIUM_API_KEY
        : !credential || credential.type === "external"
          ? undefined
          : credential.type === "oauth"
            ? credential.access
            : credential.key
      if (!token) return undefined
      const body = yield* readUlvium(http, token).pipe(
        Effect.timeoutOrElse({
          duration: Duration.seconds(15),
          orElse: () => Effect.fail(new UnavailableError({ message: "Ulvium usage timed out" })),
        }),
      )
      if (!body) return undefined
      const now = Date.now()
      // A window nothing has been used in has no reset time yet: it would run its full length from now.
      const window = (value: typeof UlviumWindow.Type, lengthMs: number) => ({
        percent: Math.min(100, Math.max(0, value.percent)),
        limited: value.percent >= 100,
        resetsAt: value.resets_at ? Date.parse(value.resets_at) : now + lengthMs,
      })
      const weekly = window(body.weekly, 7 * 24 * 3_600_000)
      return {
        // The account as the app may show it: the last four characters of the account number, and the plan's name.
        workspace: {
          id: body.account?.hint ?? "",
          name: body.plan.name,
          usageURL: `${ulviumApiURL().replace(/\/v1\/?$/, "").replace("//api.", "//")}/account`,
        },
        // Ulvium has a 5-hour and a weekly window; the schema's third window repeats the weekly one and is not shown.
        // A plan with a weekly limit only repeats the weekly window as the rolling one, which readers take as "no 5-hour limit".
        go: { rolling: body.five_hour_limit === false ? weekly : window(body.five_hour, 5 * 3_600_000), weekly, monthly: weekly },
        budgets: [],
      }
    })

    return Service.of({ get })
  }),
)

export const node = makeLocationNode({
  service: Service,
  layer,
  deps: [Integration.node, httpClient],
})

const UlviumWindow = Schema.Struct({ percent: Schema.Finite, resets_at: Schema.NullOr(Schema.String) })
const UlviumUsage = Schema.Struct({
  account: Schema.optional(Schema.Struct({ hint: Schema.NullOr(Schema.String) })),
  plan: Schema.Struct({ name: Schema.String }),
  // False on plans with a weekly limit only (Max).
  five_hour_limit: Schema.optional(Schema.Boolean),
  five_hour: UlviumWindow,
  weekly: UlviumWindow,
})

/** The account's plan and windows from the Ulvium gateway. A refused key (401) means signed out. */
function readUlvium(http: HttpClient.HttpClient, token: string) {
  return HttpClient.withScope(http)
    .execute(
      HttpClientRequest.get(`${ulviumApiURL().replace(/\/$/, "")}/usage`).pipe(
        HttpClientRequest.acceptJson,
        HttpClientRequest.bearerToken(token),
      ),
    )
    .pipe(
      Effect.flatMap((response) =>
        response.status === 401
          ? Effect.succeed(undefined)
          : HttpClientResponse.filterStatusOk(response).pipe(
              Effect.flatMap(HttpClientResponse.schemaBodyJson(UlviumUsage)),
            ),
      ),
      Effect.scoped,
      Effect.mapError((error) => new UnavailableError({ message: `Ulvium usage is unavailable: ${error.message}` })),
    )
}
