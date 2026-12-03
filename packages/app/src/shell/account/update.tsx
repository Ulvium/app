import { createSignal, onCleanup, onMount, Show } from "solid-js"
import { usePlatform } from "@/runtime/platform/platform"

const LATEST = "https://dl.ulvium.com/latest"
const DOWNLOAD = "https://ulvium.com/download"
const EVERY_MS = 6 * 60 * 60 * 1000

/** True when `a` is a later x.y.z release than `b`. */
export function newerVersion(a: string, b: string) {
  const parse = (value: string) => value.replace(/^v/, "").split(/[.+-]/).slice(0, 3).map(Number)
  const [x, y] = [parse(a), parse(b)]

  if (x.some(Number.isNaN) || y.some(Number.isNaN)) return false

  for (let index = 0; index < 3; index++) {
    if ((x[index] ?? 0) !== (y[index] ?? 0)) return (x[index] ?? 0) > (y[index] ?? 0)
  }

  return false
}

/**
 * Says when a newer Ulvium is out and opens the download page. The desktop app is not signed, so it cannot replace
 * itself quietly; it reads one small text file (the newest version number) and leaves the installing to the person.
 */
export function UpdateChip() {
  const platform = usePlatform()
  const [latest, setLatest] = createSignal<string>()

  const check = () => {
    if (!platform.version) return
    void fetch(LATEST, { cache: "no-store" })
      .then((response) => (response.ok ? response.text() : ""))
      .then((text) => setLatest(text.trim() || undefined))
      .catch(() => undefined)
  }

  onMount(check)

  const timer = setInterval(check, EVERY_MS)
  onCleanup(() => clearInterval(timer))

  const available = () => {
    const value = latest()

    return value && platform.version && newerVersion(value, platform.version) ? value : undefined
  }

  return (
    <Show when={available()}>
      {(version) => (
        <button
          type="button"
          data-component="account-chip"
          data-state="update"
          title={`You have ${platform.version}. Opens the download page.`}
          onClick={() => platform.openExternal(DOWNLOAD)}
        >
          Update to {version()}
        </button>
      )}
    </Show>
  )
}
