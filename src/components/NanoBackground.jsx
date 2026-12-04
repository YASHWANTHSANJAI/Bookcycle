import { useEffect, useRef } from 'react';
import { useStore } from '../store.jsx';

// Flowing nanoparticle field that drifts toward the pointer and links up like assembling nanites.
function Particles({ prefs }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const c1 = css.getPropertyValue('--primary').trim() || '#ff4d5e';
    const c2 = css.getPropertyValue('--secondary').trim() || '#ffc14d';
    const calm = prefs.motion === 'calm';
    const still = prefs.motion === 'off';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w, h, parts, raf;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
      const n = Math.round(Math.min(110, (innerWidth * innerHeight) / 15000) * (0.5 + prefs.bgPower / 100));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35 * dpr, vy: (Math.random() - 0.5) * 0.35 * dpr,
        r: (Math.random() * 1.6 + 0.6) * dpr, c: Math.random() < 0.7 ? c1 : c2,
      }));
    };
    const link = 120 * dpr;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        if (!still) {
          const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
          if (d < 180 * dpr && d > 1) { p.vx += (dx / d) * 0.012 * dpr; p.vy += (dy / d) * 0.012 * dpr; }
          p.vx *= 0.985; p.vy *= 0.985;
          const sp = calm ? 0.4 : 1;
          p.x += p.vx * sp + (Math.random() - 0.5) * 0.08;
          p.y += p.vy * sp + (Math.random() - 0.5) * 0.08;
          if (p.x < 0) p.x = w; if (p.x > w) p.x = 0; if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c; ctx.globalAlpha = 0.7; ctx.fill();
      }
      ctx.lineWidth = 0.6 * dpr;
      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const a = parts[i], b = parts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < link) {
            ctx.globalAlpha = (1 - d / link) * 0.28; ctx.strokeStyle = a.c;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      if (!still && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const move = (e) => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) draw(); };
    resize(); draw();
    addEventListener('resize', resize);
    addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', vis);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [prefs.suit, prefs.accent, prefs.motion, prefs.bgPower]);

  return <canvas ref={ref} className="bg-canvas" aria-hidden="true" />;
}

// Soft light that trails the pointer with easing.
function CursorGlow() {
  const ref = useRef(null);
  useEffect(() => {
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf;
    const move = (e) => { tx = e.clientX; ty = e.clientY; };
    const loop = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      if (ref.current) ref.current.style.transform = `translate3d(${x - 300}px, ${y - 300}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener('pointermove', move, { passive: true });
    loop();
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); };
  }, []);
  return <div ref={ref} className="cursor-glow" aria-hidden="true" />;
}

export default function NanoBackground() {
  const { prefs } = useStore();
  return (
    <div className="bg-layer" aria-hidden="true">
      {prefs.background === 'particles' && <Particles prefs={prefs} />}
      {prefs.background === 'aurora' && (
        <div className="aurora">
          <span /><span /><span />
        </div>
      )}
      {prefs.background === 'grid' && <div className="grid-bg" />}
      {prefs.cursorGlow && prefs.motion !== 'off' && matchMedia('(pointer: fine)').matches && <CursorGlow />}
    </div>
  );
}
