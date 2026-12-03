import { Icon } from "@opencode/ui/icon"
import { createSignal, type JSX } from "solid-js"
import { useServerSDK } from "@/runtime/server/client"
import { useData } from "@/runtime/server/current"
import { showToast } from "@/shell/notifications/toast"

/**
 * Brings in a chat exported from ulvium.com/chat (or a session exported from another computer). The file holds the
 * whole conversation; it is read here and handed to the server on this computer, which adds it to the session list.
 */
export function ImportChat(props: {
  button: (props: { onClick: () => void; children: JSX.Element }) => JSX.Element
  labelClass: string
}) {
  const serverSDK = useServerSDK()
  const data = useData()
  const [busy, setBusy] = createSignal(false)
  let input: HTMLInputElement | undefined

  const read = async (file: File) => {
    if (busy()) return
    setBusy(true)
    try {
      const parsed: unknown = JSON.parse(await file.text())
      const transcript = parsed as { info?: { title?: string }; messages?: unknown }

      if (!transcript || typeof transcript !== "object" || !transcript.info || !Array.isArray(transcript.messages))
        throw new Error("This file is not an Ulvium chat export.")
      await serverSDK.api.experimental.session.import({
        ...(transcript as object),
        location: { directory: data.location.default().directory },
      } as never)
      showToast({
        title: "Chat imported",
        description: `"${transcript.info.title ?? "Chat"}" is in your sessions. Open it to continue.`,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)

      showToast({
        variant: "error",
        title: "Could not import the chat",
        description: /409|exist/i.test(message) ? "This chat is already in your sessions." : message,
      })
    } finally {
      setBusy(false)
      if (input) input.value = ""
    }
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        class="hidden"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]

          if (file) void read(file)
        }}
      />
      {props.button({
        onClick: () => input?.click(),
        children: (
          <>
            <Icon name="download" />
            <span class={props.labelClass}>{busy() ? "Importing…" : "Import chat"}</span>
          </>
        ),
      })}
    </>
  )
}
