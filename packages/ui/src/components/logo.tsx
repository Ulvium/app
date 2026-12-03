import { type ComponentProps } from "solid-js"

export const Mark = (props: { class?: string }) => {
  return (
    <svg
      data-component="logo-mark"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 0 16 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path data-slot="logo-logo-mark-o" transform="translate(-2 0.3) scale(0.625)" d="M4 2l7 6v10.5a5 5 0 0010 0V8l7-6v16.5a12 12 0 01-24 0z" fill="var(--icon-strong-base)" />
    </svg>
  )
}

export const Splash = (props: Pick<ComponentProps<"svg">, "ref" | "class">) => {
  return (
    <svg
      ref={props.ref}
      data-component="logo-splash"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 0 80 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path transform="translate(-10 1.5) scale(3.125)" d="M4 2l7 6v10.5a5 5 0 0010 0V8l7-6v16.5a12 12 0 01-24 0z" fill="var(--icon-strong-base)" />
    </svg>
  )
}

export const Logo = (props: { class?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 234 42"
      fill="none"
      classList={{ [props.class ?? ""]: !!props.class }}
    >
      <g>
        <path d="M0 0Z" fill="var(--icon-weak-base)" />
        <path d="M0 6 L6 6 L6 12 L0 12ZM6 12 L12 12 L12 18 L6 18ZM12 18 L18 18 L18 24 L12 24ZM6 24 L12 24 L12 30 L6 30ZM0 30 L6 30 L6 36 L0 36Z" fill="var(--icon-base)" />
        <path d="M36 18 L48 18 L48 30 L36 30Z" fill="var(--icon-weak-base)" />
        <path d="M30 6 L36 6 L36 30 L48 30 L48 6 L54 6 L54 36 L30 36Z" fill="var(--icon-strong-base)" />
        <path d="M66 24 L78 24 L78 30 L66 30Z" fill="var(--icon-weak-base)" />
        <path d="M60 6 L66 6 L66 30 L84 30 L84 36 L60 36Z" fill="var(--icon-strong-base)" />
        <path d="M99 18 L105 18 L105 24 L99 24Z" fill="var(--icon-weak-base)" />
        <path d="M90 6 L96 6 L96 24 L99 24 L99 30 L105 30 L105 24 L108 24 L108 6 L114 6 L114 24 L111 24 L111 30 L108 30 L108 36 L96 36 L96 30 L93 30 L93 24 L90 24Z" fill="var(--icon-strong-base)" />
        <path d="M0 0Z" fill="var(--icon-weak-base)" />
        <path d="M120 6 L144 6 L144 12 L135 12 L135 30 L144 30 L144 36 L120 36 L120 30 L129 30 L129 12 L120 12Z" fill="var(--icon-strong-base)" />
        <path d="M156 18 L168 18 L168 30 L156 30Z" fill="var(--icon-weak-base)" />
        <path d="M150 6 L156 6 L156 30 L168 30 L168 6 L174 6 L174 36 L150 36Z" fill="var(--icon-strong-base)" />
        <path d="M186 24 L189 24 L189 36 L186 36Z" fill="var(--icon-weak-base)" />
        <path d="M180 6 L204 6 L204 36 L198 36 L198 12 L195 12 L195 24 L189 24 L189 12 L186 12 L186 36 L180 36Z" fill="var(--icon-strong-base)" />
        <path d="M0 0Z" fill="var(--icon-weak-base)" />
        <path d="M210 6 L234 6 L234 36 L210 36ZM216 12 L216 18 L228 18 L228 12Z" fill="var(--icon-base)" />
      </g>
    </svg>
  )
}
