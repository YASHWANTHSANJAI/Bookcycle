import { useStore } from './store.jsx';
import { useRoute, Link, Avatar } from './ui.jsx';
import Browse from './pages/Browse.jsx';
import BookDetail from './pages/BookDetail.jsx';
import PostBook from './pages/PostBook.jsx';
import Requests from './pages/Requests.jsx';
import Profile, { UserPage } from './pages/Profile.jsx';
import Auth from './pages/Auth.jsx';
import SuitUp from './pages/SuitUp.jsx';

export default function App() {
  const { ready, user, data } = useStore();
  const { parts, path } = useRoute();

  if (!ready) return <div className="loading">LOADING…</div>;

  const badge = user
    ? data.requests.filter((r) => (r.sellerId === user.id && r.status === 'pending') || (r.buyerId === user.id && r.status === 'shipped')).length
    : 0;

  let page;
  const [a, b] = parts;
  if (!a) page = <Browse />;
  else if (a === 'book' && b) page = <BookDetail key={b} id={b} />;
  else if (a === 'post') page = <PostBook key="new" />;
  else if (a === 'edit' && b) page = <PostBook key={`e-${b}`} editId={b} />;
  else if (a === 'requests') page = <Requests />;
  else if (a === 'profile') page = <Profile />;
  else if (a === 'user' && b) page = <UserPage key={b} id={b} />;
  else if (a === 'login') page = <Auth />;
  else if (a === 'settings') page = <SuitUp />;
  else
    page = (
      <div className="page">
        <div className="empty panel">
          <div className="empty-burst">404</div>
          <h3>This page vanished in a snap.</h3>
          <Link to="/" className="btn">
            Back to books
          </Link>
        </div>
      </div>
    );

  const nav = [
    { to: '/', label: 'Books', icon: '📚', match: path === '/' || a === 'book' },
    { to: user ? '/post' : '/login', label: 'Post', icon: '➕', match: a === 'post' || a === 'edit' },
    { to: '/requests', label: 'Requests', icon: '📨', match: a === 'requests', badge },
    { to: '/settings', label: 'Suit Up', icon: '🎨', match: a === 'settings' },
  ];

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="logo" aria-label="BookCycle home">
          <span className="logo-burst" aria-hidden="true">
            📖
          </span>
          <span className="logo-text">
            Book<span>Cycle</span>
          </span>
        </Link>
        <nav className="topnav" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.label} to={n.to} className={`nav-link ${n.match ? 'on' : ''}`}>
              {n.label}
              {n.badge > 0 && <span className="dot-count">{n.badge}</span>}
            </Link>
          ))}
        </nav>
        {user ? (
          <Link to="/profile" className={`me ${a === 'profile' ? 'on' : ''}`} aria-label="My profile">
            <Avatar user={user} size={38} />
            <span className="me-name">{user.name.split(' ')[0]}</span>
          </Link>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm">
            Log in
          </Link>
        )}
      </header>

      <main>{page}</main>

      <footer className="footer">
        <p>
          <b>BookCycle</b> — because knowledge shouldn't depend on what you can afford.
        </p>
        <p className="muted small">Fan-inspired comic styling. Not affiliated with any comic publisher.</p>
      </footer>

      <nav className="bottomnav" aria-label="Mobile">
        {nav.map((n) => (
          <Link key={n.label} to={n.to} className={`bn-link ${n.match ? 'on' : ''}`}>
            <span className="bn-icon">
              {n.icon}
              {n.badge > 0 && <span className="dot-count">{n.badge}</span>}
            </span>
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
