// Program generator, prescriptions and load progression.
import { LIB, EX, TEMPLATES, FALLBACK, WEEKS } from './data.js';

const hasEquip = (ex, equip) => ex.eq.every(e => equip.includes(e));
const allowed = (ex, p) => hasEquip(ex, p.equip) && ex.lv <= p.level && !(ex.avoid || []).some(a => p.limits.includes(a));

export function candidates(pattern, p) {
  const list = LIB.filter(e => e.p === pattern && allowed(e, p));
  // Prefer the exercise closest to the person's level; for muscle and strength goals,
  // prefer loadable dumbbell work over bodyweight so the load can progress.
  const loadPenalty = { musculo: 0.6, fuerza: 1, definicion: 0 }[p.goal] || 0;
  const score = e => 0.5 * Math.abs(p.level - e.lv) + (e.k === 'comp' && !e.eq.includes('db') ? loadPenalty : 0);
  return list.sort((a, b) => score(a) - score(b));
}

function pick(pattern, p, used, nth) {
  const tries = [pattern, ...(FALLBACK[pattern] || [])];
  for (const pat of tries) {
    const c = candidates(pat, p).filter(e => !used.has(e.id));
    if (c.length) return c[nth % c.length];
  }
  return null;
}

/** Slots per session by time available. */
export const slotsFor = minutes => (minutes <= 30 ? 5 : minutes <= 45 ? 6 : 7);

export function buildProgram(p) {
  const tpl = TEMPLATES[p.days];
  const seen = {};
  const days = tpl.map(d => {
    const used = new Set();
    const slots = [];
    for (const pat of d.sl.slice(0, slotsFor(p.minutes))) {
      seen[pat] = (seen[pat] || 0);
      const ex = pick(pat, p, used, seen[pat]);
      seen[pat]++;
      if (!ex) continue;
      used.add(ex.id);
      slots.push({ p: pat, id: ex.id });
    }
    return { t: d.t, f: d.f, slots };
  });
  return { days, created: new Date().toISOString() };
}

/** Exercises that can replace the one in a slot (same pattern family, allowed for this profile). */
export function swapOptions(slot, p) {
  const pats = [slot.p, ...(FALLBACK[slot.p] || [])];
  const out = [];
  for (const pat of pats) for (const e of candidates(pat, p)) if (e.id !== slot.id && !out.includes(e)) out.push(e);
  return out;
}

const REPS = {
  musculo: { comp: [8, 12], iso: [10, 15] },
  definicion: { comp: [10, 15], iso: [12, 20] },
  fuerza: { comp: [5, 8], iso: [8, 12] }
};
const REST = {
  musculo: { comp: 105, iso: 60 },
  definicion: { comp: 75, iso: 45 },
  fuerza: { comp: 150, iso: 75 }
};

export function prescribe(ex, week, p) {
  const w = WEEKS[week - 1];
  const kind = ex.k === 'comp' ? 'comp' : 'iso';
  const baseSets = ex.k === 'comp' ? [3, 4, 4][p.level - 1] : ex.k === 'iso' ? [2, 3, 3][p.level - 1] : [2, 3, 3][p.level - 1];
  let sets = baseSets;
  if (week === 1) sets = Math.max(2, baseSets - 1);
  if (week === 3 && ex.k === 'comp' && p.level > 1) sets = baseSets + 1;
  if (week === 4) sets = Math.max(2, baseSets - 1);
  if (ex.t) {
    const secs = ex.k === 'carry' ? 40 : ex.k === 'cond' ? 40 : [30, 40, 45][p.level - 1];
    return { sets, timed: true, secs, rest: ex.k === 'cond' ? 20 : 45, rir: w.rir, label: `${secs} s${ex.u ? '/lado' : ''}` };
  }
  if (ex.r) return { sets, lo: parseInt(ex.r, 10), hi: parseInt(ex.r, 10), rest: 45, rir: w.rir, label: ex.r };
  const [lo, hi] = REPS[p.goal][kind];
  return { sets, lo, hi, rest: REST[p.goal][kind], rir: w.rir, label: `${lo}–${hi}${ex.u ? '/lado' : ''}`, tempo: week === 3 ? 'Baja en 3 s' : '' };
}

/** A full session for one day of the program in a given week. */
export function sessionFor(program, dayIdx, week, p) {
  const day = program.days[dayIdx];
  const items = day.slots.map(s => ({ ...prescribe(EX[s.id], week, p), id: s.id }));
  if (p.goal === 'definicion' && p.minutes >= 45 && dayIdx % 2 === 0) {
    const fin = LIB.filter(e => e.k === 'cond' && allowed(e, p)).slice(dayIdx % 2, dayIdx % 2 + 3);
    fin.forEach(e => items.push({ ...prescribe(e, week, p), id: e.id, sets: week === 4 ? 2 : 3, finisher: true }));
  }
  fitTime(items, p.minutes);
  return { ...day, items };
}

/** Trim the session until it fits the minutes available: accessory sets first, then the last accessories. */
function fitTime(items, minutes) {
  const over = () => estMinutes(items) > minutes + 3;
  const isAcc = it => !it.finisher && EX[it.id].k !== 'comp';
  for (let guard = 0; guard < 40 && over(); guard++) {
    const acc = [...items].reverse().find(it => isAcc(it) && it.sets > 2);
    if (acc) { acc.sets--; continue; }
    const fin = items.findIndex(it => it.finisher);
    if (fin >= 0 && items.filter(it => it.finisher).length > 2) { items.splice(items.map(it => !!it.finisher).lastIndexOf(true), 1); continue; }
    const lastAcc = items.map(isAcc).lastIndexOf(true);
    if (lastAcc >= 0 && items.filter(it => !it.finisher).length > 4) { items.splice(lastAcc, 1); continue; }
    const comp = [...items].reverse().find(it => !it.finisher && it.sets > 2);
    if (comp) { comp.sets--; continue; }
    break;
  }
}

export function estMinutes(items) {
  const s = items.reduce((t, it) => {
    const ex = EX[it.id];
    const work = it.timed ? it.secs : 40;
    return t + it.sets * (work * (ex.u ? 2 : 1) + it.rest);
  }, 0);
  return Math.round(s / 60 + 8);
}

export const usesLoad = ex => ex.eq.includes('db');
export const e1rm = (kg, reps) => (kg > 0 ? kg * (1 + reps / 30) : reps);
const roundTo = (v, step) => Math.max(step, Math.round(v / step) * step);

/** Suggested load and reps for the next session, from the last time this exercise was logged. */
export function suggest(exId, rx, log, p, week) {
  const ex = EX[exId];
  const hist = (log[exId] || []).filter(h => h.sets.some(s => s.done));
  const last = hist[hist.length - 1];
  const step = p.step || 2;
  if (!last) return { kg: usesLoad(ex) ? null : 0, reps: rx.timed ? rx.secs : rx.hi, why: 'Primera vez: elige un peso con el que te queden ' + rx.rir + ' repeticiones.' };
  const done = last.sets.filter(s => s.done);
  const kg = Math.max(...done.map(s => +s.kg || 0));
  if (rx.timed) return { kg, reps: rx.secs, why: '' };
  const allTop = done.length >= rx.sets - 1 && done.every(s => s.reps >= rx.hi && (s.rir ?? 2) >= 1);
  const missed = done.some(s => s.reps < rx.lo);
  let next = kg, why = 'Mismo peso: busca sumar repeticiones.';
  if (usesLoad(ex) && kg > 0) {
    if (allTop) { next = kg + step; why = `Subes ${step} kg: llegaste al tope en todas las series.`; }
    else if (missed) why = 'Mantén el peso hasta llegar al rango completo.';
    if (week === 4) { next = roundTo(next * 0.9, step); why = 'Semana de descarga: 10 % menos de peso.'; }
    if (p.maxKg && next > p.maxKg) { next = p.maxKg; why = 'Estás en el máximo de tus mancuernas: añade una pausa de 2 s o baja en 4 s.'; }
  } else if (allTop) why = 'Sube de variante o añade 2 repeticiones con pausa.';
  return { kg: next, reps: rx.hi, why };
}
