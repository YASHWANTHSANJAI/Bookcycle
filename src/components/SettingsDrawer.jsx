import { useEffect, useState } from 'react';
import { useStore } from '../store.jsx';
import { Modal, useUi } from '../ui.jsx';
import { IconCheck, IconClose, IconPipette, IconReset } from './Icons.jsx';
import {
  ACCENTS, BACKGROUNDS, BODY_FONTS, CARD_FRAMES, CARD_LAYOUTS, DENSITIES, DISPLAY_FONTS, MOTIONS, SHAPES, SUITS,
} from '../themes.js';

function Seg({ value, options, onChange, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {Object.entries(options).map(([k, o]) => (
        <button key={k} role="radio" aria-checked={value === k} className={value === k ? 'on' : ''} onClick={(e) => onChange(k, e)}>
          {typeof o === 'string' ? o : o.name}
        </button>
      ))}
    </div>
  );
}

function Switch({ title, hint, checked, onChange }) {
  return (
    <label className="toggle-row">
      <div>
        <b>{title}</b>
        <span>{hint}</span>
      </div>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch" aria-hidden="true" />
    </label>
  );
}

export default function SettingsDrawer({ open, onClose }) {
  const { prefs: s, setPrefs, resetPrefs, resetDemo } = useStore();
  const { toast } = useUi();
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === 'Escape' && !confirm && onClose();
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [open, onClose, confirm]);

  const update = (patch, e) => setPrefs(patch, e);

  return (
    <>
      <div className={'scrim' + (open ? ' show' : '')} onClick={onClose} aria-hidden="true" />
      <aside className={'drawer' + (open ? ' open' : '')} aria-label="Customise BookCycle" aria-hidden={!open} inert={open ? undefined : ''}>
        <header className="drawer-head">
          <div>
            <p className="eyebrow mono">SUIT CONFIGURATOR</p>
            <h2>Customise</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><IconClose /></button>
        </header>

        <div className="drawer-body">
          <section>
            <h3 className="opt-title">Suit</h3>
            <div className="suit-grid">
              {Object.entries(SUITS).map(([k, t]) => (
                <button
                  key={k}
                  className={'suit-card' + (s.suit === k ? ' on' : '')}
                  onClick={(e) => update({ suit: k, accent: null }, e)}
                  style={{ '--sb': t.bg, '--sp': t.primary, '--ss': t.secondary, '--st': t.text, '--su': t.surface }}
                  aria-pressed={s.suit === k}
                >
                  <span className="suit-swatch"><i /><i /><i /></span>
                  <b>{t.name}</b>
                  <small>{t.tag}</small>
                  {s.suit === k && <IconCheck className="suit-check" size={14} />}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="opt-title">Accent colour</h3>
            <div className="accent-row">
              {ACCENTS.map((c) => (
                <button key={c} className={'accent-dot' + (s.accent === c ? ' on' : '')} style={{ background: c }}
                  onClick={(e) => update({ accent: c }, e)} aria-label={`Accent ${c}`} aria-pressed={s.accent === c} />
              ))}
              <label className="accent-dot picker" title="Pick any colour">
                <IconPipette size={14} />
                <input type="color" value={s.accent || SUITS[s.suit].primary} onChange={(e) => update({ accent: e.target.value })} aria-label="Custom accent colour" />
              </label>
              {s.accent && <button className="link-btn small" onClick={(e) => update({ accent: null }, e)}>Use suit colour</button>}
            </div>
          </section>

          <section>
            <h3 className="opt-title">Shape</h3>
            <Seg label="Shape" value={s.shape} options={SHAPES} onChange={(v) => update({ shape: v })} />
          </section>

          <section>
            <h3 className="opt-title">Motion</h3>
            <Seg label="Motion" value={s.motion} options={MOTIONS} onChange={(v) => update({ motion: v })} />
            <p className="opt-hint">Calm slows every animation; Off removes them.</p>
          </section>

          <section>
            <h3 className="opt-title">Background</h3>
            <Seg label="Background" value={s.background} options={BACKGROUNDS} onChange={(v) => update({ background: v })} />
            <h3 className="opt-title sub">Intensity <span className="mono muted">{s.bgPower}%</span></h3>
            <input type="range" min="20" max="100" step="5" value={s.bgPower} onChange={(e) => update({ bgPower: Number(e.target.value) })} className="range" aria-label="Background intensity" />
          </section>

          <section>
            <h3 className="opt-title">Glass <span className="mono muted">{s.glass}%</span></h3>
            <input type="range" min="35" max="100" value={s.glass} onChange={(e) => update({ glass: Number(e.target.value) })} className="range" aria-label="Panel opacity" />
            <div className="range-labels mono"><span>See-through</span><span>Solid</span></div>
          </section>

          <section>
            <h3 className="opt-title">Headline typeface</h3>
            <div className="font-grid">
              {Object.entries(DISPLAY_FONTS).map(([k, f]) => (
                <button key={k} className={'font-card' + (s.font === k ? ' on' : '')} onClick={() => update({ font: k })} aria-pressed={s.font === k}>
                  <b style={{ fontFamily: f.css }}>Aa</b>
                  <span>{f.name}</span>
                  <small>{f.note}</small>
                </button>
              ))}
            </div>
            <h3 className="opt-title sub">Body typeface</h3>
            <div className="font-grid">
              {Object.entries(BODY_FONTS).map(([k, f]) => (
                <button key={k} className={'font-card' + (s.bodyFont === k ? ' on' : '')} onClick={() => update({ bodyFont: k })} aria-pressed={s.bodyFont === k}>
                  <b style={{ fontFamily: f.css }}>Aa</b>
                  <span>{f.name}</span>
                  <small>{f.note}</small>
                </button>
              ))}
            </div>
            <h3 className="opt-title sub">Text size <span className="mono muted">{s.fontScale}%</span></h3>
            <input type="range" min="90" max="125" step="5" value={s.fontScale} onChange={(e) => update({ fontScale: Number(e.target.value) })} className="range" aria-label="Text size" />
          </section>

          <section>
            <h3 className="opt-title">Density</h3>
            <Seg label="Density" value={s.density} options={DENSITIES} onChange={(v) => update({ density: v })} />
          </section>

          <section>
            <h3 className="opt-title">Book cards</h3>
            <Seg label="Book card layout" value={s.cardLayout} options={CARD_LAYOUTS} onChange={(v) => update({ cardLayout: v })} />
            <h3 className="opt-title sub">Profile card frame</h3>
            <div className="seg" role="radiogroup" aria-label="Profile card frame">
              {CARD_FRAMES.map((f) => (
                <button key={f.id} role="radio" aria-checked={s.cardFrame === f.id} className={s.cardFrame === f.id ? 'on' : ''} onClick={() => update({ cardFrame: f.id })}>
                  {f.label}
                </button>
              ))}
            </div>
          </section>

          <section className="switches">
            <Switch title="3D card tilt" hint="Book cards lean toward your pointer" checked={s.tilt} onChange={(v) => update({ tilt: v })} />
            <Switch title="Cursor glow" hint="A soft light follows your pointer" checked={s.cursorGlow} onChange={(v) => update({ cursorGlow: v })} />
            <Switch title="Action pulses" hint="A ring pulse confirms posts, requests and saves" checked={s.pulse} onChange={(v) => update({ pulse: v })} />
          </section>

          <section>
            <h3 className="opt-title">Reset</h3>
            <div className="reset-row">
              <button className="btn btn-ghost btn-sm" onClick={(e) => resetPrefs(e)}><IconReset size={15} /> Reset look</button>
              <button className="btn btn-danger btn-sm" onClick={() => setConfirm(true)}>Reset demo books</button>
            </div>
          </section>
        </div>

        <footer className="drawer-foot">
          <button className="btn btn-primary btn-sm" onClick={onClose}><IconCheck size={15} /> Done</button>
        </footer>
      </aside>

      {confirm && (
        <Modal title="Reset demo data?" onClose={() => setConfirm(false)}>
          <p>All books and requests return to the starting demo set. Accounts you created are kept, but their listings are removed.</p>
          <div className="row gap end">
            <button className="btn" onClick={() => setConfirm(false)}>Cancel</button>
            <button
              className="btn btn-danger"
              onClick={async () => {
                await resetDemo();
                setConfirm(false);
                toast('Demo data reset.');
              }}
            >
              Reset
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
