import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useStore, conditionOf } from './store.jsx';

/* ---------- Hash router ---------- */
function parseHash() {
  const h = window.location.hash.replace(/^#/, '') || '/';
  const parts = h.split('?')[0].split('/').filter(Boolean);
  return { path: '/' + parts.join('/'), parts };
}
export function useRoute() {
  const [route, setRoute] = useState(parseHash);
  useEffect(() => {
    const on = () => {
      setRoute(parseHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
export const go = (path) => {
  window.location.hash = path;
};
export function Link({ to, className, children, ...rest }) {
  return (
    <a href={`#${to}`} className={className} {...rest}>
      {children}
    </a>
  );
}

/* ---------- Toasts + comic FX bursts ---------- */
const UiCtx = createContext(null);
export const useUi = () => useContext(UiCtx);

export function UiProvider({ children }) {
  const { prefs } = useStore();
  const [toasts, setToasts] = useState([]);
  const [burst, setBurst] = useState(null);
  const timer = useRef(null);

  const toast = useCallback((text, kind = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t.slice(-2), { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const fx = useCallback(
    (word) => {
      if (!prefs.fx) return;
      clearTimeout(timer.current);
      setBurst({ word, key: Date.now() });
      timer.current = setTimeout(() => setBurst(null), 1100);
    },
    [prefs.fx],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <UiCtx.Provider value={{ toast, fx }}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`}>
            {t.text}
          </div>
        ))}
      </div>
      {burst && (
        <div className="fx-layer" key={burst.key} aria-hidden="true">
          <div className="fx-burst">
            <span>{burst.word}</span>
          </div>
        </div>
      )}
    </UiCtx.Provider>
  );
}

/* ---------- Modal ---------- */
export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.querySelector('input, textarea, select, button')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal panel ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Avatar ---------- */
export function Avatar({ user, size = 44, ring = true }) {
  const initials = (user?.name || '?')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <span className={`avatar ${ring ? 'avatar-ring' : ''}`} style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {user?.avatar ? <img src={user.avatar} alt={user.name} /> : <span>{initials}</span>}
    </span>
  );
}

/* ---------- Generated comic cover (when no photo) ---------- */
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
const COVER_SWATCHES = [
  ['#c8102e', '#f2b705'], ['#1f4fbf', '#ffe14d'], ['#2f9e44', '#5b2a86'], ['#6a2c91', '#c9a7ff'],
  ['#ff7a1a', '#0f6e6e'], ['#d6246e', '#ffcb05'], ['#1d3a8a', '#d7263d'], ['#111111', '#f2b705'],
];
export function Cover({ book, small }) {
  if (book.photos?.length) {
    return (
      <div className={`cover ${small ? 'cover-sm' : ''}`}>
        <img src={book.photos[0]} alt={`Photo of ${book.title}`} loading="lazy" />
      </div>
    );
  }
  const [a, c] = COVER_SWATCHES[hashStr(book.title) % COVER_SWATCHES.length];
  return (
    <div className={`cover cover-gen ${small ? 'cover-sm' : ''}`} style={{ '--ca': a, '--cb': c }} aria-label={`Cover of ${book.title}`}>
      <span className="cover-spine" />
      <span className="cover-title">{book.title}</span>
      <span className="cover-author">{book.author}</span>
    </div>
  );
}

/* ---------- Badges ---------- */
export function ModeBadge({ book }) {
  if (book.mode === 'donate') return <span className="tag tag-donate">FREE</span>;
  if (book.mode === 'exchange') return <span className="tag tag-swap">SWAP</span>;
  return <span className="tag tag-sell">₹{book.price}</span>;
}
export function CondBadge({ id }) {
  const c = conditionOf(id);
  return (
    <span className={`cond cond-${c.id}`} title={c.hint}>
      {'★'.repeat(c.score)}
      {'☆'.repeat(4 - c.score)} {c.label}
    </span>
  );
}
export const STATUS_LABEL = {
  pending: 'Waiting for owner',
  accepted: 'Accepted',
  declined: 'Declined',
  cancelled: 'Cancelled',
  shipped: 'On its way',
  completed: 'Completed',
};

export function Field({ label, hint, error, children, id }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className="empty panel">
      <div className="empty-burst">?!</div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function timeAgo(t) {
  const s = Math.max(1, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} day${d > 1 ? 's' : ''} ago`;
  return new Date(t).toLocaleDateString();
}

// Rank for the hero card, based on books given away
export function heroRank(given) {
  if (given >= 15) return { title: 'Library Legend', level: 4 };
  if (given >= 7) return { title: 'Knowledge Guardian', level: 3 };
  if (given >= 3) return { title: 'Page Sentinel', level: 2 };
  if (given >= 1) return { title: 'Rising Reader', level: 1 };
  return { title: 'Rookie', level: 0 };
}
