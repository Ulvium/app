// Ulvium's built-in configuration layer. It sits below every user and project
// config, so the app starts with the Ulvium provider and its models and
// nothing has to be set up by hand.
//
// ULVIUM_API_URL and the ULVIUM_MODEL_* variables exist for development, when
// the app talks to an upstream directly instead of the Ulvium gateway.

const env = (name: string, fallback: string) => process.env[name] || fallback

const model = (name: string, modelID: string) => ({
  name,
  modelID,
  limit: { context: 1_048_576, output: 65_536 },
  // Thinking is the person's choice: off, or on at one of the efforts the gateway takes.
  capabilities: { tools: true, reasoning: { supported: true, effort: ["none", "low", "high", "max"] } },
})

export const ULVIUM_PROVIDER_ID = "ulvium"

export const ulviumApiURL = () => env("ULVIUM_API_URL", "https://api.ulvium.com/v1")

export function ulviumBuiltinConfig() {
  return JSON.stringify({
    model: `${ULVIUM_PROVIDER_ID}/scout-1`,
    update: "disable",
    // Only the Ulvium provider is offered. Later statements win over earlier ones.
    policies: [
      { action: "provider.use", resource: "*", effect: "deny" },
      { action: "provider.use", resource: ULVIUM_PROVIDER_ID, effect: "allow" },
    ],
    providers: {
      [ULVIUM_PROVIDER_ID]: {
        name: "Ulvium",
        package: "@ai-sdk/openai-compatible",
        settings: {
          baseURL: ulviumApiURL(),
          // Set only in development; otherwise the signed-in token is used (plugin/provider/ulvium.ts).
          ...(process.env.ULVIUM_API_KEY ? { apiKey: "{env:ULVIUM_API_KEY}" } : {}),
        },
        models: {
          "scout-1": model("Scout 1", env("ULVIUM_MODEL_SCOUT", "scout-1")),
          "alpha-1": model("Alpha 1", env("ULVIUM_MODEL_ALPHA", "alpha-1")),
        },
      },
    },
  })
}
