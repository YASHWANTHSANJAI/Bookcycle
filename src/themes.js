// Hero "universes" — colour palettes inspired by comic-book heroes.
// primary = main ink colour, secondary = contrast colour, accent = highlight / burst
export const THEMES = [
  { id: 'arc', name: 'Arc Reactor', tag: 'Red armour, gold trim, blue glow', primary: '#c8102e', secondary: '#f2b705', accent: '#3fd0ff', onPrimary: '#fff', onSecondary: '#111' },
  { id: 'web', name: 'Web Slinger', tag: 'Friendly neighbourhood red & blue', primary: '#e23636', secondary: '#1f4fbf', accent: '#ffe14d', onPrimary: '#fff', onSecondary: '#fff' },
  { id: 'shield', name: 'Super Soldier', tag: 'Star-spangled navy, red & white', primary: '#1d3a8a', secondary: '#d7263d', accent: '#f4f4f4', onPrimary: '#fff', onSecondary: '#fff' },
  { id: 'thunder', name: 'Thunder God', tag: 'Storm silver, sky blue, lightning', primary: '#2b59c3', secondary: '#9aa5b1', accent: '#ffd23f', onPrimary: '#fff', onSecondary: '#111' },
  { id: 'vibranium', name: 'Vibranium', tag: 'Royal purple & panther black', primary: '#6a2c91', secondary: '#1a1a1a', accent: '#c9a7ff', onPrimary: '#fff', onSecondary: '#fff' },
  { id: 'gamma', name: 'Gamma Rage', tag: 'Smash green & torn purple', primary: '#2f9e44', secondary: '#5b2a86', accent: '#c6f432', onPrimary: '#fff', onSecondary: '#fff' },
  { id: 'mystic', name: 'Mystic Arts', tag: 'Sorcerer orange & emerald teal', primary: '#ff7a1a', secondary: '#0f6e6e', accent: '#ffd166', onPrimary: '#111', onSecondary: '#fff' },
  { id: 'cosmic', name: 'Cosmic Spark', tag: 'Nebula magenta & starfield blue', primary: '#d6246e', secondary: '#24125f', accent: '#ffcb05', onPrimary: '#fff', onSecondary: '#fff' },
];

export const HEAD_FONTS = [
  { id: 'Bangers', label: 'Bangers', css: "'Bangers', 'Impact', cursive" },
  { id: 'Luckiest Guy', label: 'Luckiest Guy', css: "'Luckiest Guy', 'Impact', cursive" },
  { id: 'Bebas Neue', label: 'Bebas Neue', css: "'Bebas Neue', 'Impact', sans-serif" },
  { id: 'Anton', label: 'Anton', css: "'Anton', 'Impact', sans-serif" },
  { id: 'Permanent Marker', label: 'Permanent Marker', css: "'Permanent Marker', cursive" },
  { id: 'Black Ops One', label: 'Black Ops One', css: "'Black Ops One', 'Impact', cursive" },
];

export const BODY_FONTS = [
  { id: 'Comic Neue', label: 'Comic Neue', css: "'Comic Neue', 'Comic Sans MS', sans-serif" },
  { id: 'Inter', label: 'Inter', css: "'Inter', system-ui, sans-serif" },
  { id: 'Poppins', label: 'Poppins', css: "'Poppins', system-ui, sans-serif" },
  { id: 'Nunito', label: 'Nunito', css: "'Nunito', system-ui, sans-serif" },
  { id: 'Space Grotesk', label: 'Space Grotesk', css: "'Space Grotesk', system-ui, sans-serif" },
];

export const CARD_FRAMES = [
  { id: 'classic', label: 'Classic Panel' },
  { id: 'holo', label: 'Holo Foil' },
  { id: 'noir', label: 'Noir Ink' },
];

export const DEFAULT_PREFS = {
  theme: 'arc',
  mode: 'light',
  headFont: 'Bangers',
  bodyFont: 'Comic Neue',
  halftone: 2, // 0-3
  ink: 3, // border px 2-5
  tilt: true,
  fx: true,
  motion: true,
  cardFrame: 'classic',
  fontScale: 100, // %
};

export function getTheme(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

// Applies prefs as CSS variables on <html>
export function applyPrefs(p) {
  const t = getTheme(p.theme);
  const root = document.documentElement;
  const head = HEAD_FONTS.find((f) => f.id === p.headFont) || HEAD_FONTS[0];
  const body = BODY_FONTS.find((f) => f.id === p.bodyFont) || BODY_FONTS[0];
  root.style.setProperty('--primary', t.primary);
  root.style.setProperty('--secondary', t.secondary);
  root.style.setProperty('--accent', t.accent);
  root.style.setProperty('--on-primary', t.onPrimary);
  root.style.setProperty('--on-secondary', t.onSecondary);
  root.style.setProperty('--font-head', head.css);
  root.style.setProperty('--font-body', body.css);
  root.style.setProperty('--ink-w', `${p.ink}px`);
  root.style.setProperty('--dot-op', String([0, 0.08, 0.15, 0.24][p.halftone] ?? 0.15));
  root.style.setProperty('--tilt', p.tilt ? '1' : '0');
  root.style.fontSize = `${Math.min(120, Math.max(90, p.fontScale))}%`;
  root.dataset.mode = p.mode;
  root.dataset.motion = p.motion ? 'on' : 'off';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t.primary);
}
