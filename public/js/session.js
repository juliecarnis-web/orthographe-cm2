// Fabrication d'une série d'exercices à partir des notions choisies.
import { makeExercise, drawBrut } from './gen/index.js';
import { shuffle, pick, ri } from './lib.js';
import * as store from './store.js';

/**
 * ids      : notions choisies
 * count    : nombre d'exercices
 * level    : 'adapt' (niveau de l'élève) | 'mix' | 1 | 2 | 3
 * spread   : 'mix' (notions mélangées) | 'block' (notion après notion)
 */
/** Ordre des notions : mélangées, ou l'une après l'autre. */
export function orderFor(ids, count, spread, rng) {
  const order = [];
  if (spread === 'block') {
    const per = Math.ceil(count / ids.length);
    for (const id of ids) for (let i = 0; i < per; i++) order.push(id);
  } else {
    let pool = [];
    while (order.length < count) {
      if (!pool.length) pool = shuffle(rng, ids);
      order.push(pool.pop());
    }
  }
  return order.slice(0, count);
}

/**
 * Écrans « multi-niveaux » : pour chaque notion, un groupe d'exercices sur la MÊME procédure,
 * un par niveau choisi (1, 2, 3). side=false : un seul exercice, niveau tiré parmi ceux choisis.
 * Retourne un tableau de groupes : [{ notion, cards: [exercice, …] }].
 */
export function buildGroups({ ids, count, levels = [1, 2, 3], side = true, spread = 'mix', rng = Math.random }) {
  const seen = new Set(), groups = [];
  for (const id of orderFor(ids, count, spread, rng)) {
    // Même type d'exercice (phrase du texte ou conjugaison brute) pour tous les niveaux d'un écran.
    const brut = drawBrut(id, rng);
    const mk = (i, lv) => makeExercise(i, lv, rng, { brut });
    const lvls = side ? [...levels].sort() : [pick(rng, levels)];
    const cards = [];
    for (const lv of lvls) {
      let ex = null;
      for (let t = 0; t < 60; t++) {
        const cand = mk(id, lv);
        if (!seen.has(cand.key)) { ex = cand; break; }
      }
      ex ??= mk(id, lv);
      seen.add(ex.key);
      cards.push(ex);
    }
    groups.push({ notion: id, cards });
  }
  return groups;
}

export function buildSession({ ids, count, level = 'mix', spread = 'mix', rng = Math.random }) {
  const mk = (id, lv) => makeExercise(id, lv, rng);
  const order = orderFor(ids, count, spread, rng);
  const items = [], seen = new Set();
  for (const id of order) {
    let ex = null;
    for (let t = 0; t < 60; t++) {
      const lv = level === 'adapt' ? store.level(id) : level === 'mix' ? pick(rng, [1, 2, 2, 3]) : Number(level);
      const cand = mk(id, lv);
      if (!seen.has(cand.key)) { ex = cand; break; }
    }
    ex ??= mk(id, ri(rng, 1, 3));
    seen.add(ex.key);
    items.push(ex);
  }
  return items;
}
