#!/usr/bin/env node
// Validation du corpus + génération de l'index utilisé par l'application.
//   npm run corpus                 → tous les textes
//   npm run corpus -- --libres     → seulement les textes libres de droits (domaine public / licence libre)
//   npm run corpus -- --valides    → seulement les phrases relues (« validé »: true)
// Écrit : public/js/content/corpus.js (lu par l'application) et corpus/index.json (récapitulatif).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSentence, checkSentence, plainText } from './annot.mjs';
import { scan } from '../public/js/homo.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = [join(ROOT, 'corpus', 'textes'), join(ROOT, 'corpus', 'manuel'), join(ROOT, 'corpus', 'cahier-edl')];
const DROITS = ['domaine public', 'libre', 'protégé', 'autorisé'];
const REQUIRED = ['id', 'titre', 'auteur', 'oeuvre', 'droits', 'validé', 'phrases'];

/** Forme compacte d'une phrase analysée (mots, sujets, groupes, verbes). */
const pack = (p) => ({ toks: p.toks.map((t) => (t.tag ? [t.w, (t.sp ? 1 : 0) + (t.word ? 2 : 0) + (t.opt ? 4 : 0), t.tag] : [t.w, (t.sp ? 1 : 0) + (t.word ? 2 : 0)])), groups: p.groups, ...(p.marks.length ? { marks: p.marks } : {}), verbs: p.verbs.map((v) => Object.fromEntries(Object.entries(v).filter(([, x]) => x !== false && x !== null))) });

export function loadCorpus({ libres = false, valides = false, dirs = DIRS } = {}) {
  const errors = [], warnings = [], texts = [];
  const ids = new Set();
  const files = dirs.flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => join(dir, f)));
  for (const path of files) {
    const f = path.split('/').slice(-2).join('/');
    let raw;
    try { raw = JSON.parse(readFileSync(path, 'utf8')); } catch (e) { errors.push(`${f} : JSON illisible (${e.message})`); continue; }
    for (const k of REQUIRED) if (raw[k] === undefined) errors.push(`${f} : champ « ${k} » manquant`);
    if (!raw.id || !Array.isArray(raw.phrases)) continue;
    if (ids.has(raw.id)) errors.push(`${f} : identifiant « ${raw.id} » déjà utilisé`);
    ids.add(raw.id);
    if (!DROITS.includes(raw.droits)) errors.push(`${f} : « droits » doit valoir ${DROITS.map((d) => `« ${d} »`).join(', ')}`);
    if (raw.droits === 'protégé') warnings.push(`${f} : texte protégé par le droit d'auteur (${raw.auteur}, ${raw.annee ?? '?'})`);
    if (libres && !['domaine public', 'libre', 'autorisé'].includes(raw.droits)) continue;
    const phrases = [];
    raw.phrases.forEach((ph, k) => {
      const where = `${f} · phrase ${k + 1}`;
      if (typeof ph.phrase !== 'string') { errors.push(`${where} : champ « phrase » manquant`); return; }
      if (valides && ph['validé'] !== true) return;
      try {
        const p = parseSentence(ph.phrase);
        for (const e of checkSentence(p)) errors.push(`${where} : ${e}`);
        let adv = null;
        if (ph.adverbe) {
          const find = (w, cond) => p.toks.map((t, i) => (t.word && t.w === w && cond(t) ? i : -1)).filter((i) => i >= 0);
          const A = find(ph.adverbe.mot, (t) => t.tag === 'ADV'), H = find(ph.adverbe['complète'], () => true);
          if (A.length !== 1) errors.push(`${where} : adverbe « ${ph.adverbe.mot} » introuvable (ou en double, ou sans /ADV)`);
          else if (H.length !== 1) errors.push(`${where} : mot complété « ${ph.adverbe['complète']} » introuvable ou en double`);
          else adv = [A[0], H[0]];
        }
        // Homophones (notions 00 et 02) : chaque « la », « leur »… doit avoir un rôle connu.
        for (const u of scan(p.toks, p.verbs).unknown) errors.push(`${where} : ${u.why} — ajoute l'étiquette (ou lance node tools/tag_homophones.mjs)`);
        // Noyau du groupe sujet : au plus un /NOY par groupe sujet, et toujours à l'intérieur d'un sujet.
        p.toks.forEach((t, i) => { if (t.tag === 'NOY' && !p.groups.some(([a, b]) => i >= a && i <= b)) errors.push(`${where} : « ${t.w} »/NOY n'est pas dans un groupe sujet`); });
        p.groups.forEach(([a, b]) => { if (p.toks.slice(a, b + 1).filter((t) => t.tag === 'NOY').length > 1) errors.push(`${where} : deux noms noyaux dans le même groupe sujet`); });
        // Notion 01 (cahier) : la phrase avec le nouveau sujet est annotée et vérifiée comme les autres.
        let vers = ph.vers;
        if (vers?.type === 'sujet') {
          const q = parseSentence(vers.phrase);
          for (const e of checkSentence(q)) errors.push(`${where} (phrase transformée) : ${e}`);
          if (!q.verbs.length) errors.push(`${where} (phrase transformée) : annote le verbe et son sujet`);
          vers = { type: 'sujet', phrase: plainText(q.toks), ...pack(q) };
        }
        // Champs propres aux notions d'orthographe (cahier) : mots à compléter, accords, phrase mélangée, participes.
        const extra = {};
        for (const f of ['cibles', 'accords', 'melange', 'pp', 'pluriel']) if (ph[f] !== undefined) extra[f] = ph[f];
        const words = p.toks.filter((t) => t.word).map((t) => t.w);
        for (const c of ph.cibles || []) { const w = c.split(':')[0].split('#')[0]; if (!words.includes(w)) errors.push(`${where} : cible « ${w} » absente de la phrase`); }
        for (const [a, n] of ph.accords || []) { if (!words.includes(a)) errors.push(`${where} : adjectif « ${a} » absent de la phrase`); if (!words.includes(n)) errors.push(`${where} : nom « ${n} » absent de la phrase`); }
        phrases.push({ id: `${raw.id}#${k + 1}`, n: k + 1, text: plainText(p.toks), ok: ph['validé'] === true, ...pack(p), ...(ph.notions ? { notions: ph.notions } : {}), ...(ph.exercice !== undefined ? { ex: ph.exercice } : {}), ...(vers ? { vers } : {}), ...(adv ? { adv } : {}), ...(ph.fonctions ? { fn: 1 } : {}), ...(ph.ajout ? { aj: 1 } : {}), ...extra });
      } catch (e) { errors.push(`${where} : ${e.message}`); }
    });
    texts.push({ id: raw.id, titre: raw.titre, auteur: raw.auteur, oeuvre: raw.oeuvre, editeur: raw.editeur || '', annee: raw.annee || '', serie: raw.serie || '', droits: raw.droits, kind: raw.type || 'texte', ...(raw.cahier ? { cahier: raw.cahier } : {}), ok: raw['validé'] === true, phrases });
  }
  return { texts, errors, warnings, files };
}

function main() {
  const args = process.argv.slice(2);
  const opts = { libres: args.includes('--libres'), valides: args.includes('--valides') };
  const { texts, errors, warnings } = loadCorpus(opts);
  const nPh = texts.reduce((a, t) => a + t.phrases.length, 0);
  const nV = texts.reduce((a, t) => a + t.phrases.reduce((b, p) => b + p.verbs.filter((v) => !v.x && !v.aux).length, 0), 0);
  const nOk = texts.reduce((a, t) => a + t.phrases.filter((p) => p.ok).length, 0);
  if (warnings.length) console.warn(`ℹ ${warnings.length} texte(s) protégé(s) par le droit d'auteur : seules des phrases isolées et créditées sont affichées.`);
  if (errors.length) {
    console.error(`\n✗ ${errors.length} problème(s) dans le corpus — l'index n'a pas été modifié :`);
    for (const e of errors) console.error('  •', e);
    process.exit(1);
  }
  const header = `// FICHIER GÉNÉRÉ par « npm run corpus » à partir de corpus/textes/*.json — ne pas modifier à la main.\n// ${texts.length} textes · ${nPh} phrases · ${nV} verbes annotés · ${nOk} phrases validées${opts.libres ? ' · textes libres de droits uniquement' : ''}${opts.valides ? ' · phrases validées uniquement' : ''}\n`;
  writeFileSync(join(ROOT, 'public/js/content/corpus.js'), `${header}export const TEXTS = ${JSON.stringify(texts)};\n`);
  writeFileSync(join(ROOT, 'corpus/index.json'), JSON.stringify(texts.map((t) => ({ id: t.id, titre: t.titre, auteur: t.auteur, droits: t.droits, phrases: t.phrases.length, validées: t.phrases.filter((p) => p.ok).length })), null, 2) + '\n');
  console.log(`✓ Corpus valide : ${texts.length} textes, ${nPh} phrases, ${nV} verbes annotés (${nOk} phrases validées).`);
  console.log('  → public/js/content/corpus.js et corpus/index.json mis à jour.');
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
