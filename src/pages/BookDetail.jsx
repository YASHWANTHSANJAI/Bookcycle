import { useState } from 'react';
import { useStore, conditionOf } from '../store.jsx';
import { Cover, ModeBadge, CondBadge, Link, Empty, Avatar, Modal, Field, useUi, go, timeAgo, STATUS_LABEL } from '../ui.jsx';

const FLAG_LABELS = { highlighting: 'Highlighting', writing: 'Pen / pencil writing', missingPages: 'Missing pages', coverDamage: 'Cover damage' };

export default function BookDetail({ id }) {
  const store = useStore();
  const { data, user } = store;
  const { toast, fx } = useUi();
  const [photo, setPhoto] = useState(0);
  const [asking, setAsking] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  const book = data.books.find((b) => b.id === id);
  if (!book) {
    return (
      <div className="page">
        <Empty title="This book has left the building" action={<Link to="/" className="btn">Back to books</Link>}>
          It may have been removed by its owner.
        </Empty>
      </div>
    );
  }
  const owner = data.users.find((u) => u.id === book.ownerId);
  const mine = user && user.id === book.ownerId;
  const myReq = user && data.requests.find((r) => r.bookId === book.id && r.buyerId === user.id && ['pending', 'accepted', 'shipped'].includes(r.status));
  const incoming = mine ? data.requests.filter((r) => r.bookId === book.id && r.status === 'pending').length : 0;
  const cond = conditionOf(book.condition);
  const flags = Object.entries(book.flags || {}).filter(([, v]) => v);

  const doDelete = () => {
    const res = store.deleteBook(book.id);
    if (!res.ok) {
      toast(res.error, 'err');
      setConfirmDel(false);
      return;
    }
    toast('Listing removed.');
    go('/profile');
  };

  return (
    <div className="page">
      <Link to="/" className="back">
        ← All books
      </Link>
      <div className="detail">
        <div className="detail-media">
          <div className="detail-cover panel tilt-l">
            {book.photos?.length ? <img src={book.photos[photo] || book.photos[0]} alt={`${book.title} photo ${photo + 1}`} /> : <Cover book={book} />}
            <ModeBadge book={book} />
            {book.status !== 'available' && <span className="stamp">{book.status === 'reserved' ? 'RESERVED' : 'GONE'}</span>}
          </div>
          {book.photos?.length > 1 && (
            <div className="thumbs">
              {book.photos.map((p, i) => (
                <button key={i} className={`thumb ${i === photo ? 'on' : ''}`} onClick={() => setPhoto(i)} aria-label={`Show photo ${i + 1}`}>
                  <img src={p} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-info">
          <p className="kicker">
            {book.subject} · {book.level}
          </p>
          <h1 className="detail-title">{book.title}</h1>
          <p className="muted">by {book.author}</p>

          <div className="price-box panel">
            {book.mode === 'sell' && (
              <>
                <span className="price">₹{book.price}</span>
                <span className="muted small">Price set by the owner</span>
              </>
            )}
            {book.mode === 'donate' && (
              <>
                <span className="price">FREE</span>
                <span className="muted small">Donated — you only cover parcel charges if shipped</span>
              </>
            )}
            {book.mode === 'exchange' && (
              <>
                <span className="price">SWAP</span>
                <span className="small">
                  Wants in return: <b>{book.exchangeFor}</b>
                </span>
              </>
            )}
          </div>

          <div className="speech panel">
            <div className="row between wrap gap">
              <h3>Exact condition</h3>
              <CondBadge id={book.condition} />
            </div>
            <p className="muted small">{cond.hint}</p>
            <p>{book.conditionNotes}</p>
            {flags.length > 0 ? (
              <div className="chips">
                {flags.map(([k]) => (
                  <span key={k} className="chip chip-static">
                    ⚠ {FLAG_LABELS[k] || k}
                  </span>
                ))}
              </div>
            ) : (
              <p className="small ok-text">✔ No highlighting, writing, missing pages or cover damage reported.</p>
            )}
          </div>

          <dl className="facts">
            <div>
              <dt>School / college</dt>
              <dd>
                {book.institution} <span className="pill">{book.institutionType}</span>
              </dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>📍 {book.city}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>{book.delivery.map((d) => (d === 'parcel' ? '📦 Parcel' : '🤝 Pickup')).join(' · ')}</dd>
            </div>
            <div>
              <dt>Posted</dt>
              <dd>{timeAgo(book.createdAt)}</dd>
            </div>
          </dl>

          {owner && (
            <Link to={`/user/${owner.id}`} className="owner-strip panel">
              <Avatar user={owner} size={48} />
              <div>
                <b>{owner.name}</b>
                {owner.alias && <span className="muted small"> · {owner.alias}</span>}
                <div className="muted small">{owner.institution}</div>
              </div>
              <span className="arrow">→</span>
            </Link>
          )}

          <div className="actions">
            {mine ? (
              <>
                <Link to={`/edit/${book.id}`} className="btn btn-primary">
                  ✎ Edit listing
                </Link>
                <Link to="/requests" className="btn">
                  Requests{incoming ? ` (${incoming} new)` : ''}
                </Link>
                <button className="btn btn-danger" onClick={() => setConfirmDel(true)}>
                  Delete
                </button>
              </>
            ) : myReq ? (
              <Link to="/requests" className="btn btn-primary">
                Your request: {STATUS_LABEL[myReq.status]} →
              </Link>
            ) : book.status !== 'available' ? (
              <button className="btn" disabled>
                Not available
              </button>
            ) : user ? (
              <button className="btn btn-primary btn-lg" onClick={() => setAsking(true)}>
                {book.mode === 'donate' ? 'Request this book' : book.mode === 'exchange' ? 'Offer a swap' : `Request to buy · ₹${book.price}`}
              </button>
            ) : (
              <Link to="/login" className="btn btn-primary btn-lg">
                Log in to request
              </Link>
            )}
          </div>
        </div>
      </div>

      {asking && (
        <RequestModal
          book={book}
          user={user}
          onClose={() => setAsking(false)}
          onSent={() => {
            setAsking(false);
            fx('REQUEST SENT');
            toast('Request sent! The owner will be notified.');
          }}
        />
      )}
      {confirmDel && (
        <Modal title="Delete this listing?" onClose={() => setConfirmDel(false)}>
          <p>“{book.title}” will be removed and any waiting requests will be declined.</p>
          <div className="row gap end">
            <button className="btn" onClick={() => setConfirmDel(false)}>
              Keep it
            </button>
            <button className="btn btn-danger" onClick={doDelete}>
              Yes, delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function RequestModal({ book, user, onClose, onSent }) {
  const { createRequest } = useStore();
  const [form, setForm] = useState({
    message: '',
    delivery: book.delivery[0],
    address: '',
    phone: '',
    offer: '',
  });
  const [err, setErr] = useState('');
  const set = (p) => setForm((f) => ({ ...f, ...p }));

  const submit = (e) => {
    e.preventDefault();
    const res = createRequest({ bookId: book.id, ...form });
    if (!res.ok) return setErr(res.error);
    onSent();
  };

  return (
    <Modal title={`Request “${book.title}”`} onClose={onClose}>
      <form onSubmit={submit} className="form" noValidate>
        {book.mode === 'sell' && (
          <p className="note">
            Price: <b>₹{book.price}</b> (set by the owner). Pay the owner directly once they accept.
          </p>
        )}
        {book.mode === 'exchange' && (
          <Field label="Book you'll give in exchange" hint={`Owner wants: ${book.exchangeFor}`} id="rq-offer">
            <input id="rq-offer" className="input" value={form.offer} onChange={(e) => set({ offer: e.target.value })} maxLength={140} />
          </Field>
        )}
        <div className="field">
          <span className="field-label">How do you want it?</span>
          <div className="chips">
            {book.delivery.map((d) => (
              <button type="button" key={d} className={`chip ${form.delivery === d ? 'on' : ''}`} onClick={() => set({ delivery: d })}>
                {d === 'parcel' ? '📦 Parcel to me' : `🤝 Pickup in ${book.city}`}
              </button>
            ))}
          </div>
        </div>
        {form.delivery === 'parcel' && (
          <Field label="Delivery address" hint="Shared only with the owner after you send the request" id="rq-addr">
            <textarea id="rq-addr" className="input" rows={3} value={form.address} onChange={(e) => set({ address: e.target.value })} maxLength={300} placeholder="House no, street, city, PIN code" />
          </Field>
        )}
        <Field label="Phone number" id="rq-phone">
          <input id="rq-phone" className="input" inputMode="tel" value={form.phone} onChange={(e) => set({ phone: e.target.value })} maxLength={15} placeholder="98765 43210" />
        </Field>
        <Field label="Message to owner (optional)" id="rq-msg">
          <textarea id="rq-msg" className="input" rows={2} value={form.message} onChange={(e) => set({ message: e.target.value })} maxLength={400} placeholder="Hi! I need this for my semester exams…" />
        </Field>
        {err && <p className="form-error">{err}</p>}
        <div className="row gap end">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit">
            Send request
          </button>
        </div>
        <p className="muted small">Signed in as {user.name}</p>
      </form>
    </Modal>
  );
}
