// Small inline icon set (no icon library needed).
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const I = ({ size = 18, className, children }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" {...base}>
    {children}
  </svg>
);
export const IconBooks = (p) => <I {...p}><path d="M4 5a2 2 0 0 1 2-2h4v16H6a2 2 0 0 0-2 2Z" /><path d="M10 3h4a2 2 0 0 1 2 2v14h-6" /><path d="m18 6 2.4.8a1 1 0 0 1 .6 1.3L18.2 19" /></I>;
export const IconPlus = (p) => <I {...p}><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></I>;
export const IconInbox = (p) => <I {...p}><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5.5 5h13L21 13v6H3v-6Z" /></I>;
export const IconSliders = (p) => <I {...p}><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></I>;
export const IconClose = (p) => <I {...p}><path d="M6 6l12 12M18 6 6 18" /></I>;
export const IconReset = (p) => <I {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></I>;
export const IconCheck = (p) => <I {...p}><path d="m5 12 5 5 9-10" /></I>;
export const IconPipette = (p) => <I {...p}><path d="m2 22 1-1h3l9-9" /><path d="M3 21v-3l9-9" /><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3Z" /></I>;
export const IconSearch = (p) => <I {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></I>;
export const IconUser = (p) => <I {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></I>;
