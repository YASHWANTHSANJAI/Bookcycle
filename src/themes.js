// BookCycle nanotech theme: the same "suit" system as SeniorConnect and the portfolio.
// Every colour in the UI derives from these values (applied as CSS variables on <html>).
export const SUITS = {
  'mark-85': {
    name: 'Mark 85', tag: 'Nano red & gold',
    bg: '#0a0506', bg2: '#1c0a0d', surface: '#170c0f',
    primary: '#ff4d5e', secondary: '#ffc14d', tertiary: '#ffd98a',
    text: '#fff1ec', muted: '#bb9a93', onPrimary: '#1a0306',
  },
  'nano-arc': {
    name: 'Nano Arc', tag: 'Reactor blue',
    bg: '#030913', bg2: '#06192d', surface: '#0a1626',
    primary: '#3fd8ff', secondary: '#8b7bff', tertiary: '#ffc861',
    text: '#e8f4ff', muted: '#8aa2bf', onPrimary: '#021320',
  },
  'bleeding-edge': {
    name: 'Bleeding Edge', tag: 'Black & gold',
    bg: '#050505', bg2: '#17130a', surface: '#121110',
    primary: '#ffcf5c', secondary: '#ff6a3d', tertiary: '#ffe9a8',
    text: '#f7f2e6', muted: '#a59c88', onPrimary: '#1a1203',
  },
  rescue: {
    name: 'Rescue', tag: 'Violet & silver',
    bg: '#07060f', bg2: '#15102b', surface: '#110f20',
    primary: '#9b87ff', secondary: '#cfd8e8', tertiary: '#ffb8e1',
    text: '#f1efff', muted: '#9c97ba', onPrimary: '#0c0820',
  },
  vibranium: {
    name: 'Vibranium', tag: 'Wakandan purple',
    bg: '#05030a', bg2: '#140a26', surface: '#0f0a1a',
    primary: '#b973ff', secondary: '#3fe0c0', tertiary: '#e3c3ff',
    text: '#f3ecff', muted: '#a194ba', onPrimary: '#12041f',
  },
  stealth: {
    name: 'Stealth', tag: 'Monochrome',
    bg: '#060708', bg2: '#121418', surface: '#101215',
    primary: '#e9eef5', secondary: '#7f8ea3', tertiary: '#c9d2de',
    text: '#f1f4f8', muted: '#8b95a3', onPrimary: '#0b0d10',
  },
  'liquid-silver': {
    name: 'Liquid Silver', tag: 'Light mode',
    bg: '#edf1f7', bg2: '#d9e2f0', surface: '#ffffff',
    primary: '#0a66ff', secondary: '#e8344e', tertiary: '#b7791f',
    text: '#0d1726', muted: '#56667e', onPrimary: '#ffffff', light: true,
  },
};

export const DISPLAY_FONTS = {
  rajdhani: { name: 'Rajdhani', css: "'Rajdhani', system-ui, sans-serif", note: 'Tech' },
  orbitron: { name: 'Orbitron', css: "'Orbitron', system-ui, sans-serif", note: 'Futuristic' },
  exo: { name: 'Exo 2', css: "'Exo 2', system-ui, sans-serif", note: 'Sleek' },
  grotesk: { name: 'Space Grotesk', css: "'Space Grotesk', system-ui, sans-serif", note: 'Modern' },
  saira: { name: 'Saira', css: "'Saira', system-ui, sans-serif", note: 'Sporty' },
  chakra: { name: 'Chakra Petch', css: "'Chakra Petch', system-ui, sans-serif", note: 'Angular' },
};

export const BODY_FONTS = {
  inter: { name: 'Inter', css: "'Inter', system-ui, sans-serif", note: 'Clean' },
  nunito: { name: 'Nunito', css: "'Nunito', system-ui, sans-serif", note: 'Friendly' },
  poppins: { name: 'Poppins', css: "'Poppins', system-ui, sans-serif", note: 'Round' },
  system: { name: 'System', css: "system-ui, -apple-system, 'Segoe UI', sans-serif", note: 'Native' },
};

export const SHAPES = { fluid: { name: 'Fluid', r: 22 }, balanced: { name: 'Balanced', r: 14 }, sharp: { name: 'Sharp', r: 5 } };
export const MOTIONS = { full: { name: 'Full', speed: 1 }, calm: { name: 'Calm', speed: 1.7 }, off: { name: 'Off', speed: 0.001 } };
export const BACKGROUNDS = { particles: 'Nanoparticles', aurora: 'Liquid aurora', grid: 'Blueprint grid', none: 'Plain' };
export const DENSITIES = { comfy: { name: 'Comfortable', k: 1 }, compact: { name: 'Compact', k: 0.78 } };
export const CARD_LAYOUTS = { grid: 'Grid', list: 'List', tiles: 'Large tiles' };
export const CARD_FRAMES = [
  { id: 'glass', label: 'Glass' },
  { id: 'holo', label: 'Holo foil' },
  { id: 'carbon', label: 'Carbon' },
];

export const ACCENTS = ['#ff4d5e', '#ff8a3d', '#ffcf5c', '#3ee8a0', '#3fd8ff', '#0a66ff', '#9b87ff', '#ff5fb8'];

export const DEFAULT_PREFS = {
  suit: 'mark-85',
  accent: null, // custom primary colour overrides the suit's
  shape: 'fluid',
  motion: 'full',
  background: 'particles',
  bgPower: 70, // background intensity %
  glass: 72, // panel opacity %
  font: 'rajdhani',
  bodyFont: 'inter',
  fontScale: 100, // %
  density: 'comfy',
  cardLayout: 'grid',
  cardFrame: 'glass',
  tilt: true, // 3D card tilt toward the pointer
  cursorGlow: true,
  pulse: true, // confirmation pulse after actions
};

// Pick black/white text for a custom accent colour.
export const readableOn = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#0b0d10' : '#ffffff';
};

// Merge saved prefs with defaults and drop stale/unknown values.
export function cleanPrefs(saved) {
  const s = { ...DEFAULT_PREFS, ...(saved || {}) };
  if (!SUITS[s.suit]) s.suit = DEFAULT_PREFS.suit;
  if (!DISPLAY_FONTS[s.font]) s.font = DEFAULT_PREFS.font;
  if (!BODY_FONTS[s.bodyFont]) s.bodyFont = DEFAULT_PREFS.bodyFont;
  if (!SHAPES[s.shape]) s.shape = DEFAULT_PREFS.shape;
  if (!MOTIONS[s.motion]) s.motion = DEFAULT_PREFS.motion;
  if (!BACKGROUNDS[s.background]) s.background = DEFAULT_PREFS.background;
  if (!DENSITIES[s.density]) s.density = DEFAULT_PREFS.density;
  if (!CARD_LAYOUTS[s.cardLayout]) s.cardLayout = DEFAULT_PREFS.cardLayout;
  if (!CARD_FRAMES.some((f) => f.id === s.cardFrame)) s.cardFrame = DEFAULT_PREFS.cardFrame;
  if (typeof s.accent !== 'string' || !/^#[0-9a-f]{6}$/i.test(s.accent)) s.accent = null;
  s.fontScale = Math.min(125, Math.max(90, Number(s.fontScale) || 100));
  s.glass = Math.min(100, Math.max(35, Number(s.glass) || 72));
  s.bgPower = Math.min(100, Math.max(20, Number(s.bgPower) || 70));
  return s;
}

// Applies prefs as CSS variables / data attributes on <html>
export function applyPrefs(p) {
  const root = document.documentElement;
  const suit = SUITS[p.suit] || SUITS[DEFAULT_PREFS.suit];
  const vars = {
    '--bg': suit.bg, '--bg2': suit.bg2, '--surface': suit.surface,
    '--primary': p.accent || suit.primary,
    '--on-primary': p.accent ? readableOn(p.accent) : suit.onPrimary,
    '--secondary': suit.secondary, '--tertiary': suit.tertiary,
    '--text': suit.text, '--muted': suit.muted,
    '--display': (DISPLAY_FONTS[p.font] || DISPLAY_FONTS.rajdhani).css,
    '--body': (BODY_FONTS[p.bodyFont] || BODY_FONTS.inter).css,
    '--r': `${SHAPES[p.shape].r}px`,
    '--speed': MOTIONS[p.motion].speed,
    '--density': DENSITIES[p.density].k,
    '--glass': `${p.glass}%`,
    '--bg-power': p.bgPower / 100,
  };
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  root.style.fontSize = `${p.fontScale}%`;
  root.dataset.mode = suit.light ? 'light' : 'dark';
  root.dataset.motion = p.motion;
  root.dataset.shape = p.shape;
  root.dataset.bg = p.background;
  root.dataset.cards = p.cardLayout;
  root.dataset.tilt = p.tilt ? 'on' : 'off';
  root.style.colorScheme = suit.light ? 'light' : 'dark';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', suit.bg);
}
