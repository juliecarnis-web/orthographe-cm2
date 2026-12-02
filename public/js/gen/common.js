// Outils partagés par les générateurs : tirage pondéré, exercices « choisis la bonne phrase ».
import { pick, shuffle, esc } from '../lib.js';

/** Tire un type d'exercice selon les poids, puis un élément de la banque. */
export function drawFrom(B, W, level, rng) {
  const kinds = Object.entries(W[level]).filter(([k]) => B[level]?.[k]?.length);
  if (!kinds.length) { const any = Object.entries(B[level] || {}).find(([, v]) => v.length); return pick(rng, any[1]); }
  const total = kinds.reduce((a, [, w]) => a + w, 0);
  let r = rng() * total, kind = kinds[0][0];
  for (const [k, w] of kinds) { if ((r -= w) < 0) { kind = k; break; } }
  return pick(rng, B[level][kind]);
}
/** Banque vide : { 1: {}, 2: {}, 3: {} } avec push(level, kind, item). */
export function newBank() {
  const B = { 1: {}, 2: {}, 3: {} };
  B.push = (lvl, kind, item) => { (B[lvl][kind] ??= []).push(item); };
  return B;
}
/** QCM dont les propositions sont des phrases : [{ text, ok, why }] */
export function sentenceChoice(base, options, rng) {
  const uniq = [];
  for (const o of options) if (o && o.text && !uniq.some((u) => u.text === o.text)) uniq.push(o);
  const opts = shuffle(rng, uniq);
  return {
    ...base, kind: 'choice', stack: true, long: true,
    choices: opts.map((o) => esc(o.text)), correct: [opts.findIndex((o) => o.ok)],
    choiceMsgs: opts.map((o) => (o.ok ? null : o.why || null)),
  };
}
export function allFrom(bank, make) {
  const out = [];
  for (const l of [1, 2, 3]) for (const items of Object.values(bank[l])) for (const it of items) out.push(make(it, l, Math.random));
  return out;
}
