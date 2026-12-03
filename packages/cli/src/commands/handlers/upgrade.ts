import { intro, log, outro, spinner } from "@clack/prompts"
import { Effect } from "effect"
import { Commands } from "../commands"
import { Runtime } from "../../framework/runtime"
import { Updater } from "../../services/updater"
import * as UlviumUpdate from "../../services/ulvium-update"
import { OPENCODE_VERSION } from "../../version"

// Updates from Ulvium's own download host: looks up the newest version, downloads the archive for this system,
// checks it against the published SHA-256, then replaces this program.
export default Runtime.handler(
  Commands.commands.upgrade,
  Effect.fn("cli.upgrade")(function* () {
    const updater = yield* Updater.Service
    intro("Upgrade")
    const manual = () =>
      log.message(`To update by hand, run:\n\n  ${UlviumUpdate.installCommand()}\n\nOr download it from https://ulvium.com/download`)
    const found = yield* updater.check().pipe(
      Effect.catch((error) =>
        Effect.sync(() => ({ type: "unavailable" as const, message: error instanceof Error ? error.message : String(error) })),
      ),
    )
    if (!found) {
      outro(`Ulvium ${OPENCODE_VERSION} is the newest version.`)
      return
    }
    if (found.type === "installed") {
      outro(`Ulvium ${found.version} is installed. Start ulvium again to use it.`)
      return
    }
    if (found.type === "unavailable") {
      log.warn(found.message)
      manual()
      outro("Not updated.")
      return
    }
    const progress = spinner()
    progress.start(`Downloading Ulvium ${found.version}`)
    const failure = yield* updater.apply(found.version).pipe(
      Effect.as(undefined),
      Effect.catch((error) => Effect.succeed(error instanceof Error ? error.message : String(error))),
    )
    if (failure) {
      progress.stop("The update was not installed.")
      log.error(failure)
      manual()
      outro("Not updated.")
      return
    }
    progress.stop(`Ulvium ${found.version} installed.`)
    outro(`Updated from ${OPENCODE_VERSION} to ${found.version}.`)
  }),
)
