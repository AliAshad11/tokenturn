// Inline SVG product icons (stroke style, currentColor). No emoji icons.
const paths = {
  ticket: <><path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v1a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1a2.5 2.5 0 0 0 0-5V8Z" /><path d="M13 6v2M13 11v2M13 16v2" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  alert: <><path d="M12 4 2.8 20h18.4L12 4Z" /><path d="M12 10v4.5M12 17.4v.1" /></>,
  monitor: <><rect x="3" y="4.5" width="18" height="12.5" rx="2" /><path d="M9 20.5h6M12 17v3.5" /></>,
  stethoscope: <><path d="M6 3.5v5a4 4 0 0 0 8 0v-5" /><path d="M6 3.5H4.5M14 3.5h1.5M10 12.5v3a4.5 4.5 0 0 0 9 0v-1.2" /><circle cx="19" cy="11" r="2.3" /></>,
  moon: <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />,
  bell: <><path d="M6 16.5v-5a6 6 0 0 1 12 0v5l1.5 3h-15L6 16.5Z" /><path d="M10 21a2.2 2.2 0 0 0 4 0" /></>,
  chart: <><path d="M4 4v16h16" /><path d="M8.5 16v-5M12.5 16V8M16.5 16v-8" /></>,
  trash: <><path d="M4.5 6h15M9.5 6V4h5v2M6.5 6l1 14h9l1-14M10 10.5v6M14 10.5v6" /></>,
  spark: <><path d="M12 3.5 13.8 9l5.7 3-5.7 3L12 20.5 10.2 15 4.5 12l5.7-3L12 3.5Z" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
};

export default function Icon({ name, size = 22, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
