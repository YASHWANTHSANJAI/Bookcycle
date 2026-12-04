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

/* ---------- Toasts + confirmation pulses + pointer effects ---------- */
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
      if (!prefs.pulse) return;
      clearTimeout(timer.current);
      setBurst({ word, key: Date.now() });
      timer.current = setTimeout(() => setBurst(null), 1100);
    },
    [prefs.pulse],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  // Global micro-interactions: button ripples, a spotlight that follows the pointer on panels,
  // and a gentle 3D tilt on book cards.
  useEffect(() => {
    const root = document.documentElement;
    const ripple = (e) => {
      const el = e.target.closest?.('.btn, .tab, .nav-link, .chip, .seg button, .bn-link, .cond-opt');
      if (!el || root.dataset.motion === 'off') return;
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.2;
      const span = document.createElement('span');
      span.className = 'ripple';
      span.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - rect.left - size / 2}px;top:${e.clientY - rect.top - size / 2}px`;
      el.appendChild(span);
      span.addEventListener('animationend', () => span.remove());
    };
    const move = (e) => {
      const el = e.target.closest?.('.panel, .card, .btn-primary');
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
      if (el.classList.contains('card') && root.dataset.tilt === 'on' && root.dataset.motion !== 'off') {
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`);
      }
    };
    const leave = (e) => {
      const el = e.target.closest?.('.card');
      if (el) { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); }
    };
    document.addEventListener('pointerdown', ripple);
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerout', leave);
    return () => {
      document.removeEventListener('pointerdown', ripple);
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerout', leave);
    };
  }, []);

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
          <div className="fx-pulse">
            <i /><i /><i />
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

/* ---------- Generated nano cover (when no photo) ---------- */
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
const COVER_SWATCHES = [
  ['#ff4d5e', '#ffc14d'], ['#3fd8ff', '#8b7bff'], ['#ffcf5c', '#ff6a3d'], ['#9b87ff', '#ffb8e1'],
  ['#b973ff', '#3fe0c0'], ['#3ee8a0', '#0a66ff'], ['#ff5fb8', '#ff8a3d'], ['#5b6b86', '#e9eef5'],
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
      <span className="cover-hex" aria-hidden="true" />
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
      <div className="empty-orb" aria-hidden="true"><i /><i /></div>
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
