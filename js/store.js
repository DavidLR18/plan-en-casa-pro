// State, persistence and derived statistics. Everything lives in this browser (localStorage).
import { EX, xpForLevel, TITLES, BADGES } from './data.js';
import { e1rm } from './plan.js';

const KEY = 'pecpro_v1';
const fresh = () => ({
  v: 1, profile: null, program: null, block: 1, week: 1, day: 0,
  sessions: [], log: {}, xp: 0, badges: {}, body: [], active: null,
  settings: { sound: true, voice: true, haptics: true, volume: 0.8 }
});

export let S = load();
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return { ...fresh(), ...JSON.parse(raw) }; } catch (e) { /* storage unavailable */ }
  return fresh();
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* quota or private mode */ } }
export function reset() { S = fresh(); save(); }
export function replace(data) { S = { ...fresh(), ...data }; save(); }

// ── dates ──
export const dayKey = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
export const mondayOf = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };

// ── sessions ──
export const doneIn = (block, week) => S.sessions.filter(s => s.block === block && s.week === week);
export const dayDone = (block, week, day) => S.sessions.find(s => s.block === block && s.week === week && s.day === day);
export function nextDay() {
  const n = S.program ? S.program.days.length : 0;
  for (let i = 0; i < n; i++) if (!dayDone(S.block, S.week, i)) return i;
  return 0;
}

export function streakWeeks() {
  if (!S.sessions.length) return { cur: 0, best: 0 };
  const weeks = [...new Set(S.sessions.map(s => mondayOf(s.date).getTime()))].sort((a, b) => a - b);
  let best = 1, run = 1;
  for (let i = 1; i < weeks.length; i++) { run = weeks[i] - weeks[i - 1] <= 7.5 * 864e5 ? run + 1 : 1; best = Math.max(best, run); }
  const thisMon = mondayOf(new Date()).getTime(), last = weeks[weeks.length - 1];
  const alive = thisMon - last <= 7.5 * 864e5;
  let cur = 0;
  if (alive) { cur = 1; for (let i = weeks.length - 1; i > 0 && weeks[i] - weeks[i - 1] <= 7.5 * 864e5; i--) cur++; }
  return { cur, best };
}

// ── XP and levels ──
export function levelInfo(xp = S.xp) {
  let lvl = 1, left = xp;
  while (left >= xpForLevel(lvl)) { left -= xpForLevel(lvl); lvl++; }
  const title = [...TITLES].reverse().find(t => lvl >= t.from).n;
  return { lvl, into: left, need: xpForLevel(lvl), title };
}

// ── records and volume ──
export function bestOf(exId, beforeDate) {
  let best = 0;
  for (const h of S.log[exId] || []) {
    if (beforeDate && h.date >= beforeDate) continue;
    for (const s of h.sets) if (s.done) best = Math.max(best, e1rm(+s.kg || 0, +s.reps || 0));
  }
  return best;
}
export function records() {
  const out = [];
  for (const id in S.log) {
    let best = null;
    for (const h of S.log[id]) for (const s of h.sets) if (s.done) {
      const v = e1rm(+s.kg || 0, +s.reps || 0);
      if (!best || v > best.v) best = { v, kg: +s.kg || 0, reps: +s.reps || 0, date: h.date };
    }
    if (best && EX[id]) out.push({ id, n: EX[id].n, ...best });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}
export const totalVolume = () => S.sessions.reduce((t, s) => t + (s.vol || 0), 0);
export const totalSets = () => S.sessions.reduce((t, s) => t + (s.sets || 0), 0);
export const totalPRs = () => S.sessions.reduce((t, s) => t + (s.prs ? s.prs.length : 0), 0);

export function weeklyVolume(weeks = 8) {
  const out = [], mon = mondayOf(new Date());
  for (let i = weeks - 1; i >= 0; i--) {
    const a = new Date(mon); a.setDate(a.getDate() - 7 * i);
    const b = new Date(a); b.setDate(b.getDate() + 7);
    const vol = S.sessions.filter(s => { const d = new Date(s.date); return d >= a && d < b; }).reduce((t, s) => t + (s.vol || 0), 0);
    out.push({ label: `${a.getDate()}/${a.getMonth() + 1}`, v: vol });
  }
  return out;
}

/** Sets per muscle group done this calendar week (primary 1, secondary 0.5). */
export function weekMuscleSets() {
  const mon = mondayOf(new Date()), o = {};
  for (const s of S.sessions) {
    if (new Date(s.date) < mon) continue;
    for (const x of s.ex || []) {
      const ex = EX[x.id]; if (!ex) continue;
      ex.m.forEach(g => o[g] = (o[g] || 0) + x.n);
      ex.s.forEach(g => o[g] = (o[g] || 0) + x.n * 0.5);
    }
  }
  return o;
}

export function e1rmSeries(exId) {
  return (S.log[exId] || []).map(h => ({ date: h.date, v: Math.max(0, ...h.sets.filter(s => s.done).map(s => e1rm(+s.kg || 0, +s.reps || 0))) })).filter(p => p.v > 0);
}

// ── badges ──
export function checkBadges() {
  const got = [];
  const st = streakWeeks(), lv = levelInfo().lvl, n = S.sessions.length;
  const weekCounts = {};
  S.sessions.forEach(s => { const k = mondayOf(s.date).getTime(); weekCounts[k] = (weekCounts[k] || 0) + 1; });
  const days = S.program ? S.program.days.length : 99;
  const fullWeek = Object.keys(weekCounts).length && S.sessions.some(s => doneIn(s.block, s.week).length >= days);
  const tests = {
    first: n >= 1, week3: Object.values(weekCounts).some(c => c >= 3), weekfull: fullWeek,
    streak2: st.best >= 2, streak4: st.best >= 4, streak8: st.best >= 8,
    pr1: totalPRs() >= 1, pr10: totalPRs() >= 10, sets100: totalSets() >= 100,
    vol10: totalVolume() >= 10000, vol50: totalVolume() >= 50000, sess25: n >= 25,
    block: S.block > 1, early: S.sessions.some(s => new Date(s.date).getHours() < 7),
    night: S.sessions.some(s => new Date(s.date).getHours() >= 21), level5: lv >= 5, level10: lv >= 10
  };
  for (const b of BADGES) if (tests[b.id] && !S.badges[b.id]) { S.badges[b.id] = new Date().toISOString(); got.push(b); }
  return got;
}
