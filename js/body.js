// Body map: the anatomy plate with lime-lit muscle masks and a scan line. Groups are tappable.
import { MASKS, PLATE } from './masks.js';
import { GNAME } from './data.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function masks(view, lv, interactive) {
  return Object.entries(MASKS[view]).map(([g, d]) => {
    const v = Math.max(0, Math.min(1, lv[g] || 0));
    const style = v > 0 ? `style="--a:${(0.55 + 0.42 * v).toFixed(2)}"` : '';
    const a = interactive ? `role="button" tabindex="0" data-a="muscle" data-i="${g}" aria-label="${esc(GNAME[g])}${v > 0 ? `, trabajado al ${Math.round(v * 100)} %` : ''}"` : '';
    return `<path class="m ${v > 0 ? 'lit' : ''}" d="${d}" ${style} ${a}><title>${esc(GNAME[g])}</title></path>`;
  }).join('');
}

/** Both views. lv maps group id → 0..1. */
export function bodyMap(lv, label, { interactive = false } = {}) {
  return `<svg class="bmap" viewBox="0 0 ${PLATE.width} ${PLATE.height + 46}" role="group" aria-label="${esc(label)}">
    <image class="plate" href="img/anatomia.jpg" width="${PLATE.width}" height="${PLATE.height}"/>
    <g transform="translate(-${PLATE.offsetX} 0)">${masks('front', lv, interactive)}${masks('back', lv, interactive)}</g>
    <rect class="scan" x="0" y="0" width="${PLATE.width}" height="6"/>
    <text class="lbl" x="${PLATE.front}" y="${PLATE.height + 34}">FRENTE</text><text class="lbl" x="${PLATE.back}" y="${PLATE.height + 34}">ESPALDA</text>
  </svg>`;
}

/** Front view only, cropped for the hero card. */
export function heroFigure(lv) {
  return `<svg class="bmap hero-fig" viewBox="20 0 404 ${PLATE.height}" aria-hidden="true">
    <image class="plate" href="img/anatomia.jpg" width="${PLATE.width}" height="${PLATE.height}"/>
    <g transform="translate(-${PLATE.offsetX} 0)">${masks('front', lv, false)}</g>
    <rect class="scan" x="0" y="0" width="${PLATE.width}" height="6"/>
  </svg>`;
}
