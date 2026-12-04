// Nano-hex emblem with an open book inside: a liquid core in an assembling hexagon.
export default function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="logo-mark">
      <defs>
        <linearGradient id="lg-bc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--secondary)" />
        </linearGradient>
      </defs>
      <path className="logo-hex" d="M32 4 56 18v28L32 60 8 46V18Z" fill="none" stroke="url(#lg-bc)" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M32 15 46 23v18l-14 8-14-8V23Z" fill="none" stroke="url(#lg-bc)" strokeWidth="1.4" opacity=".4" />
      <path className="logo-book" d="M32 24c-3-2.4-7-3-11-2.4v17c4-.6 8 0 11 2.4 3-2.4 7-3 11-2.4v-17c-4-.6-8 0-11 2.4Z" fill="none" stroke="url(#lg-bc)" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M32 24v17" stroke="url(#lg-bc)" strokeWidth="2.2" />
      <circle className="logo-core" cx="32" cy="32" r="2.4" fill="url(#lg-bc)" />
    </svg>
  );
}
