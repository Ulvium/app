import { useDialog } from "@opencode/ui/context/dialog"
import { Menu } from "@opencode/ui/menu"
import { createEffect, createMemo, createSignal, For, on, onCleanup, type ParentProps, Show } from "solid-js"
import { useIntegrations } from "@/providers/catalog/integrations"
import { DialogConnectProvider, useProviderConnectController } from "@/providers/connect/dialog"
import { usePlatform } from "@/runtime/platform/platform"
import { useServerSDK } from "@/runtime/server/client"
import { ServerProvider, useData } from "@/runtime/server/current"
import { useGlobal } from "@/runtime/server/runtime"
import { useUsageFormat } from "@/usage/format"
import "./account.css"

const ULVIUM = "ulvium"

// How often the windows are read again while the app sits open. A finished turn reads them at once.
const REFRESH_MS = 120_000

/**
 * The Ulvium account, always in the titlebar: who is signed in (the last four characters of the account number), the
 * plan, and how much of the 5-hour and weekly windows is used. Signed out, it is the way to sign in.
 */
export function AccountChip(props: { signedInOnly?: boolean }) {
  const account = useAccount()
  const { signedIn, signIn, signOut, rows, plan, hint, highest, limited, inactive, ready, manage } = account

  return (
    <Show
      when={signedIn()}
      fallback={
        <Show when={ready() && !props.signedInOnly}>
          <button type="button" data-component="account-chip" data-state="signed-out" onClick={signIn}>
            Sign in
          </button>
        </Show>
      }
    >
      <Menu gutter={8} modal={false} placement="bottom-end">
        <Menu.Trigger
          as="button"
          type="button"
          data-component="account-chip"
          data-state={limited() ? "limited" : "signed-in"}
          aria-label={`Ulvium account${plan() ? `, ${plan()}` : ""}`}
        >
          <span data-slot="account-dot" aria-hidden="true" />
          <span class="truncate">{plan() || "Account"}</span>
          <Show when={rows().length > 0 && !inactive()}>
            <span data-slot="account-percent" class="tabular-nums">
              {highest()}%
            </span>
          </Show>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content data-slot="account-popover" data-owns-escape="">
            <div data-slot="account-head">
              <span data-slot="account-title">{plan() || "Ulvium account"}</span>
              <AccountNumber hint={hint()} />
            </div>
            <AccountWindows account={account} />
            <Menu.Separator />
            <Menu.Item onSelect={manage}>{inactive() ? "Choose a plan" : "Manage account"}</Menu.Item>
            <Menu.Item onSelect={signOut}>Sign out</Menu.Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu>
    </Show>
  )
}

/**
 * The same account, written out: the block at the foot of the sidebar, with both windows in view without a click.
 */
export function AccountPanel() {
  const account = useAccount()
  const { signedIn, signIn, signOut, plan, hint, inactive, ready, manage } = account

  return (
    <Show when={ready()}>
      <section data-component="account-panel" aria-label="Ulvium account">
        <Show
          when={signedIn()}
          fallback={
            <>
              <p data-slot="account-note">You are not signed in.</p>
              <button type="button" data-slot="account-sign-in" onClick={signIn}>
                Sign in
              </button>
            </>
          }
        >
          <div data-slot="account-head">
            <span data-slot="account-title" class="truncate">
              {plan() || "Ulvium account"}
            </span>
            <AccountNumber hint={hint()} />
          </div>
          <AccountWindows account={account} />
          <div data-slot="account-actions">
            <button type="button" onClick={manage}>
              {inactive() ? "Choose a plan" : "Manage account"}
            </button>
            <button type="button" onClick={signOut}>
              Sign out
            </button>
          </div>
        </Show>
      </section>
    </Show>
  )
}

function AccountNumber(props: { hint: string }) {
  return (
    <Show when={props.hint}>
      <span data-slot="account-number" class="tabular-nums" title="The last four characters of your account number">
        •••• {props.hint}
      </span>
    </Show>
  )
}

function AccountWindows(props: { account: ReturnType<typeof useAccount> }) {
  const format = useUsageFormat()

  return (
    <Show
      when={!props.account.inactive()}
      fallback={<p data-slot="account-note">This account has no active plan. Pick one to start.</p>}
    >
      <For each={props.account.rows()}>
        {(row) => (
          <div data-slot="account-window">
            <div data-slot="account-window-line">
              <span>{row.label}</span>
              <span class="tabular-nums" data-limited={row.limited ? "" : undefined}>
                {Math.round(row.percent)}%
              </span>
            </div>
            <div data-slot="account-track" data-limited={row.limited ? "" : undefined}>
              <i style={{ width: `${Math.min(100, Math.max(row.percent > 0 ? 2 : 0, row.percent))}%` }} />
            </div>
            <span data-slot="account-reset">
              {row.percent > 0 ? `Resets in ${format.duration(row.resetsAt)}` : "Nothing used yet"}
            </span>
          </div>
        )}
      </For>
    </Show>
  )
}

function useAccount() {
  const data = useData()
  const serverSDK = useServerSDK()
  const dialog = useDialog()
  const platform = usePlatform()
  const integrations = useIntegrations(() => undefined)
  const controller = useProviderConnectController()
  const [leaving, setLeaving] = createSignal(false)

  const signedIn = createMemo(
    () =>
      integrations
        .list()
        .find((item) => item.id === ULVIUM)
        ?.connections.some((connection) => connection.type === "credential" || connection.type === "env") ?? false,
  )

  const limits = () => (signedIn() ? data.location.usage.limits() : undefined)

  const reload = () => {
    data.location.usage.invalidate()
    void data.location.usage.sync().catch(() => undefined)
  }

  createEffect(
    on(signedIn, (value) => {
      if (value) reload()
    }),
  )
  onCleanup(data.on("session.execution.succeeded", () => signedIn() && reload()))

  const timer = setInterval(() => signedIn() && reload(), REFRESH_MS)
  onCleanup(() => clearInterval(timer))

  const signIn = () => {
    controller.select(ULVIUM)
    void dialog.show(() => <DialogConnectProvider defaultLocation controller={controller} standalone />)
  }

  const signOut = () => {
    if (leaving()) return
    setLeaving(true)
    void serverSDK.api.integration
      .get({ integrationID: ULVIUM, location: undefined })
      .then((integration) =>
        Promise.all(
          (integration.data?.connections.filter((item) => item.type === "credential") ?? []).map((credential) =>
            serverSDK.api.credential.remove({ credentialID: credential.id }),
          ),
        ),
      )
      .then(() => data.location.integration.sync(data.location.default()))
      .catch(() => undefined)
      .finally(() => {
        setLeaving(false)
        data.location.usage.invalidate()
      })
  }

  const rows = createMemo(() => {
    const go = limits()?.go

    if (!go) return []

    // Max has a weekly limit only: its rolling window repeats the weekly one.
    const weeklyOnly = go.rolling.resetsAt === go.weekly.resetsAt && go.rolling.percent === go.weekly.percent

    return [...(weeklyOnly ? [] : [{ label: "5-hour limit", ...go.rolling }]), { label: "Weekly limit", ...go.weekly }]
  })

  const plan = () => limits()?.workspace.name ?? ""
  const hint = () => limits()?.workspace.id ?? ""
  const highest = () => Math.round(Math.max(0, ...rows().map((row) => row.percent)))
  const limited = () => rows().some((row) => row.limited)
  // A plan that serves nothing has no windows worth showing.
  const inactive = () => plan() === "No plan" || plan() === "Credits only"

  return {
    signedIn,
    signIn,
    signOut,
    rows,
    plan,
    hint,
    highest,
    limited,
    inactive,
    ready: () => integrations.ready(),
    manage: () => platform.openExternal(limits()?.workspace.usageURL ?? "https://ulvium.com/account"),
  }
}

/**
 * The titlebar and the sidebar sit outside any one server's screens, so the account there reads the first server the
 * app knows: the one on this computer.
 */
export function AccountServer(props: ParentProps) {
  const global = useGlobal()
  const connection = createMemo(() => global.servers.list()[0])

  return (
    <Show when={connection()} keyed>
      {(conn) => <ServerProvider conn={conn}>{props.children}</ServerProvider>}
    </Show>
  )
}
