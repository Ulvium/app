import { createUniqueId, type ComponentProps } from "solid-js"

export function Wordmark(
  props: Pick<ComponentProps<"svg">, "class"> & { fade?: boolean; muted?: boolean; outline?: boolean },
) {
  const mask = createUniqueId()
  const maskGradient = createUniqueId()

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="24 0 186 42"
      fill="none"
      classList={{
        [props.class ?? ""]: !!props.class,
        "overflow-visible [&_path]:[vector-effect:non-scaling-stroke]": props.outline,
      }}
    >
      <g opacity={props.muted === false ? 1 : 0.6} class="[[data-color-scheme=dark]_&]:opacity-100">
        <g mask={props.fade === false ? undefined : `url(#${mask})`}>
          <g
            opacity={props.muted === false ? 1 : 0.16 * 0.7}
            fill={props.outline ? "none" : "currentColor"}
            stroke={props.outline ? "currentColor" : undefined}
            stroke-width={props.outline ? 1 : undefined}
          >
            <path pathLength={props.outline ? 1 : undefined} d="M30 6 L36 6 L36 30 L48 30 L48 6 L54 6 L54 36 L30 36Z" />
            <path pathLength={props.outline ? 1 : undefined} d="M60 6 L66 6 L66 30 L84 30 L84 36 L60 36Z" />
            <path pathLength={props.outline ? 1 : undefined} d="M90 6 L96 6 L96 24 L99 24 L99 30 L105 30 L105 24 L108 24 L108 6 L114 6 L114 24 L111 24 L111 30 L108 30 L108 36 L96 36 L96 30 L93 30 L93 24 L90 24Z" />
            <path pathLength={props.outline ? 1 : undefined} d="M120 6 L144 6 L144 12 L135 12 L135 30 L144 30 L144 36 L120 36 L120 30 L129 30 L129 12 L120 12Z" />
            <path pathLength={props.outline ? 1 : undefined} d="M150 6 L156 6 L156 30 L168 30 L168 6 L174 6 L174 36 L150 36Z" />
            <path pathLength={props.outline ? 1 : undefined} d="M180 6 L204 6 L204 36 L198 36 L198 12 L195 12 L195 24 L189 24 L189 12 L186 12 L186 36 L180 36Z" />
          </g>
        </g>
      </g>
      <defs>
        <mask id={mask} style="mask-type:alpha" maskUnits="userSpaceOnUse" x="24" y="0" width="186" height="42">
          <rect x="24" width="186" height="42" fill={`url(#${maskGradient})`} />
        </mask>
        <linearGradient id={maskGradient} x1="117" y1="22" x2="117" y2="42" gradientUnits="userSpaceOnUse">
          <stop stop-color="white" stop-opacity="0.7" />
          <stop offset="1" stop-color="white" stop-opacity="0" />
        </linearGradient>
      </defs>
    </svg>
  )
}
