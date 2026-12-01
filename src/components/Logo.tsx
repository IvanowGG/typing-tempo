/** A metronome: the brand mark of typing tempo. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg class="logo" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <path d="M11 3h10l6 26H5z" fill="var(--accent)" />
      <path d="M9.2 22h13.6l1.6 7H7.6z" fill="var(--ink-strong)" opacity=".9" />
      <g class="logo-arm">
        <line x1="16" y1="24" x2="16" y2="6" stroke="var(--paper)" stroke-width="2.2" stroke-linecap="round" />
        <circle cx="16" cy="10.5" r="2.4" fill="var(--paper)" />
      </g>
    </svg>
  );
}
