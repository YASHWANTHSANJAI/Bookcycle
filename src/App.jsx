import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useStore } from './store.jsx';
import { useRoute, Link, Avatar } from './ui.jsx';
import Browse from './pages/Browse.jsx';
import BookDetail from './pages/BookDetail.jsx';
import PostBook from './pages/PostBook.jsx';
import Requests from './pages/Requests.jsx';
import Profile, { UserPage } from './pages/Profile.jsx';
import Auth from './pages/Auth.jsx';
import Logo from './components/Logo.jsx';
import NanoBackground from './components/NanoBackground.jsx';
import SettingsDrawer from './components/SettingsDrawer.jsx';
import { IconBooks, IconInbox, IconPlus, IconSliders } from './components/Icons.jsx';

export default function App() {
  const { ready, user, data } = useStore();
  const { parts, path } = useRoute();
  const [drawer, setDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);
  const [pill, setPill] = useState(null);
  const [a, b] = parts;

  // the old /settings link now simply opens the customise drawer
  useEffect(() => {
    if (a === 'settings') {
      setDrawer(true);
      window.location.replace('#/');
    }
  }, [a]);

  useLayoutEffect(() => {
    const on = () => setScrolled(scrollY > 8);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  // liquid pill that glides to the active nav item
  useLayoutEffect(() => {
    const place = () => {
      const el = navRef.current?.querySelector('.nav-link.on');
      setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    };
    place();
    const ro = new ResizeObserver(place);
    if (navRef.current) ro.observe(navRef.current);
    document.fonts?.ready.then(place);
    return () => ro.disconnect();
  }, [path, ready, user]);

  if (!ready) {
    return (
      <>
        <NanoBackground />
        <div className="loading"><div className="nano-blob"><span /><span /><span /></div>LOADING…</div>
      </>
    );
  }

  const badge = user
    ? data.requests.filter((r) => (r.sellerId === user.id && r.status === 'pending') || (r.buyerId === user.id && r.status === 'shipped')).length
    : 0;

  let page;
  if (!a || a === 'settings') page = <Browse />;
  else if (a === 'book' && b) page = <BookDetail key={b} id={b} />;
  else if (a === 'post') page = <PostBook key="new" />;
  else if (a === 'edit' && b) page = <PostBook key={`e-${b}`} editId={b} />;
  else if (a === 'requests') page = <Requests />;
  else if (a === 'profile') page = <Profile />;
  else if (a === 'user' && b) page = <UserPage key={b} id={b} />;
  else if (a === 'login') page = <Auth />;
  else
    page = (
      <div className="page">
        <div className="empty panel">
          <div className="empty-orb" aria-hidden="true"><i /><i /></div>
          <h3>404 — this page drifted away.</h3>
          <Link to="/" className="btn btn-primary">
            Back to books
          </Link>
        </div>
      </div>
    );

  const nav = [
    { to: '/', label: 'Books', icon: <IconBooks />, match: path === '/' || a === 'book' },
    { to: user ? '/post' : '/login', label: 'Post', icon: <IconPlus />, match: a === 'post' || a === 'edit' },
    { to: '/requests', label: 'Requests', icon: <IconInbox />, match: a === 'requests', badge },
  ];

  return (
    <div className="app">
      <NanoBackground />
      <header className={'topbar' + (scrolled ? ' scrolled' : '')}>
        <Link to="/" className="brand" aria-label="BookCycle home">
          <Logo />
          <span>
            Book<b>Cycle</b>
          </span>
        </Link>
        <nav className="topnav" aria-label="Main" ref={navRef}>
          {pill && <span className="nav-pill" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} aria-hidden="true" />}
          {nav.map((n) => (
            <Link key={n.label} to={n.to} className={`nav-link ${n.match ? 'on' : ''}`}>
              {n.icon}
              <span>{n.label}</span>
              {n.badge > 0 && <span className="dot-count">{n.badge}</span>}
            </Link>
          ))}
        </nav>
        <div className="topbar-right">
          <button className="icon-btn spin-hover" title="Customise" aria-label="Customise the look" onClick={() => setDrawer(true)}>
            <IconSliders />
          </button>
          {user ? (
            <Link to="/profile" className={`me ${a === 'profile' ? 'on' : ''}`} aria-label="My profile">
              <Avatar user={user} size={36} />
              <span className="me-name">{user.name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              Log in
            </Link>
          )}
        </div>
      </header>

      <main className="main">
        <div className="route" key={path}>
          {page}
        </div>
      </main>

      <footer className="footer">
        <p>
          <b>BookCycle</b> · because knowledge shouldn't depend on what you can afford
        </p>
        <p className="muted small mono">NANOTECH UI · BUILT BY YASHWANTH SANJAI S</p>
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
        <button className="bn-link" onClick={() => setDrawer(true)}>
          <span className="bn-icon"><IconSliders /></span>
          Customise
        </button>
      </nav>

      <SettingsDrawer open={drawer} onClose={() => setDrawer(false)} />
    </div>
  );
}
