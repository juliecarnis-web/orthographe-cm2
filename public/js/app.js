// Orthographe CM2 — routeur et écrans : Accueil, Apprendre, Réviser, S'entraîner.
import { NOTIONS, byId } from './content/notions.js';
import { mountProf } from './prof.js';
import { HUB, hubSend, hubDoneHtml, hubCatalogue } from './hub.js';
import { PONT } from './pont-prof.js'; // pont avec « Dans ma classe ! » : inactif hors de ce site
import { TEXTS } from './content/corpus.js';
import { makeModel, makeSet, makeExercise, setConjMode, setSupport, bandsOf, BRUT_IDS } from './gen/index.js';
import { renderVizList } from './viz.js';
import { mountExercise } from './exercise.js';
import { buildSession } from './session.js';
import * as store from './store.js';
import { CONJ_FIELD, SUPPORT_FIELD, supportNoteText, $, $$, pickerHtml, pickerTools, wirePicker, orderedIds, solutionHtml, stripHtml, stars, notionLabel } from './ui.js';
import { pickHtml } from './exercise.js';
import { mountClassSetup } from './classroom.js';
import { buildConceptSet, buildConcept, conceptTotal } from './content/qcm.js';

const app = document.getElementById('app');
setConjMode(store.getPref('conjMode', 'mix'));
// Hauteur réelle de l'en-tête : l'écran d'exercice occupe exactement le reste de la fenêtre.
const setHH = () => { const h = document.querySelector('.site-header'); if (h) document.documentElement.style.setProperty('--hh', `${h.offsetHeight}px`); };
setHH(); window.addEventListener('resize', setHH);
let current = null; // écran courant : { destroy() }

export function setView(html, { title = '', tni = false } = {}) {
  app.innerHTML = html;
  document.title = title ? `${title} · Orthographe CM2` : 'Orthographe CM2';
  document.body.classList.toggle('tni-play', tni);
  if (!tni) window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}
export const mount = (screen) => { current?.destroy?.(); current = screen; };

function params() {
  const q = location.hash.split('?')[1] || '';
  return new URLSearchParams(q);
}
const idsFromParams = (p) => new Set((p.get('n') || '').split(',').filter((id) => byId[id]));

// ───────────────────────────── Accueil ─────────────────────────────
const ICONS = {
  learn: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 18.5V5.5"/><path d="M9 8h6M9 12h4"/></svg>',
  quiz: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.7.4-1.1.9-1.1 1.8M12 17h.01"/></svg>',
  train: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  class: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>',
};

function home() {
  mount(null);
  setView(`
    <section class="hero">
      <span class="logo" role="img" aria-label="Logo Orthographe : une élève pensive écrit dans son cahier, entourée de lettres"></span>
      <div>
        <h1>Orthographe</h1>
        <p class="lead">CM2 · Je comprends la règle, je m'entraîne sur les phrases des histoires lues en classe et de mon cahier, j'écris sans faute.</p>
      </div>
    </section>
    <div class="modes">
      <a class="mode" href="#apprendre"><span class="ico">${ICONS.learn}</span><h2>Apprendre</h2>
        <p>Je choisis une leçon : je retiens l'essentiel, je découvre la méthode, je regarde un exemple guidé, puis je m'exerce avec de l'aide.</p><span class="go">Je commence →</span></a>
      <a class="mode" href="#reviser"><span class="ico">${ICONS.quiz}</span><h2>Réviser</h2>
        <p>QCM pour vérifier que je connais les définitions et les règles de la leçon, avant d'appliquer la méthode.</p><span class="go">Je révise →</span></a>
      <a class="mode" href="#entrainer"><span class="ico">${ICONS.train}</span><h2>S'entraîner</h2>
        <p>Je choisis une ou plusieurs notions : des exercices sur les phrases de nos histoires, avec ou sans chronomètre, et un bilan pour progresser.</p><span class="go">Je m'entraîne →</span></a>
      <a class="mode" href="#classe"><span class="ico">${ICONS.class}</span><h2>En classe</h2>
        <p>Affichage plein écran pour le TNI : exercices flash (1 à 3 niveaux côte à côte) ou QCM de concepts, à faire sur l'ardoise.</p><span class="go">Mode enseignant →</span></a>
    </div>
    <section aria-labelledby="mn"><h2 id="mn">Mes notions</h2>
      <p class="lead">Clique sur une notion pour l'apprendre ou t'entraîner.</p>
      <div class="picker">${NOTIONS.map((n) => { if (!n.ready) return `<span class="ncard soon" aria-disabled="true"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${n.short}</span><span class="soon-tag">Bientôt</span></span>`; const st = store.status(n.id); return `<a class="ncard" style="text-decoration:none" href="#apprendre" data-pref="learnSel" data-ids="${n.id}"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${n.short}</span><span class="nstate ${st.cls}">${st.label}</span></a>`; }).join('')}</div>
    </section>
    <section aria-labelledby="mt" class="panel"><h2 id="mt">Nos textes</h2>
      <p class="vnote">Les exercices sont fabriqués à partir des phrases des histoires lues en classe :</p>
      <details class="sources"><summary>Voir toutes les sources (${TEXTS.filter((t) => t.kind !== 'manuel').length} textes et le cahier de la classe)</summary>
        <ul class="textlist">${TEXTS.map((t) => `<li><i>${t.titre}</i>${t.auteur ? ` — ${t.auteur}` : ''} <small>(${t.phrases.length} phrases)</small></li>`).join('')}</ul>
      </details>
    </section>`, { title: 'Accueil' });
}

// ───────────────────────────── Apprendre ─────────────────────────────
function learnSelect() {
  mount(null);
  const fromUrl = idsFromParams(params());
  const selected = fromUrl.size ? fromUrl : new Set(store.getPref('learnSel', []).filter((id) => byId[id]));
  setView(`
    <h1>Apprendre</h1>
    <p class="lead">Choisis une ou plusieurs notions vues en classe. Pour chacune : la leçon, la méthode, un exemple guidé, puis des exercices avec de l'aide.</p>
    ${pickerHtml(selected)}${pickerTools()}
    <div class="actions"><button class="btn big" id="go" disabled>Commencer →</button></div>`, { title: 'Apprendre' });
  const upd = () => {
    const n = selected.size;
    $('.count').textContent = n ? `${n} notion${n > 1 ? 's' : ''} choisie${n > 1 ? 's' : ''}` : 'Aucune notion choisie';
    $('#go').disabled = !n;
    store.setPref('learnSel', orderedIds(selected));
  };
  wirePicker(app, selected, upd);
  upd();
  $('#go').addEventListener('click', () => startLearn(orderedIds(selected)));
}

// Depuis l'accueil « Je révise, je mémorise » : Apprendre = relire la leçon (sans « À toi de jouer », qui est l'activité S'entraîner).
const PHASES = ['Je retiens', 'Ma méthode', 'Exemple guidé', 'À toi de jouer'].slice(0, HUB ? 3 : 4);

function startLearn(ids) {
  const L = { ids, i: 0, phase: 0, pstep: 0, mstep: 0, model: null, exs: [], ei: 0, results: [], ex: null, ctl: null };

  const head = () => {
    const n = byId[ids[L.i]];
    return `<div class="lhead"><span class="lcount">Notion ${L.i + 1} sur ${ids.length}</span>
      <h1>${n.n} · ${n.title}</h1>
      <div class="lsteps" role="list">${PHASES.map((p, k) => `<button class="lstep${k < L.phase ? ' done' : ''}" role="listitem" data-phase="${k}" ${k === L.phase ? 'aria-current="step"' : ''}>${k + 1}. ${p}</button>`).join('')}</div></div>`;
  };
  const wireHead = () => $$('.lstep', app).forEach((b) => b.addEventListener('click', () => goPhase(Number(b.dataset.phase))));

  function goPhase(p) { L.ctl?.destroy?.(); L.ctl = null; L.phase = p; L.pstep = 0; L.mstep = 0; render(); }

  function render() {
    const n = byId[ids[L.i]];
    if (L.phase === 0) {
      const r = n.retiens;
      setView(`${head()}<section class="lesson">
        <div class="box"><h2>Je retiens</h2><ul>${r.points.map((p) => `<li>${p}</li>`).join('')}</ul></div>
        <div class="box idea"><h3>L'idée clé</h3><p>${r.idea}</p></div>
        <div class="viz-row two">${renderVizList(r.viz)}</div>
        <div class="box trap"><h3>Attention au piège !</h3><ul>${r.traps.map((p) => `<li>${p}</li>`).join('')}</ul></div></section>
        <div class="actions"><button class="btn big" id="next">Ma méthode →</button></div>`, { title: n.short });
      $('#next').addEventListener('click', () => goPhase(1));
    } else if (L.phase === 1) {
      const s = n.procedure[L.pstep], last = L.pstep === n.procedure.length - 1;
      setView(`${head()}
        <div class="proc-dots" role="group" aria-label="Étapes de la méthode">${n.procedure.map((_, k) => `<button data-k="${k}" ${k === L.pstep ? 'aria-current="step"' : ''} aria-label="Étape ${k + 1}">${k + 1}</button>`).join('')}</div>
        <article class="pstep"><header><span class="pnum" aria-hidden="true">${L.pstep + 1}</span><h2>${s.title}</h2></header>
          <p>${s.text}</p>${s.viz ? `<div class="viz-row two">${renderVizList(s.viz)}</div>` : ''}</article>
        <div class="actions">${L.pstep ? '<button class="btn ghost" id="prev">← Précédent</button>' : ''}
          <button class="btn big" id="next">${last ? 'Exemple guidé →' : 'Étape suivante →'}</button></div>`, { title: n.short });
      $$('.proc-dots button', app).forEach((b) => b.addEventListener('click', () => { L.pstep = Number(b.dataset.k); render(); }));
      $('#prev')?.addEventListener('click', () => { L.pstep--; render(); });
      $('#next').addEventListener('click', () => (last ? goPhase(2) : (L.pstep++, render())));
    } else if (L.phase === 2) {
      L.model ??= makeModel(n.id);
      const m = L.model, total = m.solution.length, done = L.mstep >= total;
      const steps = m.solution.slice(0, L.mstep).map((s) => `<li>${s}</li>`).join('');
      const preview = m.kind === 'input' || m.kind === 'pick' ? '' : `<div class="choices${m.stack ? ' stack' : ''}" aria-hidden="true">${m.choices.map((c) => `<span class="choice${done && m.correct.includes(m.choices.indexOf(c)) ? ' good' : ''}">${c}</span>`).join('')}</div>`;
      setView(`${head()}<div class="ex">
        <p class="ex-instr">Exemple guidé — je regarde, je comprends. ${m.instr}</p>
        <div class="ex-q${m.long ? ' phrase' : ''}">${m.kind === 'pick' ? pickHtml(m, { buttons: false, show: done ? new Set(m.pick.correct) : null }) : m.q}</div>${m.src ? `<p class="src">${m.src}</p>` : ''}${preview}
        ${L.mstep ? `<div class="sol-wrap"><h3>Je réfléchis à voix haute</h3><ol class="sol model-reveal" aria-live="polite">${steps}</ol>${L.mstep >= 3 ? `<div class="viz-row two">${renderVizList(m.viz)}</div>` : ''}</div>` : ''}
        ${done ? `<div class="fb ok" style="margin-top:16px"><strong class="v">Réponse</strong><span class="ans">${m.answerHtml}</span></div>` : ''}
        <div class="actions">
          ${done ? '<button class="btn ghost" id="again">↺ Revoir l\'exemple</button><button class="btn big" id="next">' + (HUB ? 'J’ai fini ma leçon ✓' : 'À toi de jouer →') + '</button>'
                 : `<button class="btn big" id="step">${L.mstep ? 'Étape suivante →' : 'Montre-moi la méthode →'}</button>`}
        </div></div>`, { title: n.short });
      $('#step')?.addEventListener('click', () => { L.mstep++; render(); });
      $('#again')?.addEventListener('click', () => { L.mstep = 0; render(); });
      $('#next')?.addEventListener('click', () => (HUB ? (location.hash = '#accueil') : goPhase(3)));
      if (L.mstep) $('#step, #next')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else {
      if (!L.exs.length) {
        store.setLearned(n.id);
        setConjMode(store.getPref('conjMode', 'mix')); setSupport('toutes'); L.exs = makeSet(n.id, [1, 1, 2, 2, 3]); L.ei = 0; L.results = [];
      }
      exercise();
    }
    if (L.phase !== 3) wireHead(); // l'en-tête de phase est cliquable (dans l'exercice, il est câblé par exercise())
  }

  function exercise() {
    const n = byId[ids[L.i]];
    if (L.ei >= L.exs.length) return notionEnd();
    const ex = L.exs[L.ei];
    setView(`${head()}<div class="dots" aria-label="Exercice ${L.ei + 1} sur ${L.exs.length}">${L.exs.map((_, k) => `<i class="${k === L.ei ? 'cur' : ''}${L.results[k] === true ? ' ok' : L.results[k] === false ? ' ko' : ''}"></i>`).join('')}</div><div id="exo"></div>`, { title: n.short });
    wireHead();
    L.ctl = mountExercise($('#exo'), ex, {
      attempts: 2, hintBtn: true, nextLabel: L.ei === L.exs.length - 1 ? 'Voir mon bilan →' : 'Exercice suivant →',
      onDone: (r) => { L.results[L.ei] = r.ok && r.tries === 1 ? true : r.ok ? 'again' : false; store.recordResult(n.id, r.ok && r.tries === 1); L.ei++; exercise(); },
    });
  }

  function notionEnd() {
    const n = byId[ids[L.i]], good = L.results.filter((r) => r === true).length, total = L.exs.length;
    const lastNotion = L.i === ids.length - 1;
    setView(`${head()}<h2>Bilan de la notion</h2>
      <p class="score">${good} / ${total}</p>${stars(good / total)}
      <p class="lead">${good === total ? 'Parfait ! Tu maîtrises cette méthode.' : good >= 3 ? 'Très bien ! Encore un peu d\'entraînement pour être rapide.' : 'Pas de souci : relis la méthode et recommence, ça vient avec la pratique.'}</p>
      <div class="actions">
        <button class="btn ghost" id="redo">↺ Refaire des exercices</button>
        <button class="btn ghost" id="method">Revoir la méthode</button>
        <a class="btn ghost" href="#entrainer" data-pref="trainSel" data-ids="${n.id}">S'entraîner sur cette notion</a>
        <span class="spacer"></span>
        <button class="btn big" id="next">${lastNotion ? 'Terminer' : 'Notion suivante →'}</button></div>`, { title: 'Bilan' });
    $('#redo').addEventListener('click', () => { L.exs = []; L.phase = 3; render(); });
    $('#method').addEventListener('click', () => goPhase(1));
    $('#next').addEventListener('click', () => {
      if (lastNotion) { location.hash = '#accueil'; return; }
      L.i++; L.phase = 0; L.exs = []; L.model = null; L.pstep = 0; L.mstep = 0; render();
    });
  }

  mount({ destroy: () => L.ctl?.destroy?.() });
  render();
}

// ───────────────────────────── Réviser (QCM de concepts) ─────────────────────────────
function reviseSelect() {
  mount(null);
  const fromUrl = idsFromParams(params());
  const selected = fromUrl.size ? fromUrl : new Set(store.getPref('reviseSel', []).filter((id) => byId[id]));
  const cfg = { count: store.getPref('reviseCount', 10), time: store.getPref('reviseTime', 0) };
  const chip = (group, val, label, cur) => `<button type="button" class="chip" data-g="${group}" data-v="${val}" aria-pressed="${String(cur) === String(val)}">${label}</button>`;
  setView(`
    <h1>Réviser</h1>
    <p class="lead">Je révise les définitions et les règles de la leçon : c'est ce qu'il faut savoir pour comprendre et appliquer la méthode. Choisis un ou plusieurs chapitres.</p>
    ${pickerHtml(selected, 'concept')}${pickerTools()}
    <div class="panel"><h2>Mon QCM</h2>
      <div class="field"><span class="lab">Nombre de questions</span><div class="chips">${[5, 10, 15, 20].map((v) => chip('count', v, v, cfg.count)).join('')}</div><p class="vnote" id="avail"></p></div>
      <div class="field"><span class="lab">Chronomètre (par question)</span><div class="chips">${chip('time', 0, 'Sans chrono', cfg.time)}${[15, 20, 30].map((v) => chip('time', v, `${v} s`, cfg.time)).join('')}</div></div>
    </div>
    <div class="actions"><button class="btn big" id="go" disabled>C'est parti →</button></div>`, { title: 'Réviser' });
  const upd = () => {
    const n = selected.size, total = conceptTotal(orderedIds(selected));
    $('.count').textContent = n ? `${n} chapitre${n > 1 ? 's' : ''} choisi${n > 1 ? 's' : ''}` : 'Aucun chapitre choisi';
    $('#avail').textContent = n ? `${total} questions disponibles dans ta sélection.` : '';
    $('#go').disabled = !n;
    store.setPref('reviseSel', orderedIds(selected));
  };
  wirePicker(app, selected, upd);
  upd();
  $$('.chip', app).forEach((b) => b.addEventListener('click', () => {
    const g = b.dataset.g;
    cfg[g] = Number(b.dataset.v);
    $$(`.chip[data-g="${g}"]`, app).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    store.setPref('revise' + g[0].toUpperCase() + g.slice(1), cfg[g]);
  }));
  $('#go').addEventListener('click', () => runTraining(orderedIds(selected), cfg, null, { concept: true }));
}

// ───────────────────────────── S'entraîner ─────────────────────────────
function trainSelect() {
  setConjMode(store.getPref('conjMode', 'mix'));
  mount(null);
  const fromUrl = idsFromParams(params());
  const selected = fromUrl.size ? fromUrl : new Set(store.getPref('trainSel', []).filter((id) => byId[id]));
  const cfg = { count: store.getPref('trainCount', 10), level: store.getPref('trainLevel', 'adapt'), time: store.getPref('trainTime', 0), spread: 'mix', conj: store.getPref('conjMode', 'mix'), support: store.getPref('trainSupport', store.getPref('trainText', false) ? 'extrait' : 'toutes') };
  const chip = (group, val, label, cur) => `<button type="button" class="chip" data-g="${group}" data-v="${val}" aria-pressed="${String(cur) === String(val)}">${label}</button>`;
  setView(`
    <h1>S'entraîner</h1>
    <p class="lead">Choisis les notions à travailler, puis règle ta série.</p>
    ${pickerHtml(selected)}${pickerTools()}
    <div class="panel"><h2>Ma série</h2>
      <div class="field"><span class="lab">Nombre d'exercices</span><div class="chips" id="g-count">${[5, 10, 15, 20].map((v) => chip('count', v, v, cfg.count)).join('')}</div></div>
      <div class="field"><span class="lab">Difficulté</span><div class="chips" id="g-level">${chip('level', 'adapt', 'Adaptée à moi', cfg.level)}${chip('level', 1, 'Niveau 1', cfg.level)}${chip('level', 2, 'Niveau 2', cfg.level)}${chip('level', 3, 'Niveau 3', cfg.level)}${chip('level', 'mix', 'Mélangée', cfg.level)}</div></div>
      <div class="field"><span class="lab">Chronomètre (par exercice)</span><div class="chips" id="g-time">${chip('time', 0, 'Sans chrono', cfg.time)}${[15, 20, 30, 45].map((v) => chip('time', v, `${v} s`, cfg.time)).join('')}</div></div>
      ${CONJ_FIELD(chip, cfg.conj)}
      ${SUPPORT_FIELD(chip, cfg.support)}
    </div>
    <div class="actions"><button class="btn big" id="go" disabled>C'est parti →</button></div>`, { title: "S'entraîner" });
  const upd = () => {
    const n = selected.size;
    $('.count').textContent = n ? `${n} notion${n > 1 ? 's' : ''} choisie${n > 1 ? 's' : ''}` : 'Aucune notion choisie';
    $('#go').disabled = !n;
    store.setPref('trainSel', orderedIds(selected));
    supNote();
  };
  const supNote = () => { const el = $('#supnote'); if (el) el.textContent = supportNoteText(orderedIds(selected), cfg.support, bandsOf); };
  wirePicker(app, selected, upd);
  upd();
  $$('.chip', app).forEach((b) => b.addEventListener('click', () => {
    const g = b.dataset.g, raw = b.dataset.v;
    cfg[g] = g === 'conj' || g === 'support' || raw === 'adapt' || raw === 'mix' ? raw : Number(raw);
    $$(`.chip[data-g="${g}"]`, app).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    if (g === 'conj') { store.setPref('conjMode', raw); setConjMode(raw); }
    else if (g === 'support') { store.setPref('trainSupport', raw); supNote(); }
    else store.setPref('train' + g[0].toUpperCase() + g.slice(1), cfg[g]);
  }));
  $('#go').addEventListener('click', () => runTraining(orderedIds(selected), cfg));
}

function runTraining(ids, cfg, presetItems = null, opts = {}) {
  const concept = !!opts.concept, viewTitle = concept ? 'Réviser' : "S'entraîner";
  if (!concept) setSupport(cfg.support || 'toutes');
  const items = presetItems || (concept ? buildConceptSet({ ids, count: cfg.count }) : buildSession({ ids, count: cfg.count, level: cfg.level }));
  const T = { i: 0, results: [], ctl: null };
  mount({ destroy: () => T.ctl?.destroy?.() });

  function next() {
    if (T.i >= items.length) return bilan();
    const ex = items[T.i];
    setView(`<div class="prog"><span class="tag">${T.i + 1} / ${items.length}</span><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${items.length}" aria-valuenow="${T.i}"><i style="width:${(T.i / items.length) * 100}%"></i></div><span class="tag">${notionLabel(ex.notion).split(' · ')[0]}${concept ? '' : ` · niveau ${ex.level}`}</span></div><div id="exo"></div>`, { title: viewTitle });
    T.ctl = mountExercise($('#exo'), ex, {
      attempts: 1, timeLimit: cfg.time, nextLabel: T.i === items.length - 1 ? 'Voir mon bilan →' : 'Suivant →',
      onDone: (r) => { T.results.push({ ex, ...r }); (concept ? store.recordConcept : store.recordResult)(ex.notion, r.ok); T.i++; next(); },
    });
  }

  function bilan() {
    const ok = T.results.filter((r) => r.ok).length, total = T.results.length;
    const per = {};
    for (const r of T.results) { const p = (per[r.ex.notion] ??= { ok: 0, n: 0, ms: 0 }); p.n++; p.ok += r.ok ? 1 : 0; p.ms += r.ms; }
    if (!concept) for (const [id, p] of Object.entries(per)) store.adjustLevel(id, p.ok, p.n);
    const avg = T.results.reduce((a, r) => a + r.ms, 0) / total / 1000;
    const wrong = T.results.filter((r) => !r.ok);
    setView(`<h1>${concept ? 'Bilan de mes révisions' : 'Bilan de ma série'}</h1>
      <p class="score">${ok} / ${total}</p>${stars(ok / total)}
      <p class="lead">${ok === total ? 'Sans faute, bravo !' : ok / total >= 0.7 ? 'Très bon travail !' : 'Continue, chaque série te rend plus fort.'} Temps moyen : ${avg.toFixed(1).replace('.', ',')} s par ${concept ? 'question' : 'exercice'}.</p>
      <div class="panel"><h2>Par notion</h2><table class="table"><thead><tr><th>Notion</th><th>Réussite</th><th></th></tr></thead><tbody>
      ${Object.entries(per).map(([id, p]) => `<tr><td>${notionLabel(id)}</td><td>${p.ok} / ${p.n}</td><td><span class="minibar"><i style="width:${(p.ok / p.n) * 100}%"></i></span></td></tr>`).join('')}</tbody></table></div>
      ${wrong.length ? `<h2>À revoir (${wrong.length})</h2><div class="errlist">${wrong.map((r) => `<details><summary>${stripHtml(r.ex.qPlain ?? r.ex.q)} → ${stripHtml(r.ex.answerHtml)}</summary>${solutionHtml(r.ex, { title: r.ex.concept ? 'À retenir' : 'La méthode' })}</details>`).join('')}</div>` : ''}
      <div class="actions">
        ${wrong.length ? '<button class="btn ghost" id="redo-wrong">↺ Refaire mes erreurs</button>' : ''}
        <button class="btn ghost" id="again">${concept ? 'Un nouveau QCM' : 'Une nouvelle série'}</button>
        <a class="btn ghost" href="#apprendre" data-pref="learnSel" data-ids="${[...new Set(wrong.map((r) => r.ex.notion))].join(',') || ids.join(',')}">Revoir la leçon</a>
        <span class="spacer"></span><a class="btn big" href="#accueil">Terminer</a></div>`, { title: 'Bilan' });
    $('#again').addEventListener('click', () => runTraining(ids, cfg, null, opts));
    $('#redo-wrong')?.addEventListener('click', () => runTraining(ids, cfg, wrong.map((r) => regen(r.ex)), opts));
  }
  next();
}

// Les erreurs sont refaites avec une nouvelle phrase, même notion, même niveau.
const regen = (ex) => (ex.concept ? buildConcept(ex.notion, Number(ex.key.split('|')[2])) : makeExercise(ex.notion, ex.level, Math.random, { brut: !!ex.brut }));

// ───────────────────────────── Routeur ─────────────────────────────
// Depuis l'accueil « Je révise, je mémorise » (voir hub.js) : liste des chapitres, démarrage direct, fin signalée.
function hubRoute(path) {
  if (path === 'catalogue') { hubCatalogue(NOTIONS.filter((n) => n.ready)); return true; }
  if (path === '' || path === 'accueil') { mount(null); setView(hubDoneHtml(), { title: 'Terminé' }); hubSend('fini'); return true; }
  const p = params(), ids = orderedIds(idsFromParams(p)), q = Number(p.get('q')) || 8;
  if (!p.has('auto') || !ids.length) return false;
  if (path === 'apprendre') startLearn(ids);
  else if (path === 'reviser') runTraining(ids, { count: q, time: 0 }, null, { concept: true });
  else if (path === 'entrainer') runTraining(ids, { count: q, level: 'adapt', time: 0, spread: 'mix', conj: 'mix', support: 'toutes' });
  else return false;
  return true;
}

function route() {
  const path = location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '');
  if (HUB && hubRoute(path)) return;
  $$('#nav a').forEach((a) => (a.dataset.r === path ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  document.body.classList.remove('tni-play');
  if (path === 'apprendre') learnSelect();
  else if (path === 'reviser') reviseSelect();
  else if (path === 'entrainer') trainSelect();
  else if (path === 'classe') mountClassSetup({ setView, mount, params: params() });
  else if (path === 'prof') mountProf({ setView, mount });
  else home();
}
window.addEventListener('hashchange', route);
// Liens internes : une notion peut être présélectionnée (data-ids), et recliquer sur la page courante la recharge.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.getAttribute('href') === '#app') { e.preventDefault(); app.focus(); return; } // lien d'évitement
  if (a.dataset.ids) store.setPref(a.dataset.pref, a.dataset.ids.split(','));
  if (a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
});
route();
