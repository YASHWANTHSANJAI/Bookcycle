import { useState } from 'react';
import { useStore } from '../store.jsx';
import { THEMES, HEAD_FONTS, BODY_FONTS, CARD_FRAMES } from '../themes.js';
import { Modal, useUi } from '../ui.jsx';

export default function SuitUp() {
  const store = useStore();
  const { prefs, setPrefs, resetPrefs } = store;
  const { toast, fx } = useUi();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="page">
      <h1 className="page-title">Suit Up</h1>
      <p className="muted">Customize your BookCycle universe. Changes save automatically on this device.</p>

      <div className="suit-layout">
        <div className="suit-main">
          <section className="panel form-panel">
            <h2 className="section-title">Hero universe</h2>
            <div className="theme-grid">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  className={`theme-opt ${prefs.theme === t.id ? 'on' : ''}`}
                  onClick={() => {
                    setPrefs({ theme: t.id });
                    fx('ZAP!');
                  }}
                  aria-pressed={prefs.theme === t.id}
                >
                  <span className="swatches">
                    <i style={{ background: t.primary }} />
                    <i style={{ background: t.secondary }} />
                    <i style={{ background: t.accent }} />
                  </span>
                  <b>{t.name}</b>
                  <small>{t.tag}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="panel form-panel">
            <h2 className="section-title">Paper</h2>
            <div className="chips">
              {[
                ['light', '☀ Daylight paper'],
                ['dark', '🌙 Night patrol'],
              ].map(([v, l]) => (
                <button key={v} className={`chip chip-lg ${prefs.mode === v ? 'on' : ''}`} onClick={() => setPrefs({ mode: v })}>
                  {l}
                </button>
              ))}
            </div>
          </section>

          <section className="panel form-panel">
            <h2 className="section-title">Headline font</h2>
            <div className="font-grid">
              {HEAD_FONTS.map((f) => (
                <button key={f.id} className={`font-opt ${prefs.headFont === f.id ? 'on' : ''}`} onClick={() => setPrefs({ headFont: f.id })} style={{ fontFamily: f.css }}>
                  <span className="font-sample">KA-POW!</span>
                  <small style={{ fontFamily: 'var(--font-body)' }}>{f.label}</small>
                </button>
              ))}
            </div>
            <h2 className="section-title">Body font</h2>
            <div className="font-grid">
              {BODY_FONTS.map((f) => (
                <button key={f.id} className={`font-opt ${prefs.bodyFont === f.id ? 'on' : ''}`} onClick={() => setPrefs({ bodyFont: f.id })} style={{ fontFamily: f.css }}>
                  <span className="font-sample-body">The quick hero reads the book.</span>
                  <small>{f.label}</small>
                </button>
              ))}
            </div>
            <label className="field">
              <span className="field-label">Text size: {prefs.fontScale}%</span>
              <input type="range" min="90" max="120" step="5" value={prefs.fontScale} onChange={(e) => setPrefs({ fontScale: Number(e.target.value) })} />
            </label>
          </section>

          <section className="panel form-panel">
            <h2 className="section-title">Comic effects</h2>
            <label className="field">
              <span className="field-label">Halftone dots: {['Off', 'Subtle', 'Classic', 'Heavy'][prefs.halftone]}</span>
              <input type="range" min="0" max="3" step="1" value={prefs.halftone} onChange={(e) => setPrefs({ halftone: Number(e.target.value) })} />
            </label>
            <label className="field">
              <span className="field-label">Ink outline: {prefs.ink}px</span>
              <input type="range" min="2" max="5" step="1" value={prefs.ink} onChange={(e) => setPrefs({ ink: Number(e.target.value) })} />
            </label>
            <div className="toggles">
              <Toggle label="Tilted comic panels" on={prefs.tilt} set={(v) => setPrefs({ tilt: v })} />
              <Toggle label="Sound-effect bursts (POW!, THWIP!)" on={prefs.fx} set={(v) => setPrefs({ fx: v })} />
              <Toggle label="Animations" on={prefs.motion} set={(v) => setPrefs({ motion: v })} />
            </div>
          </section>

          <section className="panel form-panel">
            <h2 className="section-title">Hero card frame</h2>
            <div className="chips">
              {CARD_FRAMES.map((c) => (
                <button key={c.id} className={`chip ${prefs.cardFrame === c.id ? 'on' : ''}`} onClick={() => setPrefs({ cardFrame: c.id })}>
                  {c.label}
                </button>
              ))}
            </div>
          </section>

          <section className="panel form-panel">
            <h2 className="section-title">Reset</h2>
            <div className="row gap wrap">
              <button className="btn" onClick={() => setConfirmReset('prefs')}>
                Reset look to default
              </button>
              <button className="btn btn-danger" onClick={() => setConfirmReset('data')}>
                Reset demo books & requests
              </button>
            </div>
          </section>
        </div>

        <aside className="suit-preview">
          <div className="panel preview-panel tilt-r">
            <p className="kicker">Live preview</p>
            <h2 className="preview-title">BookCycle</h2>
            <div className="speech">
              <p>With great books comes great responsibility!</p>
            </div>
            <div className="row gap wrap">
              <button className="btn btn-primary btn-sm" onClick={() => fx('POW!')}>
                Test burst
              </button>
              <span className="tag tag-sell static">₹180</span>
              <span className="tag tag-donate static">FREE</span>
              <span className="tag tag-swap static">SWAP</span>
            </div>
          </div>
        </aside>
      </div>

      {confirmReset && (
        <Modal title={confirmReset === 'prefs' ? 'Reset your look?' : 'Reset demo data?'} onClose={() => setConfirmReset(false)}>
          <p>
            {confirmReset === 'prefs'
              ? 'Theme, fonts and effects go back to the defaults.'
              : 'All books and requests return to the starting demo set. Accounts you created are kept, but their listings are removed.'}
          </p>
          <div className="row gap end">
            <button className="btn" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
            <button
              className="btn btn-danger"
              onClick={async () => {
                if (confirmReset === 'prefs') resetPrefs();
                else await store.resetDemo();
                setConfirmReset(false);
                toast('Reset done.');
              }}
            >
              Reset
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Toggle({ label, on, set }) {
  return (
    <button className={`toggle ${on ? 'on' : ''}`} role="switch" aria-checked={on} onClick={() => set(!on)}>
      <span className="toggle-track">
        <span className="toggle-knob" />
      </span>
      {label}
    </button>
  );
}
