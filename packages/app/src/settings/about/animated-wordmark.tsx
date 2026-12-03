import { createEffect, For, on, onCleanup } from "solid-js"
import { createStore } from "solid-js/store"
import { prefersReducedMotion } from "@opencode/ui/motion"

const target = ["gt", "u", "l", "v", "i", "u", "m", "cur"] as const

const choices = ["gt", "u", "l", "v", "i", "m", "cur"] as const

export function AnimatedWordmark(props: { active: boolean }) {
  const [state, setState] = createStore({ letters: [...target] })
  const timers = new Set<ReturnType<typeof setTimeout>>()

  createEffect(
    on(
      () => props.active,
      (active) => {
        timers.forEach(clearTimeout)
        timers.clear()

        if (!active || prefersReducedMotion()) {
          setState("letters", [...target])

          return
        }

        const starts = target.map(() => choices[Math.floor(Math.random() * choices.length)])
        const settles = target.map(() => 6 + Math.floor(Math.random() * 8))
        const last = Math.max(...settles)
        setState("letters", starts)

        Array.from({ length: last }, (_, index) => index + 1).forEach((tick) => {
          const timer = setTimeout(() => {
            setState(
              "letters",
              target.map((letter, index) =>
                tick >= settles[index] ? letter : choices[Math.floor(Math.random() * choices.length)],
              ),
            )
            timers.delete(timer)
          }, tick * 75)

          timers.add(timer)
        })
      },
    ),
  )

  onCleanup(() => timers.forEach(clearTimeout))

  return (
    <svg class="settings-about-wordmark" viewBox="0 0 234 42" aria-hidden="true">
      <defs>
        <symbol id="settings-about-letter-gt" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M0 0Z" />
          <path d="M0 6 L6 6 L6 12 L0 12ZM6 12 L12 12 L12 18 L6 18ZM12 18 L18 18 L18 24 L12 24ZM6 24 L12 24 L12 30 L6 30ZM0 30 L6 30 L6 36 L0 36Z" />
        </symbol>
        <symbol id="settings-about-letter-u" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M6 18 L18 18 L18 30 L6 30Z" />
          <path d="M0 6 L6 6 L6 30 L18 30 L18 6 L24 6 L24 36 L0 36Z" />
        </symbol>
        <symbol id="settings-about-letter-l" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M6 24 L18 24 L18 30 L6 30Z" />
          <path d="M0 6 L6 6 L6 30 L24 30 L24 36 L0 36Z" />
        </symbol>
        <symbol id="settings-about-letter-v" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M9 18 L15 18 L15 24 L9 24Z" />
          <path d="M0 6 L6 6 L6 24 L9 24 L9 30 L15 30 L15 24 L18 24 L18 6 L24 6 L24 24 L21 24 L21 30 L18 30 L18 36 L6 36 L6 30 L3 30 L3 24 L0 24Z" />
        </symbol>
        <symbol id="settings-about-letter-i" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M0 0Z" />
          <path d="M0 6 L24 6 L24 12 L15 12 L15 30 L24 30 L24 36 L0 36 L0 30 L9 30 L9 12 L0 12Z" />
        </symbol>
        <symbol id="settings-about-letter-m" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M6 24 L9 24 L9 36 L6 36Z" />
          <path d="M0 6 L24 6 L24 36 L18 36 L18 12 L15 12 L15 24 L9 24 L9 12 L6 12 L6 36 L0 36Z" />
        </symbol>
        <symbol id="settings-about-letter-cur" viewBox="0 0 24 42">
          <path class="settings-about-letter-shadow" d="M0 0Z" />
          <path d="M0 6 L24 6 L24 36 L0 36ZM6 12 L6 18 L18 18 L18 12Z" />
        </symbol>
      </defs>
      <For each={state.letters}>
        {(letter, index) => (
          <use href={`#settings-about-letter-${letter}`} x={index() * 30} width="24" height="42" />
        )}
      </For>
    </svg>
  )
}
