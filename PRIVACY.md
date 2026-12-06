# What leaves your machine

This page covers the client in this repository: the desktop app and the terminal agent. Each claim links to the code, so you can check it, and so can anyone you trust to read it for you.

## Where the app connects

| Destination | When | What is sent | Code |
|---|---|---|---|
| `api.ulvium.com/v1` | Every model request | Your prompt, the conversation so far, and whatever the agent reads to answer it (files, command output). Your account number or API token as the key. | [`config/ulvium.ts`](packages/core/src/config/ulvium.ts) |
| `api.ulvium.com` | Signing in | Your account number or a sign-in code. | [`plugin/provider/ulvium.ts`](packages/core/src/plugin/provider/ulvium.ts) |
| `api.ulvium.com/v1/usage` | Showing your usage limits | Your key, to read your own usage percentages. | [`usage-limits.ts`](packages/core/src/usage-limits.ts) |
| `dl.ulvium.com/latest` | Checking for an update | A plain request for the latest version number. No account details. | [`ulvium-update.ts`](packages/cli/src/services/ulvium-update.ts), [`update.tsx`](packages/app/src/shell/account/update.tsx) |
| `dl.ulvium.com/<version>/` | Installing an update you accepted in the terminal | Requests for the new binary and its `SHA256SUMS`, which are checked before install. | [`ulvium-update.ts`](packages/cli/src/services/ulvium-update.ts) |
| Anything you point the agent at | Only when the agent uses a tool | If you ask it to fetch a URL, run a command, or use an MCP server, that tool connects where you told it to. | [`tool/`](packages/core/src/tool/) |

Opening your account page or the docs opens your own browser at ulvium.com. The app sends nothing extra when it does.

## What is not sent

- **No telemetry or crash reports.** Sentry runs only when the app is built with a `VITE_SENTRY_DSN`, and OpenTelemetry only when you set `OTEL_EXPORTER_OTLP_ENDPOINT` yourself. Ulvium's release builds set neither. See [`sentry.ts`](packages/desktop/src/renderer/startup/sentry.ts) and [`cli/src/index.ts`](packages/cli/src/index.ts).
- **No session sharing.** The upstream feature that uploaded conversations to a share link is gone; the keybinds are kept only as deprecated stubs ([`keybind.ts`](packages/tui/src/config/keybind.ts)).
- **No other providers.** Requests to any provider other than Ulvium are denied by policy in [`config/ulvium.ts`](packages/core/src/config/ulvium.ts).

## What stays on your machine

Your sessions, messages and settings are stored in a local SQLite database:

- macOS and Linux: `~/.local/share/ulvium/ulvium.db`
- Windows: the matching folder under your user profile

The app never uploads this database. Delete the folder and the local history is gone.

## What this page cannot prove

This repository shows what the client does. It cannot show what happens on our servers after a request arrives. Our policy is that prompts, code and replies are not stored, and that we keep anonymous usage records (tokens and cost per request) so billing and limits work. That is a promise, not something you can verify from this code. See [ulvium.com/transparency](https://ulvium.com/transparency).

If you find the client sending something this page does not list, email hello@ulvium.com and we will fix the code or this page.
