/// <reference path="../markdown.d.ts" />

export * as SecurityPlugin from "./security.js"

// Security workflows built into Ulvium: an isolated tool lab with a scope file, guidance for
// nmap, ffuf and Burp Suite (through PortSwigger's MCP server), and findings that turn into a
// pentest report. Each is a skill with its files, plus a slash command that starts it.

import { define } from "@opencode/plugin/effect/plugin"
import { Effect } from "effect"
import { AbsolutePath } from "../schema.js"
import { Skill } from "../skill.js"
import labSkill from "./security/lab/SKILL.md" with { type: "text" }
import labDockerfile from "./security/lab/Dockerfile.txt" with { type: "text" }
import labCompose from "./security/lab/compose.yaml.txt" with { type: "text" }
import labScope from "./security/lab/scope.md" with { type: "text" }
import toolsSkill from "./security/tools/SKILL.md" with { type: "text" }
import toolsNmap from "./security/tools/nmap.md" with { type: "text" }
import toolsFfuf from "./security/tools/ffuf.md" with { type: "text" }
import toolsBurp from "./security/tools/burp.md" with { type: "text" }
import reportSkill from "./security/report/SKILL.md" with { type: "text" }
import reportFinding from "./security/report/finding.md" with { type: "text" }
import reportTemplate from "./security/report/report.md" with { type: "text" }

/** The leading HTML comment in each SKILL.md is a note for maintainers, not part of the skill. */
const body = (content: string) => content.replace(/^<!--[^]*?-->\s*/, "")

export const skills = [
  {
    id: "security-lab",
    name: "Security lab",
    description:
      "Use to start, check or stop Ulvium's isolated security lab (a Kali Linux container with nmap, ffuf, sqlmap and SecLists), to run security tools inside it, and to create or check the engagement's scope file (.ulvium/scope.md) before testing any target.",
    content: body(labSkill),
    files: { Dockerfile: labDockerfile, "compose.yaml": labCompose, "scope.md": labScope },
  },
  {
    id: "security-tools",
    name: "Security tools",
    description:
      "Use when running port scans, service enumeration, content discovery or web testing with nmap, ffuf or Burp Suite, including connecting Burp through its MCP server and reading tool output.",
    content: body(toolsSkill),
    files: { "nmap.md": toolsNmap, "ffuf.md": toolsFfuf, "burp.md": toolsBurp },
  },
  {
    id: "pentest-report",
    name: "Pentest report",
    description:
      "Use to record a confirmed security finding (.ulvium/pentest/findings/) and to turn recorded findings into a penetration test report in Markdown, HTML or PDF.",
    content: body(reportSkill),
    files: { "finding.md": reportFinding, "report.md": reportTemplate },
  },
] as const

export type SkillID = (typeof skills)[number]["id"]

export const commands: ReadonlyArray<{
  readonly name: string
  readonly description: string
  readonly skill: SkillID
  readonly template: string
  /** What $ARGUMENTS becomes when the user typed nothing after the command. */
  readonly empty: string
}> = [
  {
    name: "lab",
    description: "start, check or stop the security lab [start|status|stop]",
    skill: "security-lab",
    template:
      "Use the security-lab skill. Action: $ARGUMENTS",
    empty: "start (set the lab up first if needed, then check the scope file)",
  },
  {
    name: "scope",
    description: "set up or review the engagement scope",
    skill: "security-lab",
    template:
      "Use the security-lab skill to set up or review .ulvium/scope.md. Details from the user: $ARGUMENTS",
    empty: "none given",
  },
  {
    name: "finding",
    description: "record a confirmed security finding",
    skill: "pentest-report",
    template:
      "Use the pentest-report skill to record this finding from the current engagement. Use the evidence from this session; ask for anything missing rather than inventing it.\n\nFinding: $ARGUMENTS",
    empty: "the most recent confirmed issue in this session",
  },
  {
    name: "pentest-report",
    description: "write the pentest report from recorded findings [pdf|html|md]",
    skill: "pentest-report",
    template:
      "Use the pentest-report skill to write the report from the recorded findings. Requested format: $ARGUMENTS",
    empty: "Markdown, plus PDF if the tools for it are installed",
  },
]

export const Plugin = define({
  id: "ulvium.security",
  effect: Effect.fn(function* (ctx) {
    const registry = yield* Skill.Service
    // Skill.Service rather than ctx.skill, whose editor can't add a skill's files.
    yield* registry.transform((editor) => {
      for (const skill of skills) {
        editor.add(
          Skill.Info.make({
            id: Skill.ID.make(skill.id),
            name: Skill.Name.make(skill.name),
            description: skill.description,
            path: AbsolutePath.make(`skill://${skill.id}/SKILL.md`),
            content: skill.content,
          }),
          skill.files,
        )
      }
    })
    yield* ctx.command.transform((editor) => {
      for (const command of commands) {
        editor.add({
          name: command.name,
          description: command.description,
          execute: (input) =>
            ctx.session
              .prompt({
                ...input.prompt,
                sessionID: input.sessionID,
                text: command.template.replaceAll("$ARGUMENTS", () => input.prompt.text.trim() || command.empty),
                skills: [...(input.prompt.skills ?? []), { id: Skill.ID.make(command.skill) }],
                delivery: input.delivery,
              })
              .pipe(Effect.asVoid),
        })
      }
    })
  }),
})
