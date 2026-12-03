import type { IntegrationOAuthMethodRegistration } from "@opencode/plugin/effect/integration"
import { define } from "@opencode/plugin/effect/plugin"
import { Clock, Effect, Option, Schema } from "effect"
import { App } from "../../app.js"
import { ULVIUM_PROVIDER_ID, ulviumApiURL } from "../../config/ulvium.js"
import { Credential } from "../../credential.js"
import { Integration } from "../../integration.js"
import { Provider } from "../../provider.js"
import { credentialSettings } from "./credential-settings.js"

// Sign-in for the Ulvium gateway: a device-code flow (RFC 8628 style). The app shows a code, the
// person approves it in the browser at <gateway>/device, and the gateway answers the poll with a
// long-lived API token. The token has no refresh step; signing in again replaces it.

const methodID = Integration.MethodID.make("device")
const providerID = Provider.ID.make(ULVIUM_PROVIDER_ID)
const pollingSafetyMargin = 1000
const neverExpires = 8_640_000_000_000_000

const Device = Schema.Struct({
  device_code: Schema.String,
  user_code: Schema.String,
  verification_uri: Schema.String,
  verification_uri_complete: Schema.optional(Schema.String),
  expires_in: Schema.optional(Schema.Number),
  interval: Schema.optional(Schema.Number),
})

const Token = Schema.Struct({ access_token: Schema.String })

const DeviceError = Schema.Struct({
  error: Schema.optional(Schema.String),
  error_description: Schema.optional(Schema.String),
})
const decodeDeviceError = Schema.decodeUnknownOption(Schema.fromJsonString(DeviceError))

/** The gateway origin: the API URL without its trailing /v1. */
const origin = () => ulviumApiURL().replace(/\/v1\/?$/, "")

const device = (app: App.Info) =>
  ({
    integrationID: Integration.ID.make(ULVIUM_PROVIDER_ID),
    method: { id: methodID, type: "oauth", label: "Sign in to Ulvium" },
    authorize: () =>
      post(`${origin()}/auth/device`, { client_name: "Ulvium app" }, app).pipe(
        Effect.flatMap((response) =>
          response.ok
            ? decode(response, Device)
            : Effect.fail(new Error(`Ulvium sign-in could not start (${response.status}). Try again.`)),
        ),
        Effect.flatMap((value) =>
          Clock.currentTimeMillis.pipe(
            Effect.map((created) => ({
              mode: "auto" as const,
              url: value.verification_uri_complete ?? value.verification_uri,
              instructions: `Open ${value.verification_uri} and enter code: ${value.user_code}`,
              expiresAt: created + positiveSeconds(value.expires_in, 600) * 1000,
              callback: poll(value, app).pipe(Effect.map(credential)),
            })),
          ),
        ),
      ),
    // The token does not expire, so there is nothing to refresh.
    refresh: (value) => Effect.succeed(value),
  }) satisfies IntegrationOAuthMethodRegistration

export const UlviumPlugin = define({
  id: "ulvium.provider",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.integration.transform((editor) => {
      editor.update(ULVIUM_PROVIDER_ID, (integration) => {
        integration.name = "Ulvium"
      })
      // Primary, Mullvad-style: paste the account number. It is the API credential
      // itself, so there is no browser, no login, and nothing to sign into. The
      // browser device flow stays as a fallback for people who prefer it.
      editor.method.update({
        integrationID: ULVIUM_PROVIDER_ID,
        method: { type: "key", label: "Paste your account number" },
      })
      editor.method.update(device(ctx.app))
    })
    // The pasted account number, or a device-flow token, becomes the provider's API
    // key. ULVIUM_API_KEY, when set, wins (development).
    const signedIn = yield* credentialSettings(ctx, ULVIUM_PROVIDER_ID, (value) => {
      if (process.env.ULVIUM_API_KEY) return {}
      if (value.type === "oauth") return { apiKey: value.access }
      if (value.type === "key") return { apiKey: value.key }
      return {}
    })
    yield* ctx.provider.transform((providers) => {
      if (!providers.get(providerID)) return
      providers.update(providerID, (provider) => {
        provider.settings = Provider.mergeOverlay(provider.settings, signedIn.settings)
      })
    })
  }),
})

function credential(token: typeof Token.Type) {
  return Credential.OAuth.make({
    type: "oauth",
    methodID,
    refresh: token.access_token,
    access: token.access_token,
    expires: neverExpires,
  })
}

function poll(value: typeof Device.Type, app: App.Info): Effect.Effect<typeof Token.Type, unknown> {
  return Effect.gen(function* () {
    const expires = (yield* Clock.currentTimeMillis) + positiveSeconds(value.expires_in, 600) * 1000
    const loop = (interval: number): Effect.Effect<typeof Token.Type, unknown> =>
      Effect.gen(function* () {
        if ((yield* Clock.currentTimeMillis) >= expires) {
          return yield* Effect.fail(new Error("The sign-in code expired. Start sign-in again."))
        }
        const response = yield* post(`${origin()}/auth/device/token`, { device_code: value.device_code }, app)
        if (response.ok) return yield* decode(response, Token)
        const error = yield* Effect.promise(() => response.text()).pipe(
          Effect.map((body) => Option.getOrUndefined(decodeDeviceError(body))),
          Effect.orElseSucceed(() => undefined),
        )
        if (error?.error === "authorization_pending") {
          return yield* Effect.sleep(interval + pollingSafetyMargin).pipe(Effect.andThen(loop(interval)))
        }
        if (error?.error === "slow_down") {
          const next = interval + 5000
          return yield* Effect.sleep(next + pollingSafetyMargin).pipe(Effect.andThen(loop(next)))
        }
        if (error?.error === "access_denied") {
          return yield* Effect.fail(new Error(error.error_description ?? "Sign-in was declined."))
        }
        if (error?.error === "expired_token") {
          return yield* Effect.fail(new Error("The sign-in code expired. Start sign-in again."))
        }
        return yield* Effect.fail(
          new Error(`Ulvium sign-in failed (${response.status})${error?.error_description ? `: ${error.error_description}` : ""}`),
        )
      })
    return yield* loop(Math.max(positiveSeconds(value.interval, 5) * 1000, 1000))
  })
}

function post(url: string, body: Record<string, string>, app: App.Info) {
  return Effect.tryPromise({
    try: (signal) =>
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", "User-Agent": App.useragent(app) },
        body: JSON.stringify(body),
        signal,
      }),
    catch: (cause) => cause,
  })
}

function decode<S extends Schema.Decoder<unknown>>(response: Response, schema: S) {
  return Effect.promise(() => response.json()).pipe(Effect.map(Schema.decodeUnknownSync(schema)))
}

function positiveSeconds(value: unknown, fallback: number) {
  const seconds = Number(value)
  return Number.isFinite(seconds) && seconds > 0 ? seconds : fallback
}
