import { useRef, useState } from 'react';
import { useStore, resizeImage } from '../store.jsx';
import { Avatar, Cover, Empty, Field, Link, ModeBadge, heroRank, useUi, go } from '../ui.jsx';

export function userStats(data, id) {
  const posted = data.books.filter((b) => b.ownerId === id);
  const done = data.requests.filter((r) => r.status === 'completed');
  const given = done.filter((r) => r.sellerId === id).length;
  const received = done.filter((r) => r.buyerId === id).length;
  const donated = done.filter((r) => r.sellerId === id && data.books.find((b) => b.id === r.bookId)?.mode === 'donate').length;
  return { posted: posted.length, given, received, donated, books: posted };
}

export function HeroCard({ user, stats, frame }) {
  const rank = heroRank(stats.given);
  return (
    <div className={`hero-card frame-${frame}`}>
      <div className="hc-top">
        <span className="hc-issue">BOOKCYCLE · No. {String(user.joined % 1000).padStart(3, '0')}</span>
        <span className="hc-rank">LV {rank.level}</span>
      </div>
      <div className="hc-avatar-wrap">
        <div className="hc-burst" aria-hidden="true" />
        <Avatar user={user} size={132} />
      </div>
      <h2 className="hc-alias">{user.alias || user.name}</h2>
      {user.alias && <p className="hc-name">a.k.a. {user.name}</p>}
      <p className="hc-rank-title">★ {rank.title} ★</p>
      {user.tagline && <p className="hc-tagline">“{user.tagline}”</p>}
      <div className="hc-stats">
        <div>
          <b>{stats.posted}</b>
          <span>Posted</span>
        </div>
        <div>
          <b>{stats.given}</b>
          <span>Given</span>
        </div>
        <div>
          <b>{stats.donated}</b>
          <span>Donated</span>
        </div>
        <div>
          <b>{stats.received}</b>
          <span>Received</span>
        </div>
      </div>
      <p className="hc-base">
        🏫 {user.institution}
        <br />📍 {user.city}
      </p>
    </div>
  );
}

export default function Profile() {
  const store = useStore();
  const { user, data, prefs, setPrefs } = store;
  const { toast, fx } = useUi();
  const fileRef = useRef(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState('');

  if (!user) {
    return (
      <div className="page">
        <Empty title="No hero logged in" action={<Link to="/login" className="btn btn-primary">Log in</Link>} />
      </div>
    );
  }
  const stats = userStats(data, user.id);

  const startEdit = () => {
    setForm({ name: user.name, alias: user.alias || '', tagline: user.tagline || '', bio: user.bio || '', institution: user.institution, institutionType: user.institutionType, city: user.city });
    setErr('');
    setEdit(true);
  };

  const save = (e) => {
    e.preventDefault();
    if (!form.institution.trim() || !form.city.trim()) return setErr('School/college and city are required.');
    const res = store.updateProfile({
      name: form.name.trim(), alias: form.alias.trim(), tagline: form.tagline.trim(), bio: form.bio.trim(),
      institution: form.institution.trim(), institutionType: form.institutionType, city: form.city.trim(),
    });
    if (!res.ok) return setErr(res.error);
    setEdit(false);
    fx('SUITED UP!');
    toast('Profile saved.');
  };

  const onPhoto = async (file) => {
    if (!file) return;
    try {
      const img = await resizeImage(file, 360, 0.85);
      const res = store.updateProfile({ avatar: img });
      if (!res.ok) toast(res.error, 'err');
      else toast('Profile photo updated!');
    } catch (e2) {
      toast(e2.message, 'err');
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="page">
      <div className="profile-layout">
        <div className="profile-card-col">
          <HeroCard user={user} stats={stats} frame={prefs.cardFrame} />
          <div className="row gap wrap center">
            <button className="btn btn-sm" onClick={() => fileRef.current?.click()}>
              📷 {user.avatar ? 'Change photo' : 'Add photo'}
            </button>
            {user.avatar && (
              <button className="btn btn-sm" onClick={() => {
                  const res = store.updateProfile({ avatar: null });
                  toast(res.ok ? 'Photo removed.' : res.error, res.ok ? 'ok' : 'err');
                }}>
                Remove photo
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
          </div>
          <div className="frame-pick">
            {['classic', 'holo', 'noir'].map((f) => (
              <button key={f} className={`chip ${prefs.cardFrame === f ? 'on' : ''}`} onClick={() => setPrefs({ cardFrame: f })}>
                {f === 'classic' ? 'Classic' : f === 'holo' ? 'Holo foil' : 'Noir ink'}
              </button>
            ))}
          </div>
        </div>

        <div className="profile-main">
          {!edit ? (
            <section className="panel form-panel">
              <div className="row between wrap gap">
                <h1 className="page-title">{user.name}</h1>
                <button className="btn btn-primary btn-sm" onClick={startEdit}>
                  ✎ Edit profile
                </button>
              </div>
              <p className="muted">{user.email}</p>
              {user.bio ? <p>{user.bio}</p> : <p className="muted">No bio yet — add one so people know who they're trading with.</p>}
              <div className="row gap wrap">
                <Link to="/settings" className="btn btn-sm">
                  🎨 Suit Up (themes & fonts)
                </Link>
                <button
                  className="btn btn-sm"
                  onClick={() => {
                    store.logout();
                    toast('Logged out. See you soon, hero!');
                    go('/');
                  }}
                >
                  Log out
                </button>
              </div>
            </section>
          ) : (
            <form className="panel form-panel form" onSubmit={save} noValidate>
              <h2 className="section-title">Edit your hero file</h2>
              <div className="two">
                <Field label="Real name" id="p-name">
                  <input id="p-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={50} />
                </Field>
                <Field label="Hero alias" hint="Shown big on your card" id="p-alias">
                  <input id="p-alias" className="input" value={form.alias} onChange={(e) => setForm({ ...form, alias: e.target.value })} maxLength={32} placeholder="e.g. The Circuit Sorcerer" />
                </Field>
              </div>
              <Field label="Catchphrase" id="p-tag">
                <input id="p-tag" className="input" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} maxLength={80} placeholder="With great books comes great responsibility." />
              </Field>
              <Field label="Bio" id="p-bio">
                <textarea id="p-bio" className="input" rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} maxLength={300} />
              </Field>
              <div className="two">
                <Field label="School / college" id="p-inst">
                  <input id="p-inst" className="input" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} maxLength={100} />
                </Field>
                <Field label="Type" id="p-type">
                  <select id="p-type" className="input" value={form.institutionType} onChange={(e) => setForm({ ...form, institutionType: e.target.value })}>
                    <option value="college">College</option>
                    <option value="school">School</option>
                  </select>
                </Field>
                <Field label="City" id="p-city">
                  <input id="p-city" className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} maxLength={60} />
                </Field>
              </div>
              {err && <p className="form-error">{err}</p>}
              <div className="row gap end">
                <button type="button" className="btn" onClick={() => setEdit(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary" type="submit">
                  Save
                </button>
              </div>
            </form>
          )}

          <h2 className="section-title">My listings ({stats.books.length})</h2>
          {stats.books.length === 0 ? (
            <Empty title="Your shelf is empty" action={<Link to="/post" className="btn btn-primary">Post your first book</Link>} />
          ) : (
            <div className="mini-list">
              {stats.books
                .slice()
                .sort((a, b) => b.createdAt - a.createdAt)
                .map((b) => (
                  <Link key={b.id} to={`/book/${b.id}`} className="mini panel">
                    <Cover book={b} small />
                    <div>
                      <b>{b.title}</b>
                      <div className="row gap-s">
                        <ModeBadge book={b} />
                        <span className={`status status-${b.status === 'available' ? 'accepted' : b.status === 'reserved' ? 'pending' : 'completed'}`}>{b.status}</span>
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function UserPage({ id }) {
  const { data, user, prefs } = useStore();
  const u = data.users.find((x) => x.id === id);
  if (!u) {
    return (
      <div className="page">
        <Empty title="Hero not found" action={<Link to="/" className="btn">Back</Link>} />
      </div>
    );
  }
  const isMe = user && user.id === u.id;
  const stats = userStats(data, u.id);
  const avail = stats.books.filter((b) => b.status === 'available');
  return (
    <div className="page">
      <div className="profile-layout">
        <div className="profile-card-col">
          <HeroCard user={u} stats={stats} frame={prefs.cardFrame} />
        </div>
        <div className="profile-main">
          <section className="panel form-panel">
            <h1 className="page-title">{u.name}</h1>
            <p>{u.bio || <span className="muted">No bio yet.</span>}</p>
            {isMe && (
              <Link to="/profile" className="btn btn-sm">
                This is you — edit profile
              </Link>
            )}
            <p className="muted small">Member since {new Date(u.joined).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p>
          </section>
          <h2 className="section-title">Available books ({avail.length})</h2>
          {avail.length === 0 ? (
            <Empty title="Nothing on the shelf right now" />
          ) : (
            <div className="mini-list">
              {avail.map((b) => (
                <Link key={b.id} to={`/book/${b.id}`} className="mini panel">
                  <Cover book={b} small />
                  <div>
                    <b>{b.title}</b>
                    <div className="row gap-s">
                      <ModeBadge book={b} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
