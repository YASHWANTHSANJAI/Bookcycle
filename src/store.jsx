import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SEED_BOOKS, SEED_REQUESTS, SEED_USERS, DEMO_PASSWORD } from './seed.js';
import { flushSync } from 'react-dom';
import { DEFAULT_PREFS, MOTIONS, applyPrefs, cleanPrefs } from './themes.js';

const DATA_KEY = 'bookcycle.data.v1';
const SESSION_KEY = 'bookcycle.session.v1';
const PREFS_KEY = 'bookcycle.prefs.v2';

export const CONDITIONS = [
  { id: 'like-new', label: 'Like New', score: 4, hint: 'No marks, barely used' },
  { id: 'good', label: 'Good', score: 3, hint: 'Light marks, all pages intact' },
  { id: 'fair', label: 'Fair', score: 2, hint: 'Highlighting / notes, still solid' },
  { id: 'worn', label: 'Well-loved', score: 1, hint: 'Heavy use, but fully readable' },
];
export const MODES = [
  { id: 'sell', label: 'Sell' },
  { id: 'donate', label: 'Donate' },
  { id: 'exchange', label: 'Exchange' },
];
export const conditionOf = (id) => CONDITIONS.find((c) => c.id === id) || CONDITIONS[1];

export const uid = (p) => `${p}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// SHA-256 when available (https / localhost); simple fallback otherwise.
export async function hashPassword(pw) {
  const text = `bookcycle::${pw}`;
  try {
    if (window.crypto?.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    /* fall through */
  }
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return `fb${(h >>> 0).toString(16)}`;
}

function freshData(demoHash) {
  return {
    version: 1,
    users: SEED_USERS.map((u) => ({ ...u, passHash: demoHash })),
    books: SEED_BOOKS.map((x) => ({ ...x })),
    requests: SEED_REQUESTS.map((x) => ({ ...x, history: [...x.history] })),
  };
}

function isValidData(d) {
  return d && Array.isArray(d.users) && Array.isArray(d.books) && Array.isArray(d.requests);
}

const StoreCtx = createContext(null);
export const useStore = () => useContext(StoreCtx);

export function StoreProvider({ children }) {
  const [data, setData] = useState(() => {
    const d = readJSON(DATA_KEY, null);
    return isValidData(d) ? d : null;
  });
  const [sessionId, setSessionId] = useState(() => readJSON(SESSION_KEY, null));
  const [prefs, setPrefsState] = useState(() => cleanPrefs(readJSON(PREFS_KEY, {})));
  const prefsRef = useRef(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  // First launch: create seeded data (needs async hash)
  useEffect(() => {
    if (data) return;
    let alive = true;
    hashPassword(DEMO_PASSWORD).then((h) => {
      if (!alive) return;
      const d = freshData(h);
      writeJSON(DATA_KEY, d);
      setData(d);
    });
    return () => {
      alive = false;
    };
  }, [data]);

  useEffect(() => {
    applyPrefs(prefs);
  }, [prefs]);

  // Keep several open tabs in sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === DATA_KEY) {
        const d = readJSON(DATA_KEY, null);
        if (isValidData(d)) setData(d);
      } else if (e.key === SESSION_KEY) setSessionId(readJSON(SESSION_KEY, null));
      else if (e.key === PREFS_KEY) setPrefsState(cleanPrefs(readJSON(PREFS_KEY, {})));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Commit a new data object. Returns false if storage is full.
  const commit = useCallback((next) => {
    if (!writeJSON(DATA_KEY, next)) return false;
    dataRef.current = next;
    setData(next);
    return true;
  }, []);

  const user = useMemo(() => data?.users.find((u) => u.id === sessionId) || null, [data, sessionId]);

  prefsRef.current = prefs;

  // Change look settings. A colour change "floods" the screen outward from the click point.
  const setPrefs = useCallback((patch, evt) => {
    const next = cleanPrefs({ ...prefsRef.current, ...patch });
    const apply = () => {
      prefsRef.current = next;
      writeJSON(PREFS_KEY, next);
      applyPrefs(next);
      flushSync(() => setPrefsState(next));
    };
    const colour = 'suit' in patch || 'accent' in patch;
    if (colour && document.startViewTransition && next.motion !== 'off') {
      const x = evt?.clientX ?? window.innerWidth / 2;
      const y = evt?.clientY ?? 0;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(apply);
      vt.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
            { duration: 750 * MOTIONS[next.motion].speed, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
          );
        })
        .catch(() => {});
    } else {
      apply();
    }
  }, []);

  const resetPrefs = useCallback((evt) => setPrefs({ ...DEFAULT_PREFS }, evt), [setPrefs]);

  const startSession = (id) => {
    writeJSON(SESSION_KEY, id);
    setSessionId(id);
  };

  const FULL = { ok: false, error: 'Storage is full. Try smaller photos or remove an old listing.' };

  const actions = useMemo(() => {
    const d = () => dataRef.current;

    return {
      async register(form) {
        const name = form.name.trim();
        const email = form.email.trim().toLowerCase();
        if (name.length < 2) return { ok: false, error: 'Please enter your name.' };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Please enter a valid email.' };
        if (form.password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
        if (!form.institution.trim()) return { ok: false, error: 'Please enter your school or college.' };
        if (!form.city.trim()) return { ok: false, error: 'Please enter your city.' };
        if (d().users.some((u) => u.email === email)) return { ok: false, error: 'An account with this email already exists.' };
        const passHash = await hashPassword(form.password);
        const u = {
          id: uid('u'), name, email, passHash, alias: '', tagline: '', bio: '', avatar: null,
          institution: form.institution.trim(), institutionType: form.institutionType === 'school' ? 'school' : 'college',
          city: form.city.trim(), joined: Date.now(),
        };
        if (!commit({ ...d(), users: [...d().users, u] })) return FULL;
        startSession(u.id);
        return { ok: true };
      },

      async login(emailRaw, password) {
        const email = emailRaw.trim().toLowerCase();
        const u = d().users.find((x) => x.email === email);
        if (!u) return { ok: false, error: 'No account found with that email.' };
        const h = await hashPassword(password);
        if (h !== u.passHash) return { ok: false, error: 'Wrong password. Try again.' };
        startSession(u.id);
        return { ok: true };
      },

      logout() {
        writeJSON(SESSION_KEY, null);
        setSessionId(null);
      },

      updateProfile(patch) {
        const me = d().users.find((u) => u.id === sessionId);
        if (!me) return { ok: false, error: 'Please log in again.' };
        const clean = { ...patch };
        delete clean.id;
        delete clean.email;
        delete clean.passHash;
        if (clean.name !== undefined && clean.name.trim().length < 2) return { ok: false, error: 'Name is too short.' };
        const users = d().users.map((u) => (u.id === me.id ? { ...u, ...clean } : u));
        return commit({ ...d(), users }) ? { ok: true } : FULL;
      },

      addBook(book) {
        if (!sessionId) return { ok: false, error: 'Please log in first.' };
        const nb = { ...book, id: uid('b'), ownerId: sessionId, status: 'available', createdAt: Date.now() };
        return commit({ ...d(), books: [nb, ...d().books] }) ? { ok: true, id: nb.id } : FULL;
      },

      updateBook(id, patch) {
        const bk = d().books.find((x) => x.id === id);
        if (!bk || bk.ownerId !== sessionId) return { ok: false, error: 'You can only edit your own listings.' };
        const books = d().books.map((x) => (x.id === id ? { ...x, ...patch, id: x.id, ownerId: x.ownerId, status: x.status } : x));
        return commit({ ...d(), books }) ? { ok: true } : FULL;
      },

      deleteBook(id) {
        const bk = d().books.find((x) => x.id === id);
        if (!bk || bk.ownerId !== sessionId) return { ok: false, error: 'You can only delete your own listings.' };
        const active = d().requests.some((r) => r.bookId === id && (r.status === 'accepted' || r.status === 'shipped'));
        if (active) return { ok: false, error: 'This book has an accepted request in progress. Finish or cancel it first.' };
        const requests = d().requests.map((r) =>
          r.bookId === id && r.status === 'pending'
            ? { ...r, status: 'declined', note: 'Listing was removed by the owner.', history: [...r.history, { status: 'declined', at: Date.now() }] }
            : r,
        );
        return commit({ ...d(), books: d().books.filter((x) => x.id !== id), requests }) ? { ok: true } : FULL;
      },

      createRequest({ bookId, message, delivery, address, phone, offer }) {
        const bk = d().books.find((x) => x.id === bookId);
        if (!sessionId) return { ok: false, error: 'Please log in to send a request.' };
        if (!bk) return { ok: false, error: 'This book no longer exists.' };
        if (bk.ownerId === sessionId) return { ok: false, error: "You can't request your own book." };
        if (bk.status !== 'available') return { ok: false, error: 'This book is no longer available.' };
        const dup = d().requests.some((r) => r.bookId === bookId && r.buyerId === sessionId && ['pending', 'accepted', 'shipped'].includes(r.status));
        if (dup) return { ok: false, error: 'You already have an active request for this book.' };
        if (!bk.delivery.includes(delivery)) return { ok: false, error: 'Please pick a delivery option the owner offers.' };
        if (delivery === 'parcel' && address.trim().length < 10) return { ok: false, error: 'Please enter your full delivery address.' };
        if (!/^[0-9+\-\s]{7,15}$/.test(phone.trim())) return { ok: false, error: 'Please enter a valid phone number.' };
        if (bk.mode === 'exchange' && offer.trim().length < 2) return { ok: false, error: 'Tell the owner which book you will give in exchange.' };
        const now = Date.now();
        const r = {
          id: uid('r'), bookId, buyerId: sessionId, sellerId: bk.ownerId, message: message.trim(), delivery,
          address: delivery === 'parcel' ? address.trim() : '', phone: phone.trim(), offer: offer.trim(),
          status: 'pending', courier: '', trackingId: '', note: '', history: [{ status: 'pending', at: now }], createdAt: now,
        };
        return commit({ ...d(), requests: [r, ...d().requests] }) ? { ok: true } : FULL;
      },

      // action: accept | decline | cancel | ship | complete
      updateRequest(id, action, extra = {}) {
        const r = d().requests.find((x) => x.id === id);
        if (!r) return { ok: false, error: 'Request not found.' };
        const bk = d().books.find((x) => x.id === r.bookId);
        const isSeller = r.sellerId === sessionId;
        const isBuyer = r.buyerId === sessionId;
        const now = Date.now();
        let next = null;
        let bookStatus = null;
        let others = [];

        if (action === 'accept') {
          if (!isSeller || r.status !== 'pending') return { ok: false, error: 'This request can no longer be accepted.' };
          if (!bk || bk.status !== 'available') return { ok: false, error: 'This book is already reserved.' };
          next = { status: 'accepted' };
          bookStatus = 'reserved';
          others = d().requests.filter((x) => x.bookId === r.bookId && x.id !== r.id && x.status === 'pending').map((x) => x.id);
        } else if (action === 'decline') {
          if (!isSeller || !['pending', 'accepted'].includes(r.status)) return { ok: false, error: 'This request can no longer be declined.' };
          next = { status: 'declined', note: (extra.note || '').trim() };
          if (r.status === 'accepted') bookStatus = 'available';
        } else if (action === 'cancel') {
          if (!isBuyer || !['pending', 'accepted'].includes(r.status)) return { ok: false, error: 'This request can no longer be cancelled.' };
          next = { status: 'cancelled' };
          if (r.status === 'accepted') bookStatus = 'available';
        } else if (action === 'ship') {
          if (!isSeller || r.status !== 'accepted') return { ok: false, error: 'Accept the request before shipping.' };
          const courier = (extra.courier || '').trim();
          const trackingId = (extra.trackingId || '').trim();
          if (r.delivery === 'parcel' && (!courier || trackingId.length < 4)) return { ok: false, error: 'Enter the courier name and tracking ID.' };
          next = { status: 'shipped', courier, trackingId, note: (extra.note || '').trim() };
        } else if (action === 'complete') {
          if (!isBuyer || r.status !== 'shipped') return { ok: false, error: 'You can confirm only after the book is sent.' };
          next = { status: 'completed' };
          bookStatus = 'gone';
        } else return { ok: false, error: 'Unknown action.' };

        const requests = d().requests.map((x) => {
          if (x.id === id) return { ...x, ...next, history: [...x.history, { status: next.status, at: now }] };
          if (others.includes(x.id)) return { ...x, status: 'declined', note: 'The owner accepted another request.', history: [...x.history, { status: 'declined', at: now }] };
          return x;
        });
        const books = bookStatus && bk ? d().books.map((x) => (x.id === bk.id ? { ...x, status: bookStatus } : x)) : d().books;
        return commit({ ...d(), requests, books }) ? { ok: true } : FULL;
      },

      async resetDemo() {
        const h = await hashPassword(DEMO_PASSWORD);
        const fresh = freshData(h);
        // keep accounts the person created themselves, drop everything else
        const own = d().users.filter((u) => !SEED_USERS.some((s) => s.id === u.id));
        fresh.users.push(...own);
        commit(fresh);
        return { ok: true };
      },
    };
  }, [commit, sessionId]);

  const value = useMemo(
    () => ({ ready: !!data, data: data || { users: [], books: [], requests: [] }, user, prefs, setPrefs, resetPrefs, ...actions }),
    [data, user, prefs, setPrefs, resetPrefs, actions],
  );

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

// Resize an uploaded image to keep localStorage small.
export function resizeImage(file, max = 640, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file.'));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      reject(new Error('Image is too large (max 15 MB).'));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't read that image."));
    };
    img.src = url;
  });
}
