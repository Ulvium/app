import { RGBA, TextAttributes } from "@opentui/core"
import { useTerminalDimensions } from "@opentui/solid"
import { createEffect, createMemo, For, on, Show } from "solid-js"
import { useData } from "../context/data"
import { Keymap } from "../context/keymap"
import { useLocal } from "../context/local"
import { useLocation } from "../context/location"
import { useTuiApp, useTuiPaths } from "../context/runtime"
import { useTheme } from "../context/theme"
import { logo } from "../logo"

const ORANGE = RGBA.fromHex("#ff7a1a")

/**
 * The start screen's header: what is running, which model answers, whose account pays, and where the work happens,
 * each with the command that changes it. Everything a first run needs is on screen before anything is typed.
 */
export function Welcome() {
  const theme = useTheme()
  const app = useTuiApp()
  const data = useData()
  const local = useLocal()
  const location = useLocation()
  const paths = useTuiPaths()
  const shortcuts = Keymap.useShortcuts()
  const dimensions = useTerminalDimensions()

  const integration = () => data.location.integration.list(location.ref)?.find((item) => item.id === "ulvium")
  const known = () => data.location.integration.list(location.ref) !== undefined
  const signedIn = createMemo(
    () => integration()?.connections.some((item) => item.type === "credential" || item.type === "env") ?? false,
  )
  const limits = () => (signedIn() ? data.location.usage.limits(location.ref) : undefined)

  createEffect(
    on(signedIn, (value) => {
      if (!value) return
      data.location.usage.invalidate(location.ref)
      void data.location.usage.sync(location.ref).catch(() => undefined)
    }),
  )

  const account = () => {
    const info = limits()
    if (!info) return "Signed in"
    const hint = info.workspace.id ? ` •••• ${info.workspace.id}` : ""
    return `${info.workspace.name ?? "Signed in"}${hint}`
  }
  const windows = () => {
    const go = limits()?.go
    const name = limits()?.workspace.name
    if (!go || name === "No plan" || name === "Credits only") return ""
    // Max has a weekly limit only: its rolling window repeats the weekly one.
    const weeklyOnly = go.rolling.resetsAt === go.weekly.resetsAt && go.rolling.percent === go.weekly.percent
    return `${weeklyOnly ? "" : `5-hour ${Math.round(go.rolling.percent)}% · `}weekly ${Math.round(go.weekly.percent)}%`
  }

  const palette = () => shortcuts.get("command.palette.show")
  const folder = () => {
    const directory = location.current?.directory || paths.cwd
    return paths.home && directory.startsWith(paths.home) ? `~${directory.slice(paths.home.length)}` : directory
  }
  const wide = () => dimensions().width >= 72
  const label = (text: string) => <text fg={theme.text.muted}>{text.padEnd(9)}</text>
  const command = (text: string) => (
    <text fg={ORANGE} flexShrink={0}>
      {text}
    </text>
  )

  return (
    <box width="100%" maxWidth={92} flexShrink={0}>
      <box
        border
        borderStyle="rounded"
        borderColor={ORANGE}
        paddingLeft={2}
        paddingRight={2}
        paddingBottom={1}
        flexDirection="row"
        gap={4}
      >
        <Show when={wide() && dimensions().height >= 16}>
          <box flexShrink={0}>
            <For each={logo.left.map((line, index) => line + " " + logo.right[index])}>
              {(line) => (
                <text fg={theme.text.base} attributes={TextAttributes.BOLD} selectable={false}>
                  {line}
                </text>
              )}
            </For>
            <text fg={theme.text.muted}>The uncensored coding agent</text>
          </box>
        </Show>
        <box flexGrow={1} minWidth={0} paddingTop={1}>
          <Show when={!wide() || dimensions().height < 16}>
            <text fg={theme.text.base} attributes={TextAttributes.BOLD}>
              Ulvium <span style={{ fg: theme.text.muted }}>{app.version}</span>
            </text>
          </Show>
          <box flexDirection="row" gap={1}>
            {label("Model")}
            <text fg={theme.text.base} flexGrow={1} wrapMode="none" truncate>
              {local.model.parsed().model}
            </text>
            {command("/models")}
          </box>
          <box flexDirection="row" gap={1}>
            {label("Account")}
            <Show
              when={signedIn()}
              fallback={
                <text fg={theme.text.feedback.warning.base} flexGrow={1} wrapMode="none" truncate>
                  {known() ? "Not signed in" : "Checking…"}
                </text>
              }
            >
              <text fg={theme.text.base} flexGrow={1} wrapMode="none" truncate>
                {account()}
                <Show when={windows()}>
                  <span style={{ fg: theme.text.muted }}> · {windows()}</span>
                </Show>
              </text>
            </Show>
            {command(signedIn() ? "/usage" : "/login")}
          </box>
          <box flexDirection="row" gap={1}>
            {label("Folder")}
            <text fg={theme.text.base} flexGrow={1} wrapMode="none" truncate>
              {folder()}
            </text>
            {command("/open")}
          </box>
          <Show when={wide() && dimensions().height >= 16}>
            <box flexDirection="row" gap={1}>
              {label("Version")}
              <text fg={theme.text.muted}>{app.version}</text>
            </box>
          </Show>
        </box>
      </box>
      <Show when={dimensions().height >= 20}>
        <box paddingLeft={2} paddingTop={1}>
          <text fg={theme.text.muted}>
            Say what you want done and press enter. <span style={{ fg: theme.text.base }}>/</span> lists commands,{" "}
            <span style={{ fg: theme.text.base }}>@</span> attaches a file
            <Show when={palette()}>
              , <span style={{ fg: theme.text.base }}>{palette()}</span> opens everything
            </Show>
            .
          </text>
        </box>
      </Show>
    </box>
  )
}
