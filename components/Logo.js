// TokenTurn logo: an amber queue ticket with perforation notches and a
// circular "turn" arrow — the next token turning over. Pure SVG, legible
// from 16px favicon to header size. Same artwork as app/icon.svg.
export function LogoMark({ size = 40, className, idSuffix = "tt", decorative = false }) {
  const gid = `tokenturn-bg-${idSuffix}`;
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": "TokenTurn logo" })}
      focusable="false"
    >
      {decorative ? null : <title>TokenTurn</title>}
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0e4f46" />
          <stop offset="1" stopColor="#082e2a" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${gid})`} />
      <path
        d="M17 18h30a7 7 0 0 1 7 7v3.5a4.5 4.5 0 0 0 0 9V41a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7v-3.5a4.5 4.5 0 0 0 0-9V25a7 7 0 0 1 7-7Z"
        fill="#f5b942"
      />
      <path
        d="M45 22.5v21"
        stroke="#0b3b36"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeDasharray="0.1 5.4"
        opacity="0.5"
      />
      <g transform="translate(14.5 20.5) scale(1.08)" fill="#0b3b36">
        <path d="M17.65 6.35A8 8 0 1 0 19.73 14h-2.08a6 6 0 1 1-1.41-6.24L13 11h7V4z" />
      </g>
    </svg>
  );
}

// Mark + wordmark lockup. `tagline` adds the small line under the name.
export default function Logo({ size = 40, tagline = false, idSuffix = "tt" }) {
  return (
    <span className="logo-lockup">
      {/* Decorative: the wordmark beside it already says TokenTurn. */}
      <LogoMark size={size} idSuffix={idSuffix} decorative />
      <span>
        TokenTurn
        {tagline ? <small>Token queue for small clinics</small> : null}
      </span>
    </span>
  );
}
