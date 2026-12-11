# Ulvium

[Ulvium](https://ulvium.com) is an uncensored AI coding agent for macOS, Windows and Linux. It reads your repository, runs the commands you allow and shows every edit as a diff, on two models with no content filter and a 1M-token context. Sign-up needs no email, payment is in crypto, and prompts, code and replies are not stored.

This repository is the full source of the desktop app and the terminal agent you download from [ulvium.com/download](https://ulvium.com/download). It is public so you can check what it does on your machine instead of taking our word for it. Start with [PRIVACY.md](PRIVACY.md): it lists every place the app connects to, with links to the code that does it.

## Built on opencode

Ulvium is a fork of [opencode](https://github.com/anomalyco/opencode), the open source AI coding agent by the opencode team, released under the MIT licence. Almost all of the agent, the desktop app and the terminal interface is their work, and we are grateful for it. The original copyright notice is kept in [LICENSE](LICENSE).

What Ulvium changes:

- One built-in provider: the Ulvium API at `api.ulvium.com/v1`, with the models Scout 1 and Alpha 1. Other providers are switched off by policy ([`packages/core/src/config/ulvium.ts`](packages/core/src/config/ulvium.ts)).
- Sign-in with an Ulvium account number instead of an email or an OAuth account ([`packages/core/src/plugin/provider/ulvium.ts`](packages/core/src/plugin/provider/ulvium.ts)).
- Account and usage limits in the app and the terminal ([`packages/app/src/shell/account/`](packages/app/src/shell/account/)).
- Updates come from `dl.ulvium.com` ([`packages/cli/src/services/ulvium-update.ts`](packages/cli/src/services/ulvium-update.ts)).
- Branding, a new start screen, chat import, and the removal of features that do not apply (pairing, SSH and WSL targets, the upstream updater).

The full list is in the commit history after `e1524ce1`, which is opencode v2.4.4 as we imported it.

## Run it from source

You need [Bun](https://bun.sh) 1.4 or later.

```bash
bun install
bun run dev            # terminal agent
bun run dev:desktop    # desktop app
```

Sign in with your account number from [ulvium.com/account](https://ulvium.com/account). Without an account the app starts, but model requests are refused by the API.

## Security issues

Email hello@ulvium.com. Please do not open a public issue for a vulnerability.

## Licence

MIT. See [LICENSE](LICENSE).
