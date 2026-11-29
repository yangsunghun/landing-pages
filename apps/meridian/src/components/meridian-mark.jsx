export function MeridianMark({ className = '', size = 18 }) {
  return (
    <svg
      className={`meridian-mark ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <circle className="meridian-mark__sphere" cx="16" cy="16" r="11.5" />
      <ellipse
        className="meridian-mark__orbit"
        cx="16"
        cy="16"
        rx="5.4"
        ry="11.5"
        transform="rotate(-18 16 16)"
      />
      <line className="meridian-mark__axis" x1="16" y1="2" x2="16" y2="30" />
      <line className="meridian-mark__equator" x1="4.5" y1="16" x2="27.5" y2="16" />
      <circle className="meridian-mark__node" cx="16" cy="16" r="1.7" />
    </svg>
  )
}
