// Updating Ulvium from its own download host. The newest version's number is one short text file; a release is one
// archive per system plus a list of SHA-256 checksums. The archive is checked against that list before the running
// program is replaced, and the old program is put back if the swap fails.
import { execFile } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs/promises"
import path from "node:path"
import { promisify } from "node:util"

declare const ULVIUM_BUILD: string

const HOST = "https://dl.ulvium.com"
const run = promisify(execFile)

export function installCommand() {
  return process.platform === "win32"
    ? "irm https://ulvium.com/install.ps1 | iex"
    : "curl -fsSL https://ulvium.com/install.sh | sh"
}

/** The newest published version, e.g. "0.1.2". */
export async function latest(signal?: AbortSignal) {
  const response = await fetch(`${HOST}/latest`, {
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(8_000)]) : AbortSignal.timeout(8_000),
    cache: "no-store",
  })
  if (!response.ok) throw new Error(`The download host answered ${response.status}.`)
  return (await response.text()).trim()
}

/** True when `a` is a later release than `b`. Only plain x.y.z versions are published. */
export function newer(a: string, b: string) {
  const parse = (value: string) => value.replace(/^v/, "").split(/[.+-]/).slice(0, 3).map(Number)
  const [x, y] = [parse(a), parse(b)]
  if (x.some(Number.isNaN) || y.some(Number.isNaN)) return false
  for (let index = 0; index < 3; index++) {
    if ((x[index] ?? 0) !== (y[index] ?? 0)) return (x[index] ?? 0) > (y[index] ?? 0)
  }
  return false
}

/** The copy inside the desktop app is replaced with the app, never on its own. */
export function replaceable(executable: string) {
  return /^ulvium(\.exe)?$/i.test(path.basename(executable))
}

/** cli-linux-x64-baseline-musl -> ulvium-linux-x64-musl-baseline.tar.gz, as the release is published. */
export function archiveName(build = typeof ULVIUM_BUILD === "string" ? ULVIUM_BUILD : "") {
  const parts = build.replace(/^cli-/, "").split("-")
  if (parts.length < 2) throw new Error("This build does not know which download it came from.")
  const os = parts[0] === "win32" ? "windows" : parts[0]
  const flags = ["musl", "baseline"].filter((flag) => parts.slice(2).includes(flag))
  return `ulvium-${[os, parts[1], ...flags].join("-")}.${os === "windows" ? "zip" : "tar.gz"}`
}

export async function install(version: string, executable: string) {
  if (!replaceable(executable))
    throw new Error("This copy belongs to the desktop app. Download the new app from https://ulvium.com/download")
  const name = archiveName()
  const directory = path.dirname(executable)
  const work = await fs.mkdtemp(path.join(directory, ".ulvium-update-")).catch(() => {
    throw new Error(`Ulvium cannot write to ${directory}. Run the install command again instead.`)
  })
  try {
    const [sums, archive] = await Promise.all([
      fetch(`${HOST}/${version}/SHA256SUMS`, { signal: AbortSignal.timeout(20_000) }),
      fetch(`${HOST}/${version}/${name}`, { signal: AbortSignal.timeout(300_000) }),
    ])
    if (!sums.ok || !archive.ok) throw new Error(`Version ${version} could not be downloaded (${name}).`)
    const expected = (await sums.text())
      .split("\n")
      .map((line) => line.trim().split(/\s+/))
      .find((fields) => fields[1] === name)?.[0]
    const bytes = Buffer.from(await archive.arrayBuffer())
    const actual = createHash("sha256").update(bytes).digest("hex")
    if (!expected || expected !== actual)
      throw new Error("The download does not match its published checksum, so it was not installed.")

    const file = path.join(work, name)
    await fs.writeFile(file, bytes)
    // bsdtar, which macOS and Windows ship, reads both formats; GNU tar on Linux only ever gets the .tar.gz.
    await run("tar", ["-xf", file, "-C", work])
    const fresh = path.join(work, process.platform === "win32" ? "ulvium.exe" : "ulvium")
    await fs.chmod(fresh, 0o755)

    // A running program cannot be overwritten on Windows, but it can be renamed; elsewhere a rename swaps it whole.
    const old = `${executable}.old`
    await fs.rm(old, { force: true })
    await fs.rename(executable, old)
    try {
      await fs.rename(fresh, executable)
    } catch (error) {
      await fs.rename(old, executable)
      throw error
    }
    await fs.rm(old, { force: true }).catch(() => undefined)
  } finally {
    await fs.rm(work, { recursive: true, force: true }).catch(() => undefined)
  }
}
