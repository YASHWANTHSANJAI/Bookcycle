import { useState } from 'react';
import { useStore } from '../store.jsx';
import { DEMO_PASSWORD } from '../seed.js';
import { Field, go, useUi } from '../ui.jsx';
import Logo from '../components/Logo.jsx';

export default function Auth() {
  const store = useStore();
  const { toast, fx } = useUi();
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', institution: '', institutionType: 'college', city: '' });
  const set = (p) => setForm((f) => ({ ...f, ...p }));

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    const res = mode === 'login' ? await store.login(form.email, form.password) : await store.register(form);
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    fx(mode === 'login' ? 'WELCOME BACK' : 'ACCOUNT READY');
    toast(mode === 'login' ? 'Logged in.' : 'Account created — welcome to BookCycle!');
    go(mode === 'login' ? '/' : '/profile');
  };

  const demo = async () => {
    setBusy(true);
    const res = await store.login('demo@bookcycle.app', DEMO_PASSWORD);
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    fx('WELCOME');
    toast('Logged in as the demo account.');
    go('/');
  };

  return (
    <div className="page auth-page">
      <div className="auth panel tilt-r">
        <div className="auth-head">
          <span className="auth-logo"><Logo size={46} /></span>
          <h1>{mode === 'login' ? 'Welcome back' : 'Join BookCycle'}</h1>
        </div>
        <div className="tabs">
          <button className={`tab ${mode === 'login' ? 'on' : ''}`} onClick={() => { setMode('login'); setErr(''); }}>
            Log in
          </button>
          <button className={`tab ${mode === 'register' ? 'on' : ''}`} onClick={() => { setMode('register'); setErr(''); }}>
            Sign up
          </button>
        </div>
        <form className="form" onSubmit={submit} noValidate>
          {mode === 'register' && (
            <Field label="Full name" id="a-name">
              <input id="a-name" className="input" autoComplete="name" value={form.name} onChange={(e) => set({ name: e.target.value })} maxLength={50} />
            </Field>
          )}
          <Field label="Email" id="a-email">
            <input id="a-email" className="input" type="email" autoComplete="email" value={form.email} onChange={(e) => set({ email: e.target.value })} maxLength={80} />
          </Field>
          <Field label="Password" hint={mode === 'register' ? 'At least 6 characters' : undefined} id="a-pass">
            <input id="a-pass" className="input" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={(e) => set({ password: e.target.value })} maxLength={64} />
          </Field>
          {mode === 'register' && (
            <>
              <div className="two">
                <Field label="School / college" id="a-inst">
                  <input id="a-inst" className="input" value={form.institution} onChange={(e) => set({ institution: e.target.value })} maxLength={100} />
                </Field>
                <Field label="Type" id="a-type">
                  <select id="a-type" className="input" value={form.institutionType} onChange={(e) => set({ institutionType: e.target.value })}>
                    <option value="college">College</option>
                    <option value="school">School</option>
                  </select>
                </Field>
              </div>
              <Field label="City" id="a-city">
                <input id="a-city" className="input" value={form.city} onChange={(e) => set({ city: e.target.value })} maxLength={60} />
              </Field>
            </>
          )}
          {err && <p className="form-error">{err}</p>}
          <button className="btn btn-primary btn-lg full" type="submit" disabled={busy}>
            {busy ? '…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>
        <div className="or">
          <span>or</span>
        </div>
        <button className="btn full" onClick={demo} disabled={busy}>
          ⚡ Try the demo account
        </button>
        <p className="muted small center">Accounts are stored on this device only (demo version).</p>
      </div>
    </div>
  );
}
