import { useDialog } from "@opencode/ui/context/dialog"
import { createMemo, Show, type Accessor } from "solid-js"
import { useIntegrations } from "@/providers/catalog/integrations"
import { DialogConnectProvider, useProviderConnectController } from "@/providers/connect/dialog"
import { usePlatform } from "@/runtime/platform/platform"

// Ulvium's models are listed before anyone signs in, so nothing else on the screen says an account is
// missing. This strip under the composer does, until an account number (or a development key) is saved.
export function SignInNotice(props: { directory: Accessor<string | undefined>; onDone?: () => void }) {
  const integrations = useIntegrations(props.directory)
  const dialog = useDialog()
  const platform = usePlatform()

  const signedOut = createMemo(
    () =>
      integrations.ready() &&
      !integrations
        .list()
        .find((item) => item.id === "ulvium")
        ?.connections.some((connection) => connection.type === "credential" || connection.type === "env"),
  )

  const controller = useProviderConnectController()

  // Straight to Ulvium's own sign-in, with no list of other services in front of it.
  const open = () => {
    const directory = props.directory()

    controller.select("ulvium")
    void dialog.show(() => (
      <DialogConnectProvider
        directory={directory}
        defaultLocation={directory === undefined}
        controller={controller}
        standalone
        onDone={props.onDone}
      />
    ))
  }

  return (
    <Show when={signedOut()}>
      <div
        data-component="sign-in-notice"
        class="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 rounded-[10px] border border-[rgba(255,122,26,0.38)] bg-[rgba(255,110,20,0.07)] py-2 ps-3.5 pe-2 text-[13px] leading-[var(--line-height-compact)] tracking-[-0.04px]"
      >
        <span class="min-w-0 flex-1 text-v2-text-text-base">
          You are not signed in. Paste your account number to start.
        </span>
        <button
          type="button"
          class="h-7 shrink-0 rounded-[6px] px-2.5 text-v2-text-text-muted transition-colors duration-150 hover:text-v2-text-text-base"
          onClick={() => platform.openExternal("https://ulvium.com/signup")}
        >
          Get an account
        </button>
        <button
          type="button"
          class="h-7 shrink-0 rounded-[6px] bg-[#ff7a1a] px-3 font-[530] text-[#140a02] transition-[filter] duration-150 hover:brightness-110"
          onClick={open}
        >
          Sign in
        </button>
      </div>
    </Show>
  )
}
