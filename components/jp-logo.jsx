import { useId } from "react"

// JP monogram: a cyan-to-blue "V/J" stroke that flows into a violet-to-pink "P".
// Path data is shared with the ASCII hero so both render the exact same mark.
export const LOGO_VIEWBOX = 100
export const LOGO_STROKE = 11
export const LOGO_PATHS = {
  j: "M14 40 L36 72 L54 30",
  p: "M54 30 H72 A12 12 0 0 1 72 54 H60",
}
export const LOGO_COLORS = ["#22d3ee", "#3b82f6", "#8b5cf6", "#e04ef0"]

export default function JPLogo({ size = 32, withBackground = false, className, title = "Jose Pizarro" }) {
  const gradientId = `jp-logo-${useId().replace(/:/g, "")}`
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${LOGO_VIEWBOX} ${LOGO_VIEWBOX}`}
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={gradientId} x1="10" y1="60" x2="90" y2="35" gradientUnits="userSpaceOnUse">
          {LOGO_COLORS.map((color, i) => (
            <stop key={color} offset={i / (LOGO_COLORS.length - 1)} stopColor={color} />
          ))}
        </linearGradient>
      </defs>
      {withBackground && <circle cx="50" cy="50" r="50" fill="#07063a" />}
      <g fill="none" stroke={`url(#${gradientId})`} strokeWidth={LOGO_STROKE} strokeLinejoin="miter" strokeLinecap="butt">
        <path d={LOGO_PATHS.j} />
        <path d={LOGO_PATHS.p} />
      </g>
    </svg>
  )
}
