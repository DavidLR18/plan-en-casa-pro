// Small SVG charts: line (with area), bars and a consistency heatmap. Drawn on render, animated in CSS.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = v => (+v || 0).toLocaleString('es', { maximumFractionDigits: 1 });

export function lineChart(points, { label = '', unit = '', h = 180 } = {}) {
  if (points.length < 2) return `<p class="empty">${points.length ? 'Necesitas al menos dos registros para ver la tendencia.' : 'Todavía no hay datos.'}</p>`;
  const W = 340, H = h, P = { l: 34, r: 14, t: 16, b: 26 };
  const vs = points.map(p => p.v), min = Math.min(...vs), max = Math.max(...vs), span = max - min || 1;
  const x = i => P.l + (i * (W - P.l - P.r)) / (points.length - 1);
  const y = v => P.t + (1 - (v - min) / span) * (H - P.t - P.b);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join('');
  const area = `${d}L${x(points.length - 1).toFixed(1)} ${H - P.b}L${P.l} ${H - P.b}Z`;
  const ticks = [min, min + span / 2, max].map(v => `<text x="${P.l - 6}" y="${y(v) + 3}" text-anchor="end">${nf(v)}</text><line class="grid" x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/>`).join('');
  const last = points[points.length - 1], first = points[0];
  const dates = `<text x="${P.l}" y="${H - 6}">${esc(first.l || '')}</text><text x="${W - P.r}" y="${H - 6}" text-anchor="end">${esc(last.l || '')}</text>`;
  const dots = points.map((p, i) => `<circle class="pt" cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${i === points.length - 1 ? 4.5 : 2.5}"><title>${esc(p.l || '')}: ${nf(p.v)} ${unit}</title></circle>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}. Último valor ${nf(last.v)} ${unit}."><defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--lime)" stop-opacity=".35"/><stop offset="1" stop-color="var(--lime)" stop-opacity="0"/></linearGradient></defs>${ticks}<path class="area" d="${area}" fill="url(#ga)"/><path class="ln" d="${d}" pathLength="1"/>${dots}${dates}</svg>`;
}

export function barChart(items, { label = '', unit = '', h = 160 } = {}) {
  const W = 340, H = h, P = { l: 8, r: 8, t: 18, b: 24 }, max = Math.max(1, ...items.map(i => i.v));
  const bw = (W - P.l - P.r) / items.length;
  const bars = items.map((it, i) => {
    const bh = (it.v / max) * (H - P.t - P.b), x = P.l + i * bw + bw * 0.18, y = H - P.b - bh, cur = i === items.length - 1;
    return `<g><rect class="bar ${cur ? 'cur' : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${Math.max(2, bh).toFixed(1)}" rx="4" style="--i:${i}"><title>${esc(it.label)}: ${nf(it.v)} ${unit}</title></rect><text x="${(x + bw * 0.32).toFixed(1)}" y="${H - 8}" text-anchor="middle">${esc(it.label)}</text>${it.v ? `<text class="val" x="${(x + bw * 0.32).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle">${it.v >= 1000 ? nf(it.v / 1000) + 't' : nf(it.v)}</text>` : ''}</g>`;
  }).join('');
  return `<svg class="chart bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${bars}</svg>`;
}

/** 12 weeks × 7 days of training days. */
export function heatmap(dates) {
  const set = new Set(dates), now = new Date(); now.setHours(0, 0, 0, 0);
  const start = new Date(now); start.setDate(start.getDate() - ((now.getDay() + 6) % 7) - 7 * 11);
  let cells = '', active = 0;
  for (let w = 0; w < 12; w++) for (let d = 0; d < 7; d++) {
    const day = new Date(start); day.setDate(start.getDate() + w * 7 + d);
    const k = day.toDateString(), on = set.has(k), fut = day > now;
    if (on) active++;
    cells += `<rect x="${w * 26 + 22}" y="${d * 22}" width="20" height="18" rx="5" class="${on ? 'on' : fut ? 'fut' : ''}${k === now.toDateString() ? ' now' : ''}"><title>${day.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}${on ? ': entrenaste' : ''}</title></rect>`;
  }
  const lab = ['L', '', 'X', '', 'V', '', 'D'].map((l, i) => l ? `<text x="8" y="${i * 22 + 13}" text-anchor="middle">${l}</text>` : '').join('');
  return { svg: `<svg class="chart heat" viewBox="0 0 336 154" role="img" aria-label="Constancia: ${active} días entrenados en las últimas 12 semanas.">${lab}${cells}</svg>`, active };
}

/** Animated ring. p from 0 to 1. */
export function ring(p, inner, { size = 64, stroke = 7, cls = '' } = {}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, p)));
  return `<svg class="ring ${cls}" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle class="tr" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}"/><circle class="vl" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${c.toFixed(2)}" style="--off:${off.toFixed(2)};--len:${c.toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>${inner ? `<text x="50%" y="50%">${inner}</text>` : ''}</svg>`;
}
