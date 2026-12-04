import { useMemo, useState } from 'react';
import { useStore, CONDITIONS, MODES, conditionOf } from '../store.jsx';
import { IconSearch } from '../components/Icons.jsx';
import { Cover, ModeBadge, CondBadge, Link, Empty, Avatar } from '../ui.jsx';

const EMPTY_FILTERS = { q: '', type: 'all', institution: '', conds: [], modes: [], maxPrice: 2000, city: '', sort: 'new', hideMine: false, showGone: false };

export default function Browse() {
  const { data, user } = useStore();
  const [f, setF] = useState(EMPTY_FILTERS);
  const [open, setOpen] = useState(false);
  const set = (patch) => setF((p) => ({ ...p, ...patch }));
  const toggle = (key, val) => setF((p) => ({ ...p, [key]: p[key].includes(val) ? p[key].filter((x) => x !== val) : [...p[key], val] }));

  const institutions = useMemo(() => [...new Set(data.books.map((b) => b.institution))].sort(), [data.books]);
  const cities = useMemo(() => [...new Set(data.books.map((b) => b.city))].sort(), [data.books]);
  const usersById = useMemo(() => Object.fromEntries(data.users.map((u) => [u.id, u])), [data.users]);

  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    let out = data.books.filter((b) => {
      if (!f.showGone && b.status !== 'available') return false;
      if (f.hideMine && user && b.ownerId === user.id) return false;
      if (q && ![b.title, b.author, b.subject, b.level].join(' ').toLowerCase().includes(q)) return false;
      if (f.type !== 'all' && b.institutionType !== f.type) return false;
      if (f.institution && b.institution !== f.institution) return false;
      if (f.city && b.city !== f.city) return false;
      if (f.conds.length && !f.conds.includes(b.condition)) return false;
      if (f.modes.length && !f.modes.includes(b.mode)) return false;
      if (b.mode === 'sell' && b.price > f.maxPrice) return false;
      return true;
    });
    const price = (b) => (b.mode === 'sell' ? b.price : 0);
    if (f.sort === 'new') out = out.sort((a, b) => b.createdAt - a.createdAt);
    if (f.sort === 'low') out = out.sort((a, b) => price(a) - price(b));
    if (f.sort === 'high') out = out.sort((a, b) => price(b) - price(a));
    if (f.sort === 'cond') out = out.sort((a, b) => conditionOf(b.condition).score - conditionOf(a.condition).score);
    return out;
  }, [data.books, f, user]);

  const activeCount =
    (f.type !== 'all') + !!f.institution + !!f.city + f.conds.length + f.modes.length + (f.maxPrice < 2000) + f.hideMine + f.showGone;
  const freeCount = data.books.filter((b) => b.mode === 'donate' && b.status === 'available').length;

  return (
    <div className="page">
      <section className="hero-banner panel tilt-l">
        <div className="hero-copy">
          <p className="kicker">STUDENT BOOK EXCHANGE</p>
          <h1>
            Pass the <span className="pop">power</span> of knowledge on
          </h1>
          <p>
            Donate, swap or sell your used textbooks to students who need them. You set the price — they send a request — you
            parcel it over.
          </p>
          <div className="row gap">
            <Link to={user ? '/post' : '/login'} className="btn btn-primary">
              + Post a book
            </Link>
            <button className="btn" onClick={() => set({ ...EMPTY_FILTERS, modes: ['donate'] })}>
              {freeCount} free books →
            </button>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orb-big">
            <i /><i /><i />
            <div>
              <span>{freeCount}</span>
              <small>FREE BOOKS</small>
            </div>
          </div>
        </div>
      </section>

      <div className="search-row">
        <div className="search panel">
          <IconSearch size={18} />
          <input
            aria-label="Search books"
            placeholder="Search title, author, subject, class…"
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
          />
          {f.q && (
            <button className="icon-btn" onClick={() => set({ q: '' })} aria-label="Clear search">
              ✕
            </button>
          )}
        </div>
        <select className="select panel" aria-label="Sort" value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
          <option value="new">Newest first</option>
          <option value="low">Price: low → high</option>
          <option value="high">Price: high → low</option>
          <option value="cond">Best condition</option>
        </select>
        <button className={`btn ${open ? 'btn-primary' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          Filters{activeCount ? ` (${activeCount})` : ''}
        </button>
      </div>

      {open && (
        <section className="filters panel">
          <div className="filter-group">
            <span className="filter-title">Studying at</span>
            <div className="chips">
              {[
                ['all', 'All'],
                ['school', 'School'],
                ['college', 'College'],
              ].map(([v, l]) => (
                <button key={v} className={`chip ${f.type === v ? 'on' : ''}`} onClick={() => set({ type: v })}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <span className="filter-title">Listing type</span>
            <div className="chips">
              {MODES.map((m) => (
                <button key={m.id} className={`chip ${f.modes.includes(m.id) ? 'on' : ''}`} onClick={() => toggle('modes', m.id)}>
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <span className="filter-title">Condition</span>
            <div className="chips">
              {CONDITIONS.map((c) => (
                <button key={c.id} className={`chip ${f.conds.includes(c.id) ? 'on' : ''}`} onClick={() => toggle('conds', c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-grid">
            <label className="field">
              <span className="field-label">School / college</span>
              <select className="input" value={f.institution} onChange={(e) => set({ institution: e.target.value })}>
                <option value="">Any</option>
                {institutions.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">City</span>
              <select className="input" value={f.city} onChange={(e) => set({ city: e.target.value })}>
                <option value="">Any</option>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Max price: {f.maxPrice >= 2000 ? 'any' : `₹${f.maxPrice}`}</span>
              <input type="range" min="0" max="2000" step="50" value={f.maxPrice} onChange={(e) => set({ maxPrice: Number(e.target.value) })} />
            </label>
          </div>
          <div className="row gap wrap between">
            <div className="row gap wrap">
              {user && (
                <label className="check">
                  <input type="checkbox" checked={f.hideMine} onChange={(e) => set({ hideMine: e.target.checked })} /> Hide my books
                </label>
              )}
              <label className="check">
                <input type="checkbox" checked={f.showGone} onChange={(e) => set({ showGone: e.target.checked })} /> Show reserved / gone
              </label>
            </div>
            <button className="btn btn-sm" onClick={() => setF({ ...EMPTY_FILTERS, q: f.q, sort: f.sort })}>
              Clear filters
            </button>
          </div>
        </section>
      )}

      <p className="muted result-count">
        {list.length} book{list.length === 1 ? '' : 's'} found
      </p>

      {list.length === 0 ? (
        <Empty title="No books match… yet!" action={<button className="btn" onClick={() => setF(EMPTY_FILTERS)}>Reset search</button>}>
          Try fewer filters, or post the book you're looking for help with.
        </Empty>
      ) : (
        <div className="grid">
          {list.map((b) => {
            const owner = usersById[b.ownerId];
            return (
              <Link key={b.id} to={`/book/${b.id}`} className="card panel">
                <div className="card-cover">
                  <Cover book={b} />
                  <ModeBadge book={b} />
                  {b.status !== 'available' && <span className="stamp">{b.status === 'reserved' ? 'RESERVED' : 'GONE'}</span>}
                </div>
                <div className="card-body">
                  <h3 className="card-title">{b.title}</h3>
                  <p className="muted small">{b.author}</p>
                  <CondBadge id={b.condition} />
                  <div className="card-meta">
                    <span className="pill">{b.level}</span>
                    <span className="pill">📍 {b.city}</span>
                  </div>
                  {owner && (
                    <div className="card-owner">
                      <Avatar user={owner} size={24} ring={false} />
                      <span className="small">{owner.name}</span>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
