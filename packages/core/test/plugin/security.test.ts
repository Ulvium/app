import { describe, expect } from "bun:test"
import { DateTime, Effect } from "effect"
import { AppNodeBuilder } from "@opencode/core/effect/app-node-builder"
import { Command } from "@opencode/core/command"
import { Bus } from "@opencode/core/bus"
import { SecurityPlugin } from "@opencode/core/plugin/security"
import { Skill } from "@opencode/core/skill"
import { Session } from "@opencode/schema/session"
import { SessionInbox } from "@opencode/schema/session-inbox"
import { SessionMessage } from "@opencode/schema/session-message"
import type { PromptInput } from "@opencode/schema/prompt-input"
import { LayerNode } from "@opencode/util/effect/layer-node"
import { testEffect } from "../lib/effect"
import { host } from "./host"

const it = testEffect(AppNodeBuilder.build(LayerNode.group([Skill.node, Command.node, Bus.node])))

const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes)

describe("SecurityPlugin.Plugin", () => {
  it.effect("registers the security skills with their files and the commands that start them", () =>
    Effect.gen(function* () {
      const skill = yield* Skill.Service
      const command = yield* Command.Service
      const prompts: { text: string; skills?: PromptInput.Prompt["skills"]; delivery?: string }[] = []
      yield* SecurityPlugin.Plugin.effect(
        host({
          skill: { list: () => Effect.die("unused skill.list"), transform: skill.transform, reload: skill.reload },
          command: { list: () => Effect.die("unused command.list"), transform: command.transform, reload: command.reload },
          session: {
            prompt: (input) =>
              Effect.sync(() => {
                prompts.push({ text: input.text, skills: input.skills, delivery: input.delivery })
                return SessionInbox.User.make({
                  id: SessionMessage.ID.make("msg_test"),
                  sessionID: input.sessionID,
                  time: { created: DateTime.makeUnsafe(0) },
                  type: "user",
                  payload: { text: input.text },
                  delivery: input.delivery ?? "steer",
                })
              }),
          },
        }),
      )

      const ids = (yield* skill.list()).map((item) => item.id)
      expect(ids).toEqual(expect.arrayContaining(["security-lab", "security-tools", "pentest-report"]))

      const lab = yield* skill.get(Skill.ID.make("security-lab"))
      expect(lab?.content.startsWith("# Security lab and scope")).toBe(true)
      expect(lab?.content).not.toContain("<!--\n  Built-in skill")
      expect(yield* skill.files(Skill.ID.make("security-lab"))).toEqual(
        expect.arrayContaining(["Dockerfile", "compose.yaml", "scope.md"]),
      )
      const dockerfile = decode(
        yield* skill.read(Skill.ID.make("security-lab"), Skill.parseFilePath("Dockerfile")!),
      )
      expect(dockerfile).toContain("FROM kalilinux/kali-rolling")
      expect(yield* skill.files(Skill.ID.make("security-tools"))).toEqual(
        expect.arrayContaining(["nmap.md", "ffuf.md", "burp.md"]),
      )
      expect(yield* skill.files(Skill.ID.make("pentest-report"))).toEqual(
        expect.arrayContaining(["finding.md", "report.md"]),
      )

      for (const name of ["lab", "scope", "finding", "pentest-report"]) {
        expect(yield* command.get(name)).toMatchObject({ name })
      }

      yield* command.execute({
        name: "lab",
        invocation: { sessionID: Session.ID.make("ses_test"), prompt: { text: "  stop " }, delivery: "steer" },
      })
      yield* command.execute({
        name: "pentest-report",
        invocation: { sessionID: Session.ID.make("ses_test"), prompt: { text: "" }, delivery: "queue" },
      })

      expect(prompts[0]?.text).toContain("Action: stop")
      expect(prompts[0]?.skills).toEqual([{ id: Skill.ID.make("security-lab") }])
      expect(prompts[0]?.delivery).toBe("steer")
      expect(prompts[1]?.text).toContain("Requested format: Markdown, plus PDF")
      expect(prompts[1]?.skills).toEqual([{ id: Skill.ID.make("pentest-report") }])
      expect(prompts[1]?.delivery).toBe("queue")
    }),
  )
})
