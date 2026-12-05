// Visual effects: confetti, number count-up, floating XP, view transitions and hero tilt.
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let cv = null, cx = null, parts = [], raf = 0;
const COLORS = ['#c6ff33', '#7d39eb', '#ffffff', '#a47bf5', '#e1ff91'];

export function confetti({ x = innerWidth / 2, y = innerHeight * 0.35, n = 140, spread = 1 } = {}) {
  if (reduced()) return;
  if (!cv) {
    cv = document.createElement('canvas'); cv.className = 'fx-canvas'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv); cx = cv.getContext('2d');
  }
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.2 * spread, s = 6 + Math.random() * 9;
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 3 + Math.random() * 4, c: COLORS[i % COLORS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, life: 1, shape: i % 3 });
  }
  if (!raf) raf = requestAnimationFrame(step);
}
function step() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
  for (const p of parts) {
    p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.0085;
    cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4)); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c;
    if (p.shape === 0) cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
    else if (p.shape === 1) { cx.beginPath(); cx.arc(0, 0, p.r * 0.7, 0, Math.PI * 2); cx.fill(); }
    else { cx.beginPath(); cx.moveTo(0, -p.r); cx.lineTo(p.r, p.r); cx.lineTo(-p.r, p.r); cx.closePath(); cx.fill(); }
    cx.restore();
  }
  if (parts.length) raf = requestAnimationFrame(step); else { raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
}

export function countUp(el, to, { dur = 900, fmt = v => Math.round(v).toLocaleString('es') } = {}) {
  if (!el) return;
  if (reduced()) { el.textContent = fmt(to); return; }
  const from = 0, t0 = performance.now();
  const tick = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(from + (to - from) * e);
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function floatText(text, target) {
  if (!target) return;
  const r = target.getBoundingClientRect(), el = document.createElement('div');
  el.className = 'float-xp'; el.textContent = text; el.setAttribute('aria-hidden', 'true');
  el.style.left = `${r.left + r.width / 2}px`; el.style.top = `${r.top}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

/** Run a DOM update inside a view transition when the browser supports it. */
export function transition(update) {
  if (document.startViewTransition && !reduced()) document.startViewTransition(update);
  else update();
}

/** Subtle 3D tilt that follows the pointer (and device tilt on phones). */
export function tilt(el) {
  if (!el || reduced()) return;
  const set = (x, y) => { el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`); el.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`); };
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); });
  el.addEventListener('pointerleave', () => set(0, 0));
}
