import { intro, log, outro } from "@clack/prompts"
import { Effect } from "effect"
import { Commands } from "../commands"
import { Runtime } from "../../framework/runtime"
import { OPENCODE_VERSION } from "../../version"

// Ulvium never replaces itself. The upstream updater downloads from channels
// that publish a different product, so this command only says how to update:
// by running the installer again, which checks the download before installing.
export default Runtime.handler(
  Commands.commands.upgrade,
  Effect.fn("cli.upgrade")(function* () {
    intro("Upgrade")
    log.info(`Ulvium ${OPENCODE_VERSION} is installed. Ulvium does not update itself.`)
    log.message(
      process.platform === "win32"
        ? "To get the newest version, run this in PowerShell:\n\n  irm https://ulvium.com/install.ps1 | iex"
        : "To get the newest version, run:\n\n  curl -fsSL https://ulvium.com/install.sh | sh",
    )
    outro("Or download it from https://ulvium.com/download")
  }),
)
