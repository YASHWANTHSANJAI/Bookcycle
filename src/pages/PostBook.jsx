import { useRef, useState } from 'react';
import { useStore, CONDITIONS, MODES, resizeImage } from '../store.jsx';
import { Field, useUi, go, Link, Empty, Cover } from '../ui.jsx';

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Electronics', 'Electrical', 'Computer Science', 'Programming', 'Mechanical', 'Civil', 'Commerce', 'English', 'Tamil', 'Hindi', 'History', 'Competitive Exams', 'Other'];

export default function PostBook({ editId }) {
  const store = useStore();
  const { user, data } = store;
  const { toast, fx } = useUi();
  const existing = editId ? data.books.find((b) => b.id === editId) : null;
  const fileRef = useRef(null);

  const [form, setForm] = useState(() =>
    existing
      ? { ...existing, price: String(existing.price ?? ''), flags: { ...existing.flags }, photos: [...(existing.photos || [])], delivery: [...existing.delivery] }
      : {
          title: '', author: '', subject: 'Mathematics', level: '',
          institution: user?.institution || '', institutionType: user?.institutionType || 'college', city: user?.city || '',
          condition: 'good', conditionNotes: '', flags: { highlighting: false, writing: false, missingPages: false, coverDamage: false },
          mode: 'sell', price: '', exchangeFor: '', delivery: ['parcel'], photos: [],
        },
  );
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (p) => setForm((f) => ({ ...f, ...p }));

  if (!user) {
    return (
      <div className="page">
        <Empty title="Log in first" action={<Link to="/login" className="btn btn-primary">Log in / Sign up</Link>}>
          You need an account to post a book.
        </Empty>
      </div>
    );
  }
  if (editId && (!existing || existing.ownerId !== user.id)) {
    return (
      <div className="page">
        <Empty title="Can't edit this listing" action={<Link to="/" className="btn">Back to books</Link>}>
          It doesn't exist or isn't yours.
        </Empty>
      </div>
    );
  }

  const addPhotos = async (files) => {
    const room = 3 - form.photos.length;
    const pick = Array.from(files).slice(0, room);
    if (!pick.length) return;
    setBusy(true);
    const added = [];
    for (const f of pick) {
      try {
        added.push(await resizeImage(f));
      } catch (e) {
        toast(e.message, 'err');
      }
    }
    setForm((p) => ({ ...p, photos: [...p.photos, ...added].slice(0, 3) }));
    setBusy(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 2) e.title = 'Enter the book title.';
    if (form.author.trim().length < 2) e.author = 'Enter the author or publisher.';
    if (!form.level.trim()) e.level = 'Which class or semester is this for?';
    if (!form.institution.trim()) e.institution = 'Enter the school or college.';
    if (!form.city.trim()) e.city = 'Enter your city.';
    if (form.conditionNotes.trim().length < 15) e.conditionNotes = 'Describe the exact condition (at least 15 characters) so buyers know what they get.';
    if (form.mode === 'sell') {
      const p = Number(form.price);
      if (!Number.isInteger(p) || p < 1 || p > 10000) e.price = 'Enter a whole price between ₹1 and ₹10,000.';
    }
    if (form.mode === 'exchange' && form.exchangeFor.trim().length < 2) e.exchangeFor = 'Which book do you want in return?';
    if (!form.delivery.length) e.delivery = 'Pick at least one delivery option.';
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      toast('Please fix the highlighted fields.', 'err');
      document.querySelector('.field-error')?.closest('.field')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const payload = {
      title: form.title.trim(), author: form.author.trim(), subject: form.subject, level: form.level.trim(),
      institution: form.institution.trim(), institutionType: form.institutionType, city: form.city.trim(),
      condition: form.condition, conditionNotes: form.conditionNotes.trim(), flags: form.flags,
      mode: form.mode, price: form.mode === 'sell' ? Number(form.price) : 0,
      exchangeFor: form.mode === 'exchange' ? form.exchangeFor.trim() : '', delivery: form.delivery, photos: form.photos,
    };
    const res = existing ? store.updateBook(existing.id, payload) : store.addBook(payload);
    if (!res.ok) return toast(res.error, 'err');
    fx(existing ? 'LISTING UPDATED' : 'BOOK LISTED');
    toast(existing ? 'Listing updated.' : 'Your book is live!');
    go(`/book/${existing ? existing.id : res.id}`);
  };

  const toggleDelivery = (d) => set({ delivery: form.delivery.includes(d) ? form.delivery.filter((x) => x !== d) : [...form.delivery, d] });

  return (
    <div className="page narrow">
      <h1 className="page-title">{existing ? 'Edit listing' : 'Post a book'}</h1>
      <p className="muted">Be honest about the condition — trust keeps the exchange going.</p>

      <form className="form" onSubmit={submit} noValidate>
        <section className="panel form-panel">
          <h2 className="section-title">1 · The book</h2>
          <div className="two">
            <Field label="Title *" error={errors.title} id="f-title">
              <input id="f-title" className="input" value={form.title} onChange={(e) => set({ title: e.target.value })} maxLength={120} placeholder="e.g. Digital Design" />
            </Field>
            <Field label="Author / publisher *" error={errors.author} id="f-author">
              <input id="f-author" className="input" value={form.author} onChange={(e) => set({ author: e.target.value })} maxLength={80} placeholder="e.g. M. Morris Mano" />
            </Field>
            <Field label="Subject" id="f-subject">
              <select id="f-subject" className="input" value={form.subject} onChange={(e) => set({ subject: e.target.value })}>
                {SUBJECTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Class / semester *" error={errors.level} id="f-level">
              <input id="f-level" className="input" value={form.level} onChange={(e) => set({ level: e.target.value })} maxLength={40} placeholder="e.g. Class 12 or Semester 3" />
            </Field>
          </div>

          <div className="field">
            <span className="field-label">Photos (up to 3)</span>
            <div className="photo-row">
              {form.photos.map((p, i) => (
                <div key={i} className="photo-slot">
                  <img src={p} alt={`Upload ${i + 1}`} />
                  <button type="button" className="photo-x" onClick={() => set({ photos: form.photos.filter((_, j) => j !== i) })} aria-label={`Remove photo ${i + 1}`}>
                    ✕
                  </button>
                </div>
              ))}
              {form.photos.length < 3 && (
                <button type="button" className="photo-slot photo-add" onClick={() => fileRef.current?.click()} disabled={busy}>
                  {busy ? '…' : '+ Add'}
                </button>
              )}
              {form.photos.length === 0 && (
                <div className="photo-slot photo-preview" title="Auto cover used when there's no photo">
                  <Cover book={{ title: form.title || 'Your Book', author: form.author, photos: [] }} small />
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => addPhotos(e.target.files)} />
            <span className="field-hint">Clear photos of the cover and a few inside pages get requests faster. No photo? We generate a cover for you.</span>
          </div>
        </section>

        <section className="panel form-panel">
          <h2 className="section-title">2 · Exact condition</h2>
          <div className="cond-pick">
            {CONDITIONS.map((c) => (
              <button type="button" key={c.id} className={`cond-opt ${form.condition === c.id ? 'on' : ''}`} onClick={() => set({ condition: c.id })}>
                <b>{c.label}</b>
                <span>{'★'.repeat(c.score)}{'☆'.repeat(4 - c.score)}</span>
                <small>{c.hint}</small>
              </button>
            ))}
          </div>
          <div className="chips">
            {[
              ['highlighting', 'Highlighting'],
              ['writing', 'Pen / pencil writing'],
              ['missingPages', 'Missing pages'],
              ['coverDamage', 'Cover damage'],
            ].map(([k, l]) => (
              <button type="button" key={k} className={`chip ${form.flags[k] ? 'on' : ''}`} onClick={() => set({ flags: { ...form.flags, [k]: !form.flags[k] } })} aria-pressed={form.flags[k]}>
                {form.flags[k] ? '✔ ' : ''}
                {l}
              </button>
            ))}
          </div>
          <Field label="Describe it honestly *" error={errors.conditionNotes} hint={`${form.conditionNotes.trim().length}/15+ characters`} id="f-notes">
            <textarea id="f-notes" className="input" rows={3} value={form.conditionNotes} onChange={(e) => set({ conditionNotes: e.target.value })} maxLength={500} placeholder="e.g. Pencil marks in chapter 2, small tear on back cover, binding strong." />
          </Field>
        </section>

        <section className="panel form-panel">
          <h2 className="section-title">3 · Donate, swap or sell</h2>
          <div className="chips">
            {MODES.map((m) => (
              <button type="button" key={m.id} className={`chip chip-lg ${form.mode === m.id ? 'on' : ''}`} onClick={() => set({ mode: m.id })}>
                {m.id === 'sell' ? '💰 ' : m.id === 'donate' ? '🎁 ' : '🔁 '}
                {m.label}
              </button>
            ))}
          </div>
          {form.mode === 'sell' && (
            <Field label="Your price (₹) *" error={errors.price} hint="You decide. Most used textbooks sell for 30–50% of the cover price." id="f-price">
              <input id="f-price" className="input" inputMode="numeric" value={form.price} onChange={(e) => set({ price: e.target.value.replace(/[^0-9]/g, '').slice(0, 5) })} placeholder="150" />
            </Field>
          )}
          {form.mode === 'exchange' && (
            <Field label="What do you want in return? *" error={errors.exchangeFor} id="f-swap">
              <input id="f-swap" className="input" value={form.exchangeFor} onChange={(e) => set({ exchangeFor: e.target.value })} maxLength={140} placeholder="e.g. Signals and Systems by Oppenheim" />
            </Field>
          )}
          {form.mode === 'donate' && <p className="note">🎁 Legend move! The receiver only covers parcel charges if you ship it.</p>}
        </section>

        <section className="panel form-panel">
          <h2 className="section-title">4 · Where & how</h2>
          <div className="two">
            <Field label="School / college *" error={errors.institution} id="f-inst">
              <input id="f-inst" className="input" value={form.institution} onChange={(e) => set({ institution: e.target.value })} maxLength={100} />
            </Field>
            <Field label="Type" id="f-type">
              <select id="f-type" className="input" value={form.institutionType} onChange={(e) => set({ institutionType: e.target.value })}>
                <option value="college">College</option>
                <option value="school">School</option>
              </select>
            </Field>
            <Field label="City *" error={errors.city} id="f-city">
              <input id="f-city" className="input" value={form.city} onChange={(e) => set({ city: e.target.value })} maxLength={60} />
            </Field>
            <div className="field">
              <span className="field-label">Delivery options *</span>
              <div className="chips">
                <button type="button" className={`chip ${form.delivery.includes('parcel') ? 'on' : ''}`} onClick={() => toggleDelivery('parcel')} aria-pressed={form.delivery.includes('parcel')}>
                  📦 Parcel
                </button>
                <button type="button" className={`chip ${form.delivery.includes('pickup') ? 'on' : ''}`} onClick={() => toggleDelivery('pickup')} aria-pressed={form.delivery.includes('pickup')}>
                  🤝 Pickup
                </button>
              </div>
              {errors.delivery && <span className="field-error">{errors.delivery}</span>}
            </div>
          </div>
        </section>

        <div className="row gap end sticky-actions">
          <button type="button" className="btn" onClick={() => window.history.back()}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
            {existing ? 'Save changes' : 'Post book!'}
          </button>
        </div>
      </form>
    </div>
  );
}
