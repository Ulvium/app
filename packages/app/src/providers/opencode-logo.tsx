export function OpenCodeLogo(props: { class?: string }) {
  return (
    <svg
      data-component="opencode-logo"
      aria-hidden="true"
      class={props.class}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path transform="scale(0.5)" d="M4 2l7 6v10.5a5 5 0 0010 0V8l7-6v16.5a12 12 0 01-24 0z" fill="currentColor" />
    </svg>
  )
}
