// Plan en casa Pro: views, routing and interaction.
import { GROUPS, GNAME, EX, EQUIPMENT, LIMITS, GOALS, LEVELS_TXT, SCHEDULE, WEEKDAYS, WEEKS, WARMUP, BADGES, TEMPLATES, stretchesFor } from './data.js';
import { buildProgram, sessionFor, estMinutes, suggest, swapOptions, usesLoad, e1rm } from './plan.js';
import { S, save, reset, replace, doneIn, dayDone, nextDay, streakWeeks, levelInfo, bestOf, records, totalVolume, totalSets, totalPRs, weeklyVolume, weekMuscleSets, e1rmSeries, checkBadges, mondayOf } from './store.js';
import { sfx, say, hush, buzz, unlock } from './audio.js';
import { confetti, countUp, floatText, transition, tilt, reduced } from './fx.js';
import { lineChart, barChart, heatmap, ring } from './charts.js';
import { bodyMap, heroFigure } from './body.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = v => (+v || 0).toLocaleString('es', { maximumFractionDigits: 1 });
const mmss = n => { n = Math.max(0, Math.ceil(n)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
const fDate = iso => new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'short' });
const app = $('#app');

const U = { view: 'home', tab: 'hoy', day: null, ob: 0, draft: null, prEx: null, timer: null, rest: null, clock: null };

/* ═══════════ ICONS ═══════════ */
const I = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10.4-6.8c.6-.4.6-1.2 0-1.6L9.6 4.4C8.9 3.9 8 4.4 8 5.2z"/></svg>',
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/></svg>',
  plan: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M3.5 9h17M7 4v4M17 4v4"/><rect x="3.5" y="6" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M8 13h3v3H8z"/></svg>',
  chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M6 12h12"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M6 12h12M12 6v12"/></svg>',
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.6 2.5c.3 2.6-1 4.3-2.4 5.9C8.7 10 7 11.9 7 14.8 7 18.3 9.3 21 12.3 21c3.2 0 5.7-2.6 5.7-6 0-2.6-1.3-4.3-2.4-5.6-.2 1.5-.9 2.6-2 3.1.6-3.6-.2-7-1-9Z"/></svg>',
  swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M7 4 4 7l3 3M4 7h13M17 20l3-3-3-3M20 17H7"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M12 11v5M12 7.6v.1"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.6z"/></svg>',
  yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4.5" fill="currentColor"/><path fill="#0b0c0e" d="m10 9 5.2 3-5.2 3z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.5" fill="currentColor"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h2.4v14H7zM20 6.2v11.6c0 .8-.9 1.3-1.6.8L10.5 13a1.2 1.2 0 0 1 0-2l7.9-5.6c.7-.5 1.6 0 1.6.8z"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17 5h-2.4v14H17zM4 6.2v11.6c0 .8.9 1.3 1.6.8l7.9-5.6a1.2 1.2 0 0 0 0-2L5.6 5.4C4.9 4.9 4 5.4 4 6.2z"/></svg>'
};

/* ═══════════ HELPERS ═══════════ */
const P = () => S.profile;
const days = () => S.program.days.length;
const sched = () => SCHEDULE[days()];
const lvFor = ids => { const lv = {}; ids.forEach(id => { const e = EX[id]; if (!e) return; e.m.forEach(g => lv[g] = 1); e.s.forEach(g => lv[g] = Math.max(lv[g] || 0, 0.45)); }); return lv; };
const groupsOf = ids => { const lv = lvFor(ids); return GROUPS.filter(g => lv[g.id] === 1).map(g => g.n); };

function toast(html, kind = '') {
  const t = $('#toast'); t.innerHTML = `<div class="${kind}">${html}</div>`; t.hidden = false;
  clearTimeout(U.toastT); U.toastT = setTimeout(() => { t.hidden = true; }, 3200);
}
function sheet(html, { label = 'Detalle' } = {}) {
  const d = $('#sheet'); d.innerHTML = `<div class="sheet-in"><button class="icon-btn sheet-x" data-a="closeSheet" aria-label="Cerrar">${I.x}</button>${html}</div>`;
  d.setAttribute('aria-label', label); if (!d.open) d.showModal();
}
const closeSheet = () => { const d = $('#sheet'); if (d.open) d.close(); };
/** YouTube search for a demo. A search always works; a fixed video could disappear. */
const ytUrl = q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const exQuery = ex => `${ex.n} ${ex.eq.includes('db') ? 'con mancuernas ' : ''}técnica correcta`;
const ytLink = (q, name, cls = '') => `<a class="yt ${cls}" href="${ytUrl(q)}" target="_blank" rel="noopener" aria-label="Ver video de ${esc(name)} en YouTube (se abre en otra pestaña)">${I.yt}<span>Ver video</span></a>`;

/* ═══════════ ONBOARDING ═══════════ */
const OB_STEPS = ['intro', 'goal', 'level', 'equip', 'time', 'limits', 'safety'];
function defaultsDraft() {
  return S.profile ? structuredClone(S.profile) : { goal: 'musculo', level: 2, equip: ['db', 'mat'], maxKg: 20, step: 2, days: 4, minutes: 45, limits: [], age: 43, ok: false };
}
function rOnboard() {
  const d = U.draft, step = OB_STEPS[U.ob], n = OB_STEPS.length;
  const card = (a, i, on, t, s) => `<button class="choice ${on ? 'on' : ''}" data-a="${a}" data-i="${i}" aria-pressed="${on}"><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}<span class="tick">${I.check}</span></button>`;
  let body = '';
  if (step === 'intro') body = `
    <div class="ob-hero">${heroFigure({ chest: 1, shoulders: 1, quads: 1, core: 0.5, biceps: 0.5 })}</div>
    <p class="kicker">PLAN EN CASA PRO</p><h1 class="ob-title">Tu plan de fuerza en casa, a tu medida.</h1>
    <p class="lead">En 1 minuto armamos un programa de 4 semanas para tu objetivo, tu equipo y tu tiempo. Con coach por voz, cargas sugeridas y progreso que se ve.</p>`;
  if (step === 'goal') body = `<p class="kicker">1 · OBJETIVO</p><h1 class="ob-title">¿Qué quieres lograr?</h1><div class="choices">${GOALS.map(g => card('obGoal', g.id, d.goal === g.id, g.n, g.d)).join('')}</div>`;
  if (step === 'level') body = `<p class="kicker">2 · NIVEL</p><h1 class="ob-title">¿Cuánta experiencia tienes con pesas?</h1><div class="choices">${LEVELS_TXT.map(l => card('obLevel', l.id, d.level === l.id, l.n, l.d)).join('')}</div>`;
  if (step === 'equip') body = `<p class="kicker">3 · EQUIPO</p><h1 class="ob-title">¿Qué tienes en casa?</h1>
    <div class="choices grid2">${EQUIPMENT.map(e => card('obEquip', e.id, d.equip.includes(e.id), e.n, e.d)).join('')}</div>
    ${d.equip.includes('db') ? `<p class="field-l">Peso máximo por mancuerna</p><div class="pills">${[10, 15, 20, 25, 30, 40].map(k => `<button class="pill ${d.maxKg === k ? 'on' : ''}" data-a="obMax" data-i="${k}" aria-pressed="${d.maxKg === k}">${k === 40 ? '40+' : k} kg</button>`).join('')}</div>
    <p class="field-l">Saltos de peso de tus mancuernas</p><div class="pills">${[1, 2, 2.5, 5].map(k => `<button class="pill ${d.step === k ? 'on' : ''}" data-a="obStep" data-i="${k}" aria-pressed="${d.step === k}">${String(k).replace('.', ',')} kg</button>`).join('')}</div>` : ''}`;
  if (step === 'time') body = `<p class="kicker">4 · TIEMPO</p><h1 class="ob-title">¿Cuántos días y cuánto tiempo?</h1>
    <p class="field-l">Días por semana</p><div class="pills big">${[3, 4, 5].map(k => `<button class="pill ${d.days === k ? 'on' : ''}" data-a="obDays" data-i="${k}" aria-pressed="${d.days === k}">${k} días</button>`).join('')}</div>
    <p class="hint-s">${esc(TEMPLATES[d.days].map(t => t.t).join(' · '))}</p>
    <p class="field-l">Minutos por sesión</p><div class="pills big">${[30, 45, 60].map(k => `<button class="pill ${d.minutes === k ? 'on' : ''}" data-a="obMin" data-i="${k}" aria-pressed="${d.minutes === k}">${k} min</button>`).join('')}</div>`;
  if (step === 'limits') body = `<p class="kicker">5 · ARTICULACIONES</p><h1 class="ob-title">¿Alguna zona que cuidar?</h1>
    <p class="lead">Quitamos del plan los ejercicios que más la cargan y elegimos alternativas.</p>
    <div class="choices">${LIMITS.map(l => card('obLimit', l.id, d.limits.includes(l.id), l.n, '')).join('')}${card('obLimit', 'none', !d.limits.length, 'Ninguna', 'Sin molestias conocidas')}</div>`;
  if (step === 'safety') body = `<p class="kicker">6 · SEGURIDAD</p><h1 class="ob-title">Antes de empezar</h1>
    <ul class="checklist"><li>No tienes dolor en el pecho al hacer esfuerzo, mareos ni presión arterial sin controlar.</li><li>No tienes una lesión o cirugía reciente que un médico te haya pedido cuidar.</li><li>Si algo duele de forma aguda (más de 4 sobre 10), paras y lo cambias.</li></ul>
    <button class="choice ${d.ok ? 'on' : ''}" data-a="obOk" aria-pressed="${d.ok}"><b>Lo confirmo</b><small>Si alguna no se cumple, consulta primero con un médico.</small><span class="tick">${I.check}</span></button>`;
  const last = U.ob === n - 1;
  return `<main class="ob" id="main">
    <div class="ob-bar" role="progressbar" aria-label="Paso ${U.ob + 1} de ${n}" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${U.ob + 1}"><i style="--p:${(U.ob + 1) / n}"></i></div>
    <section class="ob-body">${body}</section>
    <div class="ob-nav">${U.ob ? '<button class="btn ghost" data-a="obBack">Atrás</button>' : (S.profile ? '<button class="btn ghost" data-a="obCancel">Cancelar</button>' : '<span></span>')}
      <button class="btn primary lg" data-a="${last ? 'obFinish' : 'obNext'}" ${last && !d.ok ? 'disabled' : ''}>${U.ob === 0 ? 'Empezar' : last ? 'Crear mi plan' : 'Siguiente'}</button></div>
  </main>`;
}

function finishOnboarding() {
  const d = U.draft;
  const changed = !S.profile || ['goal', 'level', 'days', 'minutes'].some(k => S.profile[k] !== d[k]) || d.equip.join() !== S.profile.equip.join() || d.limits.join() !== S.profile.limits.join();
  S.profile = d;
  if (changed || !S.program) { S.program = buildProgram(d); S.week = S.week || 1; }
  save();
  U.view = 'building'; render();
  sfx('levelUp'); buzz([20, 40, 20]);
  say('Plan creado. Vamos a trabajar.');
  setTimeout(() => { U.view = 'home'; U.tab = 'hoy'; U.day = nextDay(); transition(render); }, reduced() ? 300 : 1900);
}

function rBuilding() {
  return `<main class="building" id="main"><div class="build-fig">${heroFigure({ chest: 1, shoulders: 1, quads: 1, glutes: 1, core: 1, lats: 1 })}</div>
    <p class="kicker">ANALIZANDO PERFIL</p><h1 class="ob-title">Armando tu programa</h1>
    <ul class="build-steps"><li>Objetivo: ${esc(GOALS.find(g => g.id === P().goal).n)}</li><li>${P().days} días · ${P().minutes} min</li><li>${S.program.days.reduce((t, d) => t + d.slots.length, 0)} ejercicios elegidos para tu equipo</li></ul></main>`;
}

/* ═══════════ SHELL ═══════════ */
function tabbar() {
  const t = (id, label, ic) => `<button data-a="tab" data-i="${id}" ${U.tab === id ? 'aria-current="page"' : ''}>${ic}<span>${label}</span></button>`;
  return `<nav class="tabbar" aria-label="Secciones">${t('hoy', 'Hoy', I.home)}${t('plan', 'Plan', I.plan)}${t('prog', 'Progreso', I.chart)}${t('perfil', 'Perfil', I.user)}</nav>`;
}
function topbar() {
  const L = levelInfo();
  return `<header class="top">
    <div class="brand"><span class="logo" aria-hidden="true">${I.bolt}</span><div><p class="kicker">PLAN EN CASA PRO</p><p class="sub">Bloque ${S.block} · Semana ${S.week} · ${WEEKS[S.week - 1].n}</p></div></div>
    <button class="lvl" data-a="tab" data-i="prog" aria-label="Nivel ${L.lvl}, ${L.title}. ${L.into} de ${L.need} XP">${ring(L.into / L.need, `${L.lvl}`, { size: 44, stroke: 4, cls: 'violet' })}<span><b>${esc(L.title)}</b><small class="num">${L.into}/${L.need} XP</small></span></button>
  </header>`;
}

/* ═══════════ HOY ═══════════ */
function rHoy() {
  if (U.day == null) U.day = nextDay();
  const di = U.day, ses = sessionFor(S.program, di, S.week, P()), done = dayDone(S.block, S.week, di);
  const ids = ses.items.map(i => i.id), lv = lvFor(ids.filter((id, i) => !ses.items[i].finisher));
  const wd = doneIn(S.block, S.week).length, st = streakWeeks(), L = levelInfo(), today = (new Date().getDay() + 6) % 7, a = S.active;
  const daysRow = WEEKDAYS.map((w, i) => {
    const k = sched().indexOf(i), ok = k >= 0 && dayDone(S.block, S.week, k), td = i === today ? ' today' : '';
    return k >= 0 ? `<button class="${ok ? 'ok' : ''}${td}" data-a="day" data-i="${k}" aria-pressed="${k === di}" aria-label="${w}: ${esc(S.program.days[k].t)}${ok ? ', hecho' : ''}"><span class="c">${w.slice(0, 1)}</span><span class="lb">${esc(S.program.days[k].t.replace('Cuerpo completo', 'Full'))}</span></button>`
      : `<div class="off${td}"><span class="c">${w.slice(0, 1)}</span><span class="lb">Libre</span></div>`;
  }).join('');
  const go = a
    ? `<button class="go" data-a="resume"><span class="play">${I.play}</span><span><b>Continuar</b><small>Ejercicio ${a.xi + 1} de ${a.items.length}</small></span></button>`
    : `<button class="go" data-a="start"><span class="play">${I.play}</span><span><b>${done ? 'Repetir' : 'Empezar'}</b><small>~${estMinutes(ses.items)} min · ${ses.items.length} ejercicios</small></span></button>`;
  return `<div class="today">
  ${topbar()}
  <div class="days" role="group" aria-label="Días de la semana ${S.week}">${daysRow}</div>
  <section class="hero" aria-label="Sesión: ${esc(ses.t)}">
    <div class="hero-txt">
      <span class="kick">Día ${di + 1} de ${days()} · ${esc(WEEKS[S.week - 1].n)}${done ? ` · ${I.check}` : ''}</span>
      <h2>${esc(ses.t)}<small>${esc(ses.f)}</small></h2>
      <p class="meta"><span>${esc(groupsOf(ids).slice(0, 3).join(' · '))}</span></p>
      ${go}
    </div>
    <div class="hero-fig-wrap" id="tilt">${heroFigure(lv)}</div>
  </section>
  <div class="pulse" role="group" aria-label="Tu progreso">
    <button data-a="tab" data-i="prog">${ring(wd / days(), '', { size: 36, stroke: 5 })}<span><b class="num">${wd}/${days()}</b><small>semana</small></span></button>
    <button data-a="tab" data-i="prog"><span class="flame ${st.cur ? 'on' : ''}">${I.flame}</span><span><b class="num">${st.cur}</b><small>racha</small></span></button>
    <button data-a="tab" data-i="prog">${ring(L.into / L.need, '', { size: 36, stroke: 5, cls: 'violet' })}<span><b class="num">Nv ${L.lvl}</b><small>${L.need - L.into} XP</small></span></button>
  </div>
  <section class="exrow" aria-label="Ejercicios de hoy">
    <div class="exrow-h"><h2>Ejercicios</h2><button class="link sm" data-a="tab" data-i="plan">Ver plan</button></div>
    <ul class="cards">${ses.items.map((it, i) => { const ex = EX[it.id], sg = suggest(it.id, it, S.log, P(), S.week);
      return `<li><button class="xcard ${it.finisher ? 'fin' : ''}" data-a="exInfo" data-i="${it.id}" aria-label="${esc(ex.n)}: ${it.sets} series de ${esc(it.label)}">${exImg(it.id)}<span class="xc-n">${i + 1}</span><span class="xc-t"><b>${esc(ex.n)}</b><small class="num">${it.sets}×${esc(it.label)}${usesLoad(ex) && sg.kg ? ` · ${nf(sg.kg)} kg` : ''}</small></span></button></li>`; }).join('')}</ul>
  </section>
  </div>`;
}

/** Exercise photo (3D mannequin with lit muscles). Decorative: the name is always next to it. */
const exImg = (id, cls = '', eager = false) => `<img class="exi ${cls}" src="img/ex/${id}.jpg" width="500" height="500" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

/* ═══════════ PLAN ═══════════ */
function rPlan() {
  const p = P();
  return `${topbar()}
  <section class="card">
    <div class="card-h"><h2>Tu programa</h2><button class="btn sm" data-a="editProfile">Ajustar perfil</button></div>
    <p class="muted">${esc(GOALS.find(g => g.id === p.goal).n)} · ${esc(LEVELS_TXT[p.level - 1].n)} · ${p.days} días · ${p.minutes} min${p.limits.length ? ` · cuidando ${esc(p.limits.map(l => LIMITS.find(x => x.id === l).n.toLowerCase()).join(', '))}` : ''}</p>
    <ol class="block">${WEEKS.map((w, i) => `<li><button class="${doneIn(S.block, i + 1).length >= days() ? 'done' : ''}" data-a="week" data-i="${i + 1}" aria-pressed="${S.week === i + 1}"><b>S${i + 1} · ${esc(w.n)}</b><span>${esc(w.d)}</span></button></li>`).join('')}</ol>
  </section>
  ${S.program.days.map((d, di) => { const ses = sessionFor(S.program, di, S.week, p);
    return `<details class="card day" ${di === (U.day ?? 0) ? 'open' : ''}><summary><span class="dnum num">${di + 1}</span><span><b>${esc(d.t)}</b><small>${esc(d.f)} · ${WEEKDAYS[sched()[di]]} · ~${estMinutes(ses.items)} min</small></span>${dayDone(S.block, S.week, di) ? `<span class="done-dot" aria-label="Hecho">${I.check}</span>` : ''}</summary>
      <ul class="plist">${ses.items.map((it, si) => `<li>${exImg(it.id, 'th')}<span class="pl-t"><b>${esc(EX[it.id].n)}</b><small>${it.sets} × ${esc(it.label)} · descanso ${it.rest} s</small></span>${it.finisher ? '<em class="tag">finisher</em>' : `<button class="icon-btn" data-a="swap" data-i="${di}:${si}" aria-label="Cambiar ${esc(EX[it.id].n)}">${I.swap}</button>`}</li>`).join('')}</ul></details>`; }).join('')}
  <button class="btn block-btn" data-a="regen">Regenerar el plan con otras variantes</button>`;
}

/* ═══════════ PROGRESO ═══════════ */
function rProg() {
  const L = levelInfo(), st = streakWeeks(), recs = records(), wv = weeklyVolume(8), ms = weekMuscleSets();
  const hm = heatmap(S.sessions.map(s => new Date(s.date).toDateString()));
  const maxSets = Math.max(10, ...Object.values(ms)), lv = {}; GROUPS.forEach(g => lv[g.id] = (ms[g.id] || 0) / maxSets);
  const exIds = Object.keys(S.log).filter(id => e1rmSeries(id).length);
  const sel = U.prEx && exIds.includes(U.prEx) ? U.prEx : exIds[0];
  const ser = sel ? e1rmSeries(sel).map(p => ({ v: Math.round(p.v * 10) / 10, l: fDate(p.date) })) : [];
  const bodyPts = S.body.filter(b => b.kg).map(b => ({ v: b.kg, l: fDate(b.date) }));
  return `${topbar()}
  <section class="card level">
    <div class="lv-big">${ring(L.into / L.need, `${L.lvl}`, { size: 112, stroke: 9, cls: 'violet big' })}</div>
    <div><p class="kicker">NIVEL ${L.lvl}</p><h2 class="lv-title">${esc(L.title)}</h2><div class="xpbar" role="progressbar" aria-label="Experiencia" aria-valuemin="0" aria-valuemax="${L.need}" aria-valuenow="${L.into}"><i style="--p:${L.into / L.need}"></i></div><p class="muted num">${L.into} / ${L.need} XP · total ${S.xp} XP</p></div>
  </section>
  <div class="kpis">
    <div class="kpi"><b class="num" data-count="${S.sessions.length}">0</b><small>Sesiones</small></div>
    <div class="kpi"><b class="num" data-count="${Math.round(totalVolume())}" data-unit="kg">0</b><small>Kilos movidos</small></div>
    <div class="kpi"><b class="num" data-count="${totalPRs()}">0</b><small>Récords</small></div>
    <div class="kpi"><b class="num" data-count="${st.best}">0</b><small>Mejor racha (sem.)</small></div>
  </div>
  <section class="card"><div class="card-h"><h2>Volumen semanal</h2><span class="muted">kg × reps</span></div>${barChart(wv, { label: 'Volumen de las últimas 8 semanas', unit: 'kg' })}</section>
  <section class="card"><div class="card-h"><h2>Fuerza estimada</h2><span class="muted">1RM estimado</span></div>
    ${exIds.length ? `<div class="chips-row" role="group" aria-label="Ejercicio">${exIds.slice(0, 12).map(id => `<button class="pill sm ${id === sel ? 'on' : ''}" data-a="prEx" data-i="${id}" aria-pressed="${id === sel}">${esc(EX[id].n)}</button>`).join('')}</div>${lineChart(ser, { label: `Fuerza estimada en ${EX[sel].n}`, unit: usesLoad(EX[sel]) ? 'kg' : 'reps' })}` : '<p class="empty">Completa tu primera sesión para ver cómo sube tu fuerza.</p>'}</section>
  <section class="card"><div class="card-h"><h2>Músculos esta semana</h2><span class="muted">toca un músculo</span></div>${bodyMap(lv, 'Series por músculo esta semana. Toca un músculo para ver el detalle.', { interactive: true })}
    <p class="legend"><i class="sw lo"></i>Pocas series<i class="sw hi"></i>Muchas series</p></section>
  <section class="card"><div class="card-h"><h2>Constancia</h2><span class="muted">${hm.active} ${hm.active === 1 ? 'día' : 'días'} · 12 semanas</span></div>${hm.svg}</section>
  <section class="card"><div class="card-h"><h2>Peso corporal</h2><span class="muted">tendencia</span></div>
    ${lineChart(bodyPts, { label: 'Peso corporal', unit: 'kg', h: 150 })}
    <form class="bodyform" data-form="body"><label>Peso <span class="f"><input name="kg" type="number" inputmode="decimal" step="0.1" min="30" max="250" placeholder="${S.body.length ? nf(S.body[S.body.length - 1].kg) : '80'}"><em>kg</em></span></label><label>Cintura <span class="f"><input name="cm" type="number" inputmode="decimal" step="0.5" min="40" max="200" placeholder="${S.body.filter(b => b.cm).length ? nf(S.body.filter(b => b.cm).pop().cm) : '90'}"><em>cm</em></span></label><button class="btn primary" type="submit">Guardar</button></form></section>
  <section class="card"><div class="card-h"><h2>Insignias</h2><span class="muted num">${Object.keys(S.badges).length}/${BADGES.length}</span></div>
    <div class="badges">${BADGES.map(b => { const got = S.badges[b.id]; return `<div class="badge ${got ? 'got' : ''}"><span class="mk" aria-hidden="true">${esc(b.ic)}</span><b>${esc(b.n)}</b><small>${got ? 'Conseguida ' + fDate(got) : esc(b.d)}</small></div>`; }).join('')}</div></section>
  <section class="card"><div class="card-h"><h2>Récords</h2></div>${recs.length ? `<ul class="rows">${recs.slice(0, 10).map(r => `<li><span>${esc(r.n)}</span><span class="num w">${r.kg ? nf(r.kg) + ' kg × ' : ''}${r.reps}</span><span class="dt">${fDate(r.date)}</span></li>`).join('')}</ul>` : '<p class="empty">Tus mejores marcas aparecerán aquí.</p>'}</section>`;
}

/* ═══════════ PERFIL ═══════════ */
function rPerfil() {
  const p = P(), s = S.settings, tg = (k, n, d) => `<button class="toggle" data-a="setting" data-i="${k}" aria-pressed="${s[k]}"><span><b>${n}</b><small>${d}</small></span><i aria-hidden="true"></i></button>`;
  return `${topbar()}
  <section class="card"><div class="card-h"><h2>Perfil</h2><button class="btn sm" data-a="editProfile">Editar</button></div>
    <dl class="dl"><dt>Objetivo</dt><dd>${esc(GOALS.find(g => g.id === p.goal).n)}</dd><dt>Nivel</dt><dd>${esc(LEVELS_TXT[p.level - 1].n)}</dd><dt>Equipo</dt><dd>${esc(p.equip.map(e => EQUIPMENT.find(x => x.id === e).n).join(', '))}${p.equip.includes('db') ? ` (hasta ${p.maxKg} kg)` : ''}</dd><dt>Agenda</dt><dd>${p.days} días · ${p.minutes} min</dd><dt>Cuidados</dt><dd>${p.limits.length ? esc(p.limits.map(l => LIMITS.find(x => x.id === l).n).join(', ')) : 'Ninguno'}</dd></dl></section>
  <section class="card"><div class="card-h"><h2>Sonido y coach</h2></div>
    ${tg('sound', 'Sonidos', 'Series, cuenta atrás, récords')}${tg('voice', 'Coach por voz', 'Te guía en cada serie y descanso')}${tg('haptics', 'Vibración', 'En el teléfono')}
    <label class="slider">Volumen<input type="range" min="0" max="1" step="0.05" value="${s.volume}" data-a="volume" aria-label="Volumen"></label>
    <div class="test-row"><button class="btn sm" data-a="test" data-i="set">Serie</button><button class="btn sm" data-a="test" data-i="restEnd">Descanso</button><button class="btn sm" data-a="test" data-i="pr">Récord</button><button class="btn sm" data-a="test" data-i="levelUp">Nivel</button><button class="btn sm" data-a="testVoice">Voz</button></div></section>
  <section class="card"><div class="card-h"><h2>Datos</h2></div><p class="muted">Todo se guarda solo en este teléfono. Exporta un respaldo para no perderlo.</p>
    <div class="test-row"><button class="btn sm" data-a="export">Exportar respaldo</button><button class="btn sm" data-a="import">Importar</button><button class="btn sm danger" data-a="reset">Borrar todo</button></div></section>
  <p class="foot">Guía general de entrenamiento: no sustituye una valoración médica. Si algo duele de forma aguda, para.</p>`;
}

/* ═══════════ WORKOUT ═══════════ */
function startSession(di) {
  const ses = sessionFor(S.program, di, S.week, P());
  S.active = { day: di, week: S.week, block: S.block, xi: 0, t0: Date.now(), phase: 'wu', wu: [], xp: 0, prs: [],
    items: ses.items.map(it => { const sg = suggest(it.id, it, S.log, P(), S.week); return { ...it, why: sg.why, sets: Array.from({ length: it.sets }, () => ({ kg: sg.kg ?? '', reps: it.timed ? it.secs : (sg.reps || it.hi), rir: null, done: false })) }; }) };
  save(); unlock(); sfx('go'); buzz(30);
  say(`Empezamos ${ses.t}. Primero, calentamiento.`);
  U.view = 'wu'; transition(render);
}

function rWarmup() {
  const a = S.active, first = EX[a.items[0].id], lower = ['squat', 'lunge', 'hinge', 'glute'].includes(first.p);
  const list = [...WARMUP.general, ...(lower ? WARMUP.lower : WARMUP.upper), { n: `Serie de aproximación: ${first.n}`, d: '1 × 8 al 50 %', h: WARMUP.approach, yt: exQuery(first) }];
  const ck = a.wu.filter(Boolean).length;
  return `<main class="wkt" id="main"><header class="wbar"><button class="icon-btn" data-a="leave" aria-label="Salir">${I.x}</button><h1>Calentamiento</h1><span class="num muted">${ck}/${list.length}</span></header>
    <figure class="ex-photo short">${exImg('calentamiento', '', true).replace('alt=""', 'alt="Calentamiento dinámico"')}</figure>
    <p class="lead">5 minutos que tus articulaciones agradecen a los 43. Lee cómo se hace cada movimiento y márcalo al terminar.</p>
    <ol class="wu-list">${list.map((w, i) => `<li class="wu-item"><button class="wu ${a.wu[i] ? 'on' : ''}" data-a="wu" data-i="${i}" aria-pressed="${!!a.wu[i]}"><span class="ck">${I.check}</span><span class="n"><b>${esc(w.n)}</b><small>${esc(w.h)}</small></span><span class="q num">${esc(w.d)}</span></button>${ytLink(w.yt, w.n, 'mini')}</li>`).join('')}</ol>
    <button class="btn primary lg wide" data-a="toWork">${ck === list.length ? 'Al entrenamiento' : 'Saltar y empezar'}</button></main>`;
}

function rWorkout() {
  const a = S.active, it = a.items[a.xi], ex = EX[it.id], cur = it.sets.findIndex(s => !s.done);
  const best = bestOf(it.id), lv = lvFor([it.id]);
  const rows = it.sets.map((s, i) => {
    const isCur = i === cur, load = usesLoad(ex);
    return `<div class="set ${s.done ? 'ok' : ''} ${isCur ? 'cur' : ''}" data-set="${i}">
      <span class="si num">${i + 1}</span>
      ${load ? `<div class="step" role="group" aria-label="Peso serie ${i + 1}"><button data-a="kg-" data-i="${i}" aria-label="Menos peso">${I.minus}</button><output class="num">${s.kg === '' ? '—' : nf(s.kg)}<small>kg</small></output><button data-a="kg+" data-i="${i}" aria-label="Más peso">${I.plus}</button></div>` : '<div class="step ghost"><output class="num">Peso corporal</output></div>'}
      ${it.timed ? `<div class="step ghost"><output class="num">${it.secs}<small>s</small></output></div>` : `<div class="step" role="group" aria-label="Repeticiones serie ${i + 1}"><button data-a="r-" data-i="${i}" aria-label="Menos repeticiones">${I.minus}</button><output class="num">${s.reps}<small>reps</small></output><button data-a="r+" data-i="${i}" aria-label="Más repeticiones">${I.plus}</button></div>`}
      <button class="done-btn" data-a="${it.timed && !s.done ? 'timed' : 'set'}" data-i="${i}" aria-pressed="${s.done}" aria-label="${s.done ? 'Desmarcar serie' : it.timed ? `Iniciar ${it.secs} segundos` : 'Serie hecha'} ${i + 1}">${s.done ? I.check : it.timed ? I.play : I.check}</button>
      ${isCur && !it.timed ? `<div class="rir" role="group" aria-label="¿Cuántas más podías hacer?"><span>¿Te quedaban?</span>${[0, 1, 2, 3, 4].map(r => `<button class="${s.rir === r ? 'on' : ''}" data-a="rir" data-i="${i}:${r}" aria-pressed="${s.rir === r}">${r === 4 ? '4+' : r}</button>`).join('')}</div>` : ''}
    </div>`;
  }).join('');
  const allDone = a.items.every(x => x.sets.every(s => s.done)), last = a.xi === a.items.length - 1;
  return `<main class="wkt" id="main">
    <header class="wbar"><button class="icon-btn" data-a="leave" aria-label="Salir">${I.x}</button><h1>${esc(S.program.days[a.day].t)}</h1><span class="clock num" id="clock">${mmss((Date.now() - a.t0) / 1000)}</span></header>
    <div class="exprog" role="progressbar" aria-label="Ejercicio ${a.xi + 1} de ${a.items.length}" aria-valuemin="1" aria-valuemax="${a.items.length}" aria-valuenow="${a.xi + 1}">${a.items.map((x, i) => `<i class="${x.sets.every(s => s.done) ? 'd' : ''} ${i === a.xi ? 'c' : ''}"></i>`).join('')}</div>
    <section class="ex" id="ex">
      <figure class="ex-photo">${exImg(it.id, '', true).replace('alt=""', `alt="${esc(ex.n)}: demostración con los músculos trabajados iluminados"`)}<figcaption><span class="chip-m">${esc(ex.m.map(g => GNAME[g]).join(' · '))}</span></figcaption></figure>
      <div class="ex-head"><p class="kicker">EJERCICIO ${a.xi + 1} DE ${a.items.length}${it.finisher ? ' · FINISHER' : ''}</p><h2>${esc(ex.n)}</h2>
        <p class="rx num">${it.sets.length} × ${esc(it.label)} · RIR ${it.rir} · ${it.rest} s${it.tempo ? ' · ' + esc(it.tempo) : ''}</p></div>
      ${it.why ? `<p class="why">${I.bolt}<span>${esc(it.why)}${best ? ` Récord: <b class="num">${nf(best)}</b> (1RM est.)` : ''}</span></p>` : ''}
      <details class="tech"><summary>${I.info} Técnica</summary><p><b>Clave:</b> ${esc(ex.cue)}</p><p><b>Error común:</b> ${esc(ex.err)}</p><p><b>Dónde sentirlo:</b> ${esc(ex.m.map(g => GNAME[g]).join(', '))}</p></details>
      ${ytLink(exQuery(ex), ex.n, 'wide')}
      <div class="sets">${rows}</div>
      <div class="exnav"><button class="btn" data-a="prev" ${a.xi === 0 ? 'disabled' : ''}>Anterior</button>
        ${last ? `<button class="btn primary" data-a="finish">${allDone ? 'Terminar sesión' : 'Terminar'}</button>` : `<button class="btn ${it.sets.every(s => s.done) ? 'primary' : ''}" data-a="next">Siguiente</button>`}</div>
      ${it.finisher ? '' : `<button class="link" data-a="swapLive">${I.swap} Cambiar este ejercicio</button>`}
    </section>
    <div class="rest" id="rest" ${U.rest ? '' : 'hidden'} aria-live="polite"></div>
  </main>`;
}

function stepVal(i, field, dir) {
  const a = S.active, s = a.items[a.xi].sets[i];
  if (field === 'kg') { const step = P().step || 2; s.kg = Math.max(0, Math.min(P().maxKg || 999, (+s.kg || 0) + dir * step)); }
  else s.reps = Math.max(1, (+s.reps || 0) + dir);
  sfx('tap'); buzz(8);
  // carry the weight forward to later undone sets
  if (field === 'kg') a.items[a.xi].sets.forEach((x, j) => { if (j > i && !x.done) x.kg = s.kg; });
  save(); renderKeep();
}

function completeSet(i, target) {
  const a = S.active, it = a.items[a.xi], s = it.sets[i], ex = EX[it.id];
  s.done = !s.done;
  if (!s.done) { save(); renderKeep(); return; }
  let gain = 10 + (s.rir != null && s.rir <= 1 ? 5 : 0);
  // record check: estimated 1RM beats every earlier session
  const val = e1rm(+s.kg || 0, +s.reps || 0), prev = bestOf(it.id, new Date(a.t0).toISOString());
  const isPR = !it.timed && prev > 0 && val > prev && !a.prs.includes(it.id);
  if (isPR) { a.prs.push(it.id); gain += 30; }
  a.xp += gain; save();
  sfx(isPR ? 'pr' : 'set'); buzz(isPR ? [30, 60, 30, 60, 80] : 35);
  floatText(`+${gain} XP`, target);
  if (isPR) { confetti({ n: 120 }); toast(`<b>¡Nuevo récord!</b> ${esc(ex.n)} · ${nf(s.kg)} kg × ${s.reps}`, 'gold'); say(`¡Nuevo récord en ${ex.n}!`); }
  const remaining = it.sets.filter(x => !x.done).length;
  renderKeep();
  if (remaining) startRest(it.rest, { title: ex.n, sub: `Serie ${it.sets.length - remaining + 1} de ${it.sets.length}`, id: it.id }, isPR);
  else if (a.xi < a.items.length - 1) { const nx = a.items[a.xi + 1]; startRest(it.rest, { title: EX[nx.id].n, sub: `${nx.sets.length} series · ${nx.label}`, id: nx.id }, isPR, true); }
  else { if (!isPR) say('Última serie completada. Termina la sesión cuando quieras.'); }
}

/* ═══════════ TIMER RING (rest and stretches) ═══════════ */
// Built once, then updated every animation frame: the arc and the glowing tip move continuously.
const RC = 2 * Math.PI * 60;
const timerRing = (label, kind) => `<div class="tring ${kind}"><svg viewBox="0 0 140 140" aria-hidden="true"><defs><linearGradient id="tg-${kind}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e1ff91"/><stop offset="1" stop-color="#9fd61f"/></linearGradient></defs>
  <circle class="tr-track" cx="70" cy="70" r="60"/><circle class="tr-prog" cx="70" cy="70" r="60" stroke="url(#tg-${kind})" stroke-dasharray="${RC.toFixed(2)}" transform="rotate(-90 70 70)"/>
  <g class="tr-dot-g"><circle class="tr-halo" cx="70" cy="10" r="11"/><circle class="tr-dot" cx="70" cy="10" r="6"/></g></svg>
  <div class="tr-c"><b class="tr-t num">0:00</b><small class="tr-s">${label}</small></div></div>`;
function setRing(root, p, left) {
  if (!root) return;
  p = Math.max(0, Math.min(1, p));
  root.querySelector('.tr-prog').style.strokeDashoffset = (RC * (1 - p)).toFixed(2);
  root.querySelector('.tr-dot-g').setAttribute('transform', `rotate(${(360 * p).toFixed(2)} 70 70)`);
  const sec = Math.max(0, Math.ceil(left)), t = root.querySelector('.tr-t'), txt = mmss(sec);
  if (t.textContent !== txt) {
    t.textContent = txt;
    root.classList.toggle('warn', sec <= 10 && sec > 3);
    root.classList.toggle('final', sec <= 3 && sec > 0);
    if (sec <= 3 && sec > 0) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); }
  }
}

/* ═══════════ REST ═══════════ */
function startRest(secs, info, quiet, advance) {
  stopRest();
  U.rest = { start: Date.now(), end: Date.now() + secs * 1000, total: secs, info, spoke10: false, ticks: new Set(), advance };
  if (!quiet) say(`Descanso. ${secs >= 60 ? Math.round(secs / 60 * 10) / 10 + ' minutos' : secs + ' segundos'}.`);
  const loop = () => { if (!U.rest) return; drawRest(); U.raf = requestAnimationFrame(loop); };
  U.raf = requestAnimationFrame(loop);
  // A slow interval keeps the voice and the end of the rest on time when the screen is hidden.
  U.timer = setInterval(drawRest, 1000);
}
function stopRest() { cancelAnimationFrame(U.raf); clearInterval(U.timer); U.timer = null; U.rest = null; const r = $('#rest'); if (r) { r.hidden = true; r.innerHTML = ''; } }
function mountRest(r) {
  const R = U.rest, inf = R.info;
  r.innerHTML = `<div class="rest-in">${timerRing('descanso', 'rest-ring')}
    <div class="rest-info"><p class="kicker">${R.advance ? 'SIGUIENTE EJERCICIO' : 'A CONTINUACIÓN'}</p>
      <div class="rest-next">${inf.id ? exImg(inf.id, 'th') : ''}<span><b>${esc(inf.title)}</b><small>${esc(inf.sub)}</small></span></div>
      <p class="breath" aria-hidden="true"><i></i><span>Inhala</span></p></div>
    <div class="rest-b"><button class="btn sm" data-a="rest-15" aria-label="Quitar 15 segundos">−15</button><button class="btn sm" data-a="rest+15" aria-label="Añadir 15 segundos">+15</button><button class="btn primary sm" data-a="restSkip">Saltar</button></div>
    <span class="vh" aria-live="polite" id="restLive">Descanso de ${R.total} segundos. ${esc(inf.sub)}.</span></div>`;
  r.hidden = false;
}
function drawRest() {
  const r = $('#rest'), R = U.rest; if (!R || !r) return;
  if (!r.firstElementChild) mountRest(r);
  const left = (R.end - Date.now()) / 1000;
  if (left <= 10.2 && left > 9.5 && !R.spoke10) { R.spoke10 = true; say('Diez segundos.'); const l = $('#restLive'); if (l) l.textContent = 'Quedan 10 segundos.'; }
  const sec = Math.ceil(left);
  if (sec <= 3 && sec >= 1 && !R.ticks.has(sec)) { R.ticks.add(sec); sfx('tick'); buzz(15); }
  if (left <= 0) {
    const adv = R.advance, inf = R.info; stopRest(); sfx('restEnd'); buzz([60, 40, 60]);
    say(adv ? `Siguiente ejercicio: ${inf.title}. Vamos.` : `${inf.sub}. ¡Vamos!`);
    if (adv) { S.active.xi = Math.min(S.active.xi + 1, S.active.items.length - 1); save(); transition(render); }
    return;
  }
  setRing(r.querySelector('.tring'), left / R.total, left);
  // Breathing guide: 4 s in, 4 s out.
  const b = r.querySelector('.breath span'), phase = Math.floor((Date.now() - R.start) / 4000) % 2 ? 'Exhala' : 'Inhala';
  if (b && b.textContent !== phase) { b.textContent = phase; r.querySelector('.breath').dataset.p = phase; }
}

function runTimed(i, target) {
  const a = S.active, it = a.items[a.xi];
  let left = it.secs; sfx('go'); say(`${it.secs} segundos. ¡Ya!`);
  const btn = target.closest('.set'); btn.classList.add('running');
  const out = btn.querySelector('.step.ghost:last-of-type output') || btn.querySelector('output');
  clearInterval(U.clock2);
  U.clock2 = setInterval(() => {
    left--; if (out) out.innerHTML = `${left}<small>s</small>`;
    if (left <= 3 && left > 0) sfx('tick');
    if (left <= 0) { clearInterval(U.clock2); btn.classList.remove('running'); completeSet(i, target); }
  }, 1000);
}

function finishSession() {
  const a = S.active; stopRest(); clearInterval(U.clock2);
  const doneSets = a.items.reduce((t, x) => t + x.sets.filter(s => s.done).length, 0);
  if (!doneSets) { toast('Marca al menos una serie antes de terminar.'); sfx('error'); return; }
  const date = new Date().toISOString(), before = levelInfo().lvl;
  let vol = 0;
  const ex = a.items.map(x => {
    const sets = x.sets.map(s => ({ kg: +s.kg || 0, reps: +s.reps || 0, rir: s.rir, done: s.done }));
    sets.filter(s => s.done).forEach(s => vol += s.kg * s.reps);
    if (sets.some(s => s.done)) (S.log[x.id] = S.log[x.id] || []).push({ date, sets });
    return { id: x.id, n: sets.filter(s => s.done).length };
  });
  let xp = a.xp + 50;
  const weekBefore = doneIn(a.block, a.week).length;
  S.sessions.push({ id: Date.now(), date, block: a.block, week: a.week, day: a.day, secs: Math.round((Date.now() - a.t0) / 1000), sets: doneSets, vol: Math.round(vol), prs: a.prs, xp, ex });
  let unlocked = '';
  if (weekBefore + 1 >= days() && a.week === S.week && a.block === S.block) {
    xp += 40;
    if (S.week < 4) { S.week++; unlocked = `Semana ${S.week} desbloqueada: ${WEEKS[S.week - 1].n}`; }
    else { S.block++; S.week = 1; unlocked = `¡Bloque completo! Empieza el bloque ${S.block}`; }
  }
  S.sessions[S.sessions.length - 1].xp = xp;
  S.xp += xp;
  const newBadges = checkBadges();
  const after = levelInfo().lvl;
  U.summary = { secs: Math.round((Date.now() - a.t0) / 1000), sets: doneSets, vol: Math.round(vol), xp, prs: a.prs, newBadges, unlocked, levelUp: after > before ? after : 0, day: a.day };
  const worked = lvFor(a.items.filter(x => x.sets.some(s => s.done)).map(x => x.id));
  S.active = null; U.day = null; save();
  hush(); sfx('set'); buzz([40, 60]);
  startStretches(worked);
}

function showDone() {
  const s = U.summary; hush(); sfx('done'); buzz([40, 60, 120]);
  say(`Sesión completa. ${s.sets} series, ${s.vol} kilos. Ganaste ${s.xp} puntos.`);
  U.view = 'done'; transition(() => { render(); scrollTo(0, 0); });
  setTimeout(() => confetti({ n: 180 }), 250);
  if (s.levelUp) setTimeout(() => levelUpModal(s.levelUp), 1600);
}

/* ═══════════ STRETCHES (after the last exercise) ═══════════ */
function startStretches(groups) {
  U.st = { list: stretchesFor(groups), i: 0, side: 0, left: 0, total: 0, running: false, last: 0, ticks: new Set() };
  U.view = 'str'; transition(render);
  say('Sesión registrada. Ahora unos minutos de estiramientos para recuperar.');
  U.stIntro = setTimeout(() => goStretch(0), reduced() ? 200 : 2600);
}
function goStretch(i) {
  const T = U.st; if (!T) return;
  clearTimeout(U.stIntro);
  if (i >= T.list.length) { finishStretches(); return; }
  T.i = Math.max(0, i); T.side = 0;
  const s = T.list[T.i];
  T.total = T.left = s.secs; T.running = true; T.started = true; T.last = performance.now(); T.ticks = new Set();
  sfx('go'); buzz(20);
  say(`${s.n}. ${s.sides ? `${s.secs} segundos por lado.` : `${s.secs} segundos.`} ${s.h}`);
  render(); scrollTo(0, 0);
  cancelAnimationFrame(U.stRaf);
  const loop = now => { stretchTick(now); U.stRaf = requestAnimationFrame(loop); };
  U.stRaf = requestAnimationFrame(loop);
}
function stretchTick(now) {
  const T = U.st; if (!T || U.view !== 'str') { cancelAnimationFrame(U.stRaf); return; }
  const dt = (now - T.last) / 1000; T.last = now;
  if (T.running) {
    T.left -= dt;
    const s = T.list[T.i], sec = Math.ceil(T.left);
    if (sec <= 3 && sec >= 1 && !T.ticks.has(sec)) { T.ticks.add(sec); sfx('tick'); }
    if (T.left <= 0) {
      if (s.sides && T.side === 0) {
        T.side = 1; T.left = T.total; T.ticks = new Set(); sfx('toggle'); buzz([30, 30, 30]); say('Cambia de lado.');
        const sd = $('#stSide'); if (sd) sd.textContent = 'Lado izquierdo';
      } else {
        T.running = false; T.left = 0; sfx('restEnd'); buzz(40);
        setTimeout(() => goStretch(T.i + 1), 1200);
      }
    }
  }
  // Paint every frame, paused or not: a re-render (pause, resume) starts the ring blank.
  setRing($('#stRing .tring'), T.left / T.total, T.left);
}
function finishStretches() {
  cancelAnimationFrame(U.stRaf); U.st = null; showDone();
}
function rStretch() {
  const T = U.st;
  if (!T || !T.started) {
    return `<main class="wkt str" id="main"><header class="wbar"><button class="icon-btn" data-a="strSkip" aria-label="Saltar estiramientos">${I.x}</button><h1>Estiramientos</h1><span></span></header>
      <div class="str-intro"><p class="kicker">VUELTA A LA CALMA</p><h2 class="ob-title">Estira lo que trabajaste</h2><p class="lead">${T ? T.list.length : 5} estiramientos, unos 4 minutos. Respira lento y no rebotes: tensión suave, sin dolor.</p>
      <ul class="str-prev">${(T ? T.list : []).map(s => `<li>${exImg(s.id, 'th')}<span><b>${esc(s.n)}</b><small>${s.sides ? `${s.secs} s por lado` : `${s.secs} s`}</small></span></li>`).join('')}</ul>
      <button class="btn primary lg wide" data-a="strGo">Empezar ahora</button></div></main>`;
  }
  const s = T.list[T.i];
  return `<main class="wkt str" id="main">
    <header class="wbar"><button class="icon-btn" data-a="strSkip" aria-label="Terminar estiramientos">${I.x}</button><h1>Estiramientos</h1><span class="num muted">${T.i + 1}/${T.list.length}</span></header>
    <div class="exprog" aria-hidden="true">${T.list.map((x, i) => `<i class="${i < T.i ? 'd' : ''} ${i === T.i ? 'c' : ''}"></i>`).join('')}</div>
    <figure class="ex-photo">${exImg(s.id, '', true).replace('alt=""', `alt="${esc(s.n)}: demostración"`)}<figcaption><span class="chip-m" id="stSide">${s.sides ? (T.side ? 'Lado izquierdo' : 'Lado derecho') : 'Ambos lados'}</span></figcaption></figure>
    <div class="str-row">
      <div id="stRing">${timerRing(s.sides ? 'por lado' : 'mantén', 'st-ring')}</div>
      <div class="str-txt"><p class="kicker">ESTIRAMIENTO ${T.i + 1} DE ${T.list.length}</p><h2>${esc(s.n)}</h2><p>${esc(s.h)}</p>${ytLink(s.yt, s.n)}</div>
    </div>
    <div class="str-nav"><button class="icon-btn lg" data-a="strPrev" aria-label="Estiramiento anterior" ${T.i === 0 ? 'disabled' : ''}>${I.prev}</button>
      <button class="icon-btn xl" data-a="strPause" aria-label="${T.running ? 'Pausar' : 'Reanudar'}" aria-pressed="${!T.running}">${T.running ? I.pause : I.play}</button>
      <button class="icon-btn lg" data-a="strNext" aria-label="Siguiente estiramiento">${I.next}</button></div>
  </main>`;
}



function rDone() {
  const s = U.summary, L = levelInfo();
  return `<main class="done" id="main"><div class="done-burst" aria-hidden="true">${I.bolt}</div>
    <p class="kicker">SESIÓN COMPLETA</p><h1 class="ob-title">${esc(S.program.days[s.day].t)}</h1>
    ${s.unlocked ? `<p class="unlock">${I.bolt} ${esc(s.unlocked)}</p>` : ''}
    <div class="kpis"><div class="kpi"><b class="num" data-count="${Math.round(s.secs / 60)}">0</b><small>Minutos</small></div><div class="kpi"><b class="num" data-count="${s.sets}">0</b><small>Series</small></div><div class="kpi"><b class="num" data-count="${s.vol}">0</b><small>Kilos</small></div><div class="kpi xp"><b class="num" data-count="${s.xp}" data-prefix="+">0</b><small>XP</small></div></div>
    <section class="card"><div class="card-h"><h2>Nivel ${L.lvl} · ${esc(L.title)}</h2><span class="muted num">${L.into}/${L.need}</span></div><div class="xpbar"><i style="--p:${L.into / L.need}"></i></div></section>
    ${s.prs.length ? `<section class="card"><div class="card-h"><h2>Récords</h2></div><ul class="rows">${s.prs.map(id => `<li><span>${esc(EX[id].n)}</span><span class="w">PR</span></li>`).join('')}</ul></section>` : ''}
    ${s.newBadges.length ? `<section class="card"><div class="card-h"><h2>Insignias nuevas</h2></div><div class="badges">${s.newBadges.map(b => `<div class="badge got pop"><span class="mk">${esc(b.ic)}</span><b>${esc(b.n)}</b><small>${esc(b.d)}</small></div>`).join('')}</div></section>` : ''}
    <button class="btn primary lg wide" data-a="home">Volver al inicio</button></main>`;
}

function levelUpModal(lvl) {
  sfx('levelUp'); buzz([50, 50, 50, 50, 150]); confetti({ n: 220, spread: 1.4 });
  say(`¡Subiste al nivel ${lvl}!`);
  sheet(`<div class="lvlup"><p class="kicker">SUBISTE DE NIVEL</p><div class="lvl-num num">${lvl}</div><h2>${esc(levelInfo().title)}</h2><p class="muted">Cada serie suma. Sigue así.</p><button class="btn primary lg wide" data-a="closeSheet">Seguir</button></div>`, { label: 'Subiste de nivel' });
}

/* ═══════════ RENDER ═══════════ */
function render() {
  let html;
  if (!S.profile && U.view !== 'onboard' && U.view !== 'building') { U.view = 'onboard'; U.ob = 0; U.draft = defaultsDraft(); }
  document.body.dataset.view = U.view;
  if (U.view === 'onboard') html = rOnboard();
  else if (U.view === 'building') html = rBuilding();
  else if (U.view === 'wu') html = rWarmup();
  else if (U.view === 'wkt') html = rWorkout();
  else if (U.view === 'str') html = rStretch();
  else if (U.view === 'done') html = rDone();
  else html = `<main id="main" class="home">${{ hoy: rHoy, plan: rPlan, prog: rProg, perfil: rPerfil }[U.tab]()}</main>${tabbar()}`;
  app.innerHTML = html;
  afterRender();
}
/** Re-render the workout without losing the rest overlay. */
function renderKeep() { const y = scrollY; render(); scrollTo(0, y); if (U.rest) drawRest(); }

function afterRender() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const v = +el.dataset.count, pre = el.dataset.prefix || '';
    countUp(el, v, { fmt: x => pre + Math.round(x).toLocaleString('es') + (el.dataset.unit ? ' ' + el.dataset.unit : '') });
  });
  const t = $('#tilt'); if (t) tilt(t);
  clearInterval(U.clock);
  if (U.view === 'wkt') U.clock = setInterval(() => { const c = $('#clock'); if (c && S.active) c.textContent = mmss((Date.now() - S.active.t0) / 1000); }, 1000);
  wakeLock(U.view === 'wkt' || U.view === 'wu' || U.view === 'str');
}

let WL = null;
async function wakeLock(on) {
  try {
    if (on && 'wakeLock' in navigator && !WL) { WL = await navigator.wakeLock.request('screen'); WL.addEventListener('release', () => { WL = null; }); }
    if (!on && WL) { await WL.release(); WL = null; }
  } catch (e) { /* not available */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (U.view === 'wkt' || U.view === 'wu')) wakeLock(true); });

/* ═══════════ ACTIONS ═══════════ */
const ACT = {
  // onboarding
  obNext: () => { U.ob++; sfx('tap'); transition(render); },
  obBack: () => { U.ob--; sfx('tap'); transition(render); },
  obCancel: () => { U.view = 'home'; render(); },
  obGoal: i => { U.draft.goal = i; sfx('toggle'); render(); },
  obLevel: i => { U.draft.level = +i; sfx('toggle'); render(); },
  obEquip: i => { const e = U.draft.equip; U.draft.equip = e.includes(i) ? e.filter(x => x !== i) : [...e, i]; sfx('toggle'); render(); },
  obMax: i => { U.draft.maxKg = +i; sfx('toggle'); render(); },
  obStep: i => { U.draft.step = +i; sfx('toggle'); render(); },
  obDays: i => { U.draft.days = +i; sfx('toggle'); render(); },
  obMin: i => { U.draft.minutes = +i; sfx('toggle'); render(); },
  obLimit: i => { const l = U.draft.limits; U.draft.limits = i === 'none' ? [] : l.includes(i) ? l.filter(x => x !== i) : [...l, i]; sfx('toggle'); render(); },
  obOk: () => { U.draft.ok = !U.draft.ok; sfx('toggle'); render(); },
  obFinish: () => finishOnboarding(),
  editProfile: () => { U.draft = defaultsDraft(); U.ob = 1; U.view = 'onboard'; transition(render); },
  // shell
  tab: i => { U.tab = i; U.view = 'home'; sfx('tap'); transition(() => { render(); scrollTo(0, 0); }); },
  day: i => { U.day = +i; sfx('tap'); transition(render); },
  week: i => { S.week = +i; save(); sfx('tap'); transition(render); },
  start: () => {
    if (S.active) { sheet(`<h2>Ya hay una sesión en curso</h2><p class="muted">Si empiezas otra, se descarta la actual.</p><div class="sheet-b"><button class="btn" data-a="closeSheet">Cancelar</button><button class="btn primary" data-a="forceStart">Descartar y empezar</button></div>`); return; }
    startSession(U.day ?? nextDay());
  },
  forceStart: () => { closeSheet(); S.active = null; startSession(U.day ?? nextDay()); },
  resume: () => { U.view = S.active.phase === 'wu' ? 'wu' : 'wkt'; unlock(); transition(render); },
  discard: () => { S.active = null; save(); render(); },
  home: () => { U.view = 'home'; U.tab = 'hoy'; transition(() => { render(); scrollTo(0, 0); }); },
  // warm-up and workout
  wu: i => { const a = S.active; a.wu[i] = !a.wu[i]; save(); sfx(a.wu[i] ? 'toggle' : 'tap'); buzz(10); render(); },
  toWork: () => { S.active.phase = 'wkt'; save(); U.view = 'wkt'; const it = S.active.items[0]; say(`${EX[it.id].n}. ${it.sets.length} series de ${it.label.replace('–', ' a ').replace('/lado', ' por lado')}.`); sfx('go'); transition(render); },
  leave: () => { stopRest(); hush(); U.view = 'home'; U.tab = 'hoy'; render(); toast('Sesión guardada. Puedes continuarla desde Hoy.'); },
  'kg-': i => stepVal(+i, 'kg', -1), 'kg+': i => stepVal(+i, 'kg', 1),
  'r-': i => stepVal(+i, 'r', -1), 'r+': i => stepVal(+i, 'r', 1),
  rir: v => { const [i, r] = v.split(':').map(Number); S.active.items[S.active.xi].sets[i].rir = r; save(); sfx('tap'); renderKeep(); },
  set: (i, el) => completeSet(+i, el),
  timed: (i, el) => runTimed(+i, el),
  next: () => goEx(1), prev: () => goEx(-1),
  finish: () => {
    const left = S.active.items.reduce((t, x) => t + x.sets.filter(s => !s.done).length, 0);
    if (left) sheet(`<h2>¿Terminar la sesión?</h2><p class="muted">Quedan ${left} series sin marcar. Se guardará lo que hiciste.</p><div class="sheet-b"><button class="btn" data-a="closeSheet">Seguir entrenando</button><button class="btn primary" data-a="finishNow">Terminar</button></div>`);
    else finishSession();
  },
  finishNow: () => { closeSheet(); finishSession(); },
  'rest+15': () => { U.rest.end += 15000; U.rest.total += 15; sfx('tap'); drawRest(); },
  'rest-15': () => { U.rest.end -= 15000; sfx('tap'); drawRest(); },
  restSkip: () => { const adv = U.rest && U.rest.advance; stopRest(); hush(); sfx('go'); if (adv) goEx(1); },
  swapLive: () => {
    const a = S.active, it = a.items[a.xi], opts = swapOptions({ p: EX[it.id].p, id: it.id }, P());
    sheet(`<h2>Cambiar ejercicio</h2><p class="muted">Alternativas que trabajan lo mismo con tu equipo.</p><div class="swap">${opts.map(o => `<button data-a="swapLivePick" data-i="${o.id}">${exImg(o.id, 'th')}<span><b>${esc(o.n)}</b><small>${esc(o.m.map(g => GNAME[g]).join(' · '))}</small></span></button>`).join('') || '<p class="empty">No hay alternativas con tu equipo.</p>'}</div>`, { label: 'Cambiar ejercicio' });
  },
  swapLivePick: id => {
    const a = S.active, it = a.items[a.xi], sg = suggest(id, it, S.log, P(), S.week);
    it.id = id; it.why = sg.why; it.sets.forEach(s => { if (!s.done) { s.kg = sg.kg ?? ''; s.reps = it.timed ? it.secs : sg.reps; } });
    save(); closeSheet(); sfx('toggle'); render();
  },
  // plan
  swap: v => {
    const [di, si] = v.split(':').map(Number), slot = S.program.days[di].slots[si];
    if (!slot) return;
    const opts = swapOptions(slot, P());
    sheet(`<h2>Cambiar ${esc(EX[slot.id].n)}</h2><p class="muted">Se aplica a este día en todas las semanas.</p><div class="swap">${opts.map(o => `<button data-a="swapPick" data-i="${di}:${si}:${o.id}">${exImg(o.id, 'th')}<span><b>${esc(o.n)}</b><small>${esc(o.m.map(g => GNAME[g]).join(' · '))}</small></span></button>`).join('') || '<p class="empty">No hay alternativas con tu equipo.</p>'}</div>`, { label: 'Cambiar ejercicio' });
  },
  swapPick: v => { const [di, si, id] = v.split(':'); S.program.days[+di].slots[+si].id = id; save(); closeSheet(); sfx('toggle'); render(); toast('Ejercicio cambiado.'); },
  regen: () => sheet(`<h2>¿Regenerar el plan?</h2><p class="muted">Se eligen otras variantes para los mismos patrones. Tu historial se conserva.</p><div class="sheet-b"><button class="btn" data-a="closeSheet">Cancelar</button><button class="btn primary" data-a="regenNow">Regenerar</button></div>`),
  regenNow: () => {
    const p = P(), prog = buildProgram(p);
    prog.days.forEach((d, di) => d.slots.forEach((s, si) => { const opts = [s.id, ...swapOptions(s, p).map(o => o.id)]; s.id = opts[(Date.now() + di + si) % opts.length]; }));
    S.program = prog; save(); closeSheet(); sfx('levelUp'); render(); toast('Plan regenerado.');
  },
  exInfo: id => {
    const ex = EX[id]; sfx('tap');
    sheet(`<figure class="ex-photo">${exImg(id, '', true).replace('alt=""', `alt="${esc(ex.n)}: demostración"`)}</figure><p class="kicker">${esc(ex.m.map(g => GNAME[g]).join(' · ').toUpperCase())}</p><h2>${esc(ex.n)}</h2>
      <p><b>Clave:</b> ${esc(ex.cue)}</p><p class="muted"><b>Error común:</b> ${esc(ex.err)}</p>${ex.s.length ? `<p class="muted">También trabaja: ${esc(ex.s.map(g => GNAME[g]).join(', '))}</p>` : ''}${ytLink(exQuery(ex), ex.n, 'wide')}`, { label: ex.n });
  },
  // progress
  prEx: id => { U.prEx = id; sfx('tap'); render(); },
  muscle: g => {
    const ms = weekMuscleSets(), uses = [];
    S.program.days.forEach((d, di) => d.slots.forEach(s => { const e = EX[s.id]; if (e.m.includes(g) || e.s.includes(g)) uses.push(`${e.n} <small>(${esc(d.t)})</small>`); }));
    sfx('tap'); buzz(10);
    sheet(`<p class="kicker">MÚSCULO</p><h2>${esc(GNAME[g])}</h2><p class="big-num num">${nf(ms[g] || 0)}<small> series esta semana</small></p><p class="muted">Objetivo orientativo: 10–20 series semanales para crecer.</p><h3>En tu plan</h3><ul class="plain">${[...new Set(uses)].map(u => `<li>${u}</li>`).join('') || '<li>Ningún ejercicio lo trabaja directamente.</li>'}</ul>`, { label: GNAME[g] });
  },
  // settings
  setting: k => { S.settings[k] = !S.settings[k]; save(); sfx('toggle'); render(); },
  test: k => { unlock(); sfx(k); },
  testVoice: () => say('Serie dos de cuatro. Doce repeticiones. ¡Vamos!'),
  export: () => {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `plan-en-casa-pro-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  import: () => $('#imp').click(),
  reset: () => sheet(`<h2>¿Borrar todo?</h2><p class="muted">Se eliminan tu perfil, plan, sesiones y logros de este teléfono. No se puede deshacer.</p><div class="sheet-b"><button class="btn" data-a="closeSheet">Cancelar</button><button class="btn danger" data-a="resetNow">Borrar</button></div>`),
  resetNow: () => { closeSheet(); reset(); U.view = 'onboard'; U.ob = 0; U.draft = defaultsDraft(); render(); },
  strGo: () => goStretch(0),
  strPause: () => { const T = U.st; if (!T) return; T.running = !T.running; T.last = performance.now(); sfx('toggle'); if (!T.running) hush(); render(); },
  strNext: () => { if (U.st) { hush(); goStretch(U.st.i + 1); } },
  strPrev: () => { if (U.st) { hush(); goStretch(U.st.i - 1); } },
  strSkip: () => { hush(); clearTimeout(U.stIntro); finishStretches(); },
  closeSheet: () => closeSheet()
};

function goEx(d) {
  const a = S.active, n = a.xi + d;
  if (n < 0 || n >= a.items.length) return;
  stopRest(); a.xi = n; save(); sfx('tap');
  const it = a.items[n]; say(`${EX[it.id].n}. ${it.sets.length} series.`);
  transition(() => { render(); scrollTo(0, 0); });
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const f = ACT[b.dataset.a]; if (!f) return;
  unlock(); f(b.dataset.i, b);
});
document.addEventListener('keydown', e => {
  const b = e.target.closest && e.target.closest('[data-a="muscle"]');
  if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ACT.muscle(b.dataset.i); }
});
document.addEventListener('input', e => { if (e.target.dataset.a === 'volume') { S.settings.volume = +e.target.value; save(); } });
document.addEventListener('change', e => { if (e.target.dataset.a === 'volume') sfx('set'); });
document.addEventListener('submit', e => {
  const f = e.target; if (f.dataset.form !== 'body') return; e.preventDefault();
  const kg = parseFloat(f.kg.value), cm = parseFloat(f.cm.value);
  if (!(kg > 0) && !(cm > 0)) { toast('Escribe tu peso o tu cintura.'); return; }
  S.body.push({ date: new Date().toISOString(), kg: kg > 0 ? kg : null, cm: cm > 0 ? cm : null }); save(); sfx('set'); render(); toast('Medida guardada.');
});
$('#imp').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return;
  try { const data = JSON.parse(await file.text()); if (!data || data.v !== 1) throw new Error('formato'); replace(data); render(); toast('Respaldo importado.'); }
  catch (err) { toast('No se pudo leer ese archivo.'); }
  e.target.value = '';
});
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });

// Swipe between exercises during a workout.
let sx = null;
app.addEventListener('touchstart', e => { if (U.view === 'wkt' && !e.target.closest('.step,.rir,input,.rest')) sx = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
app.addEventListener('touchend', e => {
  if (!sx) return; const dx = e.changedTouches[0].clientX - sx.x, dy = e.changedTouches[0].clientY - sx.y; sx = null;
  if (Math.abs(dx) > 80 && Math.abs(dy) < 50) goEx(dx < 0 ? 1 : -1);
}, { passive: true });

if (S.active) { U.view = 'home'; }
render();

// Offline support (skipped on localhost so development always loads fresh files).
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
