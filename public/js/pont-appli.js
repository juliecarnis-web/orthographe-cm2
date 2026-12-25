// Ce que « Dans ma classe ! » doit savoir de CETTE appli (Orthographe). Le reste est dans pont-prof.js, commun à toutes les applis.
// Ici, la fiche et la projection d'un exercice sont celles de l'appli elle-même : le pont utilise ses boutons « Préparer le PDF » et « Projeter au TNI ».
import { NOTIONS } from './content/notions.js';
import { chapOf } from './prof.js';
import * as store from './store.js';
import { unlock } from './coffre.js';

/** Chapitre d'un exercice, avec le même numéro que dans la liste des notions. */
const chapitreDe = (n) => String(chapOf(n)).padStart(2, '0');
export const APPLI = {
  id: 'orthographe',
  store,
  deverrouiller: (mdp) => unlock(mdp),
  /** [[numéro, titre], …] : public, tiré de content/notions.js. */
  chapitres: () => NOTIONS.filter((n) => n.ready).map((n) => [String(n.id), String(n.title)]),
  /** Liste des exercices du coffre ouvert. */
  exercices: (coffre) => coffre.EXERCICES.map((e) => ({ n: e.n, chapitre: chapitreDe(e.n), titre: String(e.titre || '') })),
  /** Écrans ouverts directement sur une notion : l'adresse de l'appli, puis son bouton de lancement. */
  ouvrir: {
    apprendre: { adresse: (id) => `#apprendre?n=${id}`, bouton: '#go:not([disabled])' },
    classe: { adresse: (id) => `#classe?n=${id}`, bouton: '#launch:not([disabled])', prefs: ['classCfg'] },
  },
};
