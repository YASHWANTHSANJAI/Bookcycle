import { useState } from 'react';
import { useStore } from '../store.jsx';
import { Avatar, Cover, Empty, Field, Link, Modal, STATUS_LABEL, timeAgo, useUi } from '../ui.jsx';

const STEPS = ['pending', 'accepted', 'shipped', 'completed'];

export default function Requests() {
  const { data, user } = useStore();
  const [tab, setTab] = useState('in');

  if (!user) {
    return (
      <div className="page">
        <Empty title="Log in to see requests" action={<Link to="/login" className="btn btn-primary">Log in</Link>} />
      </div>
    );
  }

  const incoming = data.requests.filter((r) => r.sellerId === user.id).sort((a, b) => b.createdAt - a.createdAt);
  const outgoing = data.requests.filter((r) => r.buyerId === user.id).sort((a, b) => b.createdAt - a.createdAt);
  const list = tab === 'in' ? incoming : outgoing;
  const pendingIn = incoming.filter((r) => r.status === 'pending').length;
  const actionOut = outgoing.filter((r) => r.status === 'shipped').length;

  return (
    <div className="page narrow">
      <h1 className="page-title">Requests</h1>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'in'} className={`tab ${tab === 'in' ? 'on' : ''}`} onClick={() => setTab('in')}>
          For my books {pendingIn > 0 && <span className="dot-count">{pendingIn}</span>}
        </button>
        <button role="tab" aria-selected={tab === 'out'} className={`tab ${tab === 'out' ? 'on' : ''}`} onClick={() => setTab('out')}>
          I asked for {actionOut > 0 && <span className="dot-count">{actionOut}</span>}
        </button>
      </div>

      {list.length === 0 ? (
        <Empty
          title={tab === 'in' ? 'No requests yet' : "You haven't requested any books"}
          action={<Link to={tab === 'in' ? '/post' : '/'} className="btn">{tab === 'in' ? 'Post a book' : 'Browse books'}</Link>}
        >
          {tab === 'in' ? 'When someone wants one of your books, it shows up here.' : 'Find a book you need and send a request.'}
        </Empty>
      ) : (
        <div className="req-list">
          {list.map((r) => (
            <RequestCard key={r.id} r={r} side={tab} />
          ))}
        </div>
      )}
    </div>
  );
}

function RequestCard({ r, side }) {
  const store = useStore();
  const { toast, fx } = useUi();
  const [ship, setShip] = useState(false);
  const [declining, setDeclining] = useState(false);
  const book = store.data.books.find((b) => b.id === r.bookId);
  const other = store.data.users.find((u) => u.id === (side === 'in' ? r.buyerId : r.sellerId));
  const bookView = book || { title: '(removed listing)', author: '', photos: [] };
  const stepIdx = STEPS.indexOf(r.status);
  const ended = ['declined', 'cancelled'].includes(r.status);

  const act = (action, extra, word, msg) => {
    const res = store.updateRequest(r.id, action, extra);
    if (!res.ok) {
      toast(res.error, 'err');
      return false;
    }
    if (word) fx(word);
    toast(msg);
    return true;
  };

  return (
    <article className={`req panel ${ended ? 'req-ended' : ''}`}>
      <div className="req-top">
        <div className="req-cover">{book ? <Link to={`/book/${book.id}`}><Cover book={bookView} small /></Link> : <Cover book={bookView} small />}</div>
        <div className="req-main">
          <div className="row between wrap gap">
            <h3 className="req-title">{bookView.title}</h3>
            <span className={`status status-${r.status}`}>{STATUS_LABEL[r.status]}</span>
          </div>
          {other && (
            <Link to={`/user/${other.id}`} className="row gap-s req-who">
              <Avatar user={other} size={26} ring={false} />
              <span className="small">
                {side === 'in' ? 'From' : 'Owner'}: <b>{other.name}</b>
              </span>
            </Link>
          )}
          <p className="muted small">
            {book?.mode === 'sell' ? `₹${book.price}` : book?.mode === 'donate' ? 'Free' : 'Swap'} · {r.delivery === 'parcel' ? '📦 Parcel' : '🤝 Pickup'} · {timeAgo(r.createdAt)}
          </p>
        </div>
      </div>

      {!ended && (
        <ol className="steps" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s} className={i <= stepIdx ? 'done' : ''}>
              <span>{i + 1}</span>
              {s === 'pending' ? 'Requested' : s === 'accepted' ? 'Accepted' : s === 'shipped' ? (r.delivery === 'parcel' ? 'Shipped' : 'Handed over') : 'Received'}
            </li>
          ))}
        </ol>
      )}

      <div className="req-details">
        {r.message && <p className="bubble">“{r.message}”</p>}
        {r.offer && (
          <p className="small">
            🔁 Offering in exchange: <b>{r.offer}</b>
          </p>
        )}
        {/* Contact details are revealed to the owner; buyer sees owner's tracking */}
        {side === 'in' && r.status !== 'declined' && r.status !== 'cancelled' && (
          <div className="small contact">
            {r.delivery === 'parcel' && (
              <div>
                📍 <b>Ship to:</b> {r.address}
              </div>
            )}
            <div>
              📞 <b>Phone:</b> {r.status === 'pending' ? 'shown after you accept' : r.phone}
            </div>
          </div>
        )}
        {r.status === 'shipped' && r.delivery === 'parcel' && (
          <p className="small tracking">
            🚚 {r.courier} · Tracking ID: <b className="mono">{r.trackingId}</b>
          </p>
        )}
        {r.note && <p className="small muted">Note: {r.note}</p>}
      </div>

      <div className="row gap wrap end">
        {side === 'in' && r.status === 'pending' && (
          <>
            <button className="btn btn-sm" onClick={() => setDeclining(true)}>
              Decline
            </button>
            <button className="btn btn-sm btn-primary" onClick={() => act('accept', {}, 'ACCEPTED', 'Accepted! Contact the requester to arrange payment and delivery.')}>
              Accept
            </button>
          </>
        )}
        {side === 'in' && r.status === 'accepted' && (
          <>
            <button className="btn btn-sm" onClick={() => setDeclining(true)}>
              Release book
            </button>
            <button className="btn btn-sm btn-primary" onClick={() => setShip(true)}>
              {r.delivery === 'parcel' ? '📦 Mark as shipped' : '🤝 Mark handed over'}
            </button>
          </>
        )}
        {side === 'in' && r.status === 'shipped' && <span className="muted small">Waiting for {other?.name || 'the requester'} to confirm.</span>}
        {side === 'out' && ['pending', 'accepted'].includes(r.status) && (
          <button className="btn btn-sm" onClick={() => act('cancel', {}, null, 'Request cancelled.')}>
            Cancel request
          </button>
        )}
        {side === 'out' && r.status === 'shipped' && (
          <button className="btn btn-sm btn-primary" onClick={() => act('complete', {}, 'COMPLETE', 'Enjoy your book! Exchange completed.')}>
            ✔ I received the book
          </button>
        )}
        {side === 'out' && r.status === 'accepted' && other && <span className="muted small">Accepted — {other.name} will send it soon.</span>}
      </div>

      {ship && <ShipModal r={r} onClose={() => setShip(false)} onDone={(extra) => act('ship', extra, 'WHOOSH!', r.delivery === 'parcel' ? 'Marked as shipped.' : 'Marked as handed over.') && setShip(false)} />}
      {declining && (
        <DeclineModal
          releasing={r.status === 'accepted'}
          onClose={() => setDeclining(false)}
          onDone={(note) => act('decline', { note }, null, r.status === 'accepted' ? 'Book released and listed again.' : 'Request declined.') && setDeclining(false)}
        />
      )}
    </article>
  );
}

function ShipModal({ r, onClose, onDone }) {
  const [courier, setCourier] = useState('India Post');
  const [trackingId, setTrackingId] = useState('');
  const [note, setNote] = useState('');
  const parcel = r.delivery === 'parcel';
  return (
    <Modal title={parcel ? 'Parcel details' : 'Handed over?'} onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          onDone({ courier, trackingId, note });
        }}
      >
        {parcel ? (
          <>
            <Field label="Courier" id="sh-c">
              <select id="sh-c" className="input" value={courier} onChange={(e) => setCourier(e.target.value)}>
                {['India Post', 'DTDC', 'Delhivery', 'Blue Dart', 'Professional Couriers', 'Shiprocket', 'Other'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Tracking ID" hint="So the receiver can track the parcel" id="sh-t">
              <input id="sh-t" className="input mono" value={trackingId} onChange={(e) => setTrackingId(e.target.value.toUpperCase())} maxLength={30} placeholder="EK123456789IN" />
            </Field>
          </>
        ) : (
          <p>Confirm you've handed the book over in person.</p>
        )}
        <Field label="Note (optional)" id="sh-n">
          <input id="sh-n" className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} />
        </Field>
        <div className="row gap end">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit">
            Confirm
          </button>
        </div>
      </form>
    </Modal>
  );
}

function DeclineModal({ releasing, onClose, onDone }) {
  const [note, setNote] = useState('');
  return (
    <Modal title={releasing ? 'Release this book?' : 'Decline request?'} onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          onDone(note);
        }}
      >
        <p>{releasing ? 'The request will be declined and your book becomes available again.' : 'The requester will see that you declined.'}</p>
        <Field label="Reason (optional)" id="dc-n">
          <input id="dc-n" className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} placeholder="e.g. Already promised to a friend" />
        </Field>
        <div className="row gap end">
          <button type="button" className="btn" onClick={onClose}>
            Back
          </button>
          <button className="btn btn-danger" type="submit">
            {releasing ? 'Release' : 'Decline'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
