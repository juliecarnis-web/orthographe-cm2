// Espace enseignant (#prof), protégé par mot de passe : le manuel d'exercices complet (PDF), les exercices du manuel
// projetés un par un au TNI avec leur correction, et le PDF d'une sélection, prêt à imprimer (avec ou sans correction).
// Le contenu (prive/) est chiffré par `npm run chiffrer` dans public/prof/ ; il ne se lit qu'avec le mot de passe.
import { unlock, resume, lock, unlocked, readJson, readBlob, remembered } from './coffre.js';
import { esc } from './lib.js';
import * as store from './store.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = () => document.getElementById('app');
let DATA = null; // { CHAPITRES, EXERCICES } une fois déchiffré
// Numéros du manuel : 00 à 99 (chapitre = premier chiffre), puis 100 à 119 (chapitres 10 et 11 = deux premiers chiffres).
export const chapOf = (n) => (n.length === 3 ? n.slice(0, 2) : n[0]);
const MAX_N = 119; // le manuel va de 00 à 119
const NB_CHAP = 12;
const numOf = (k) => (k < 100 ? String(k).padStart(2, '0') : String(k));
const byNum = (a, b) => Number(a) - Number(b);
// Typographie française : espace insécable avant ? ! ; : et à l'intérieur des guillemets (jamais un « ? » seul en début de ligne).
export function typo(html) {
  return String(html).split(/(<[^>]*>)/).map((t) => (t.startsWith('<') ? t : t.replace(/[ \u00a0]+([?!;:»])/g, '\u00a0$1').replace(/«[ \u00a0]+/g, '«\u00a0').replace(/([^\s\u00a0(«>])([?!;])(?=[\s<]|$)/g, '$1\u00a0$2'))).join('');
}

// ───────────────────────── Sélection : « 00, 13, 25 », « 20-25 », « ch1 » (= chapitre 1 entier) ─────────────────────────
export function parseSelection(text, all) {
  const nums = all.map((e) => e.n), out = [], unknown = [], later = [];
  const add = (n) => {
    if (nums.includes(n)) { if (!out.includes(n)) out.push(n); }
    else if (Number(n) <= MAX_N) { if (!later.includes(n)) later.push(n); }
    else if (!unknown.includes(n)) unknown.push(n);
  };
  for (const raw of String(text).split(/[\s,;]+/).filter(Boolean)) {
    const r = raw.match(/^(\d{1,3})\s*[-–à]\s*(\d{1,3})$/);
    if (r) { const a = Number(r[1]), b = Number(r[2]); for (let k = Math.min(a, b); k <= Math.max(a, b); k++) add(numOf(k)); continue; }
    if (/^ch?\d{1,2}$/i.test(raw)) {
      const c = String(Number(raw.replace(/\D/g, ''))); const inChap = nums.filter((n) => chapOf(n) === c);
      if (inChap.length) inChap.forEach(add); else if (Number(c) < NB_CHAP) later.push(`chapitre ${c}`); else unknown.push(`chapitre ${c}`);
      continue;
    }
    if (/^\d{1,3}$/.test(raw)) add(numOf(Number(raw))); else unknown.push(raw);
  }
  return { list: out, unknown, later };
}

// ───────────────────────── Rendu commun (TNI et impression) ─────────────────────────
const chap = (ex) => DATA.CHAPITRES[chapOf(ex.n)];
const chapLabel = (ex) => `Chapitre ${chapOf(ex.n)} · ${chap(ex).titre}`;
function supportHtml(ex, { print = false } = {}) {
  // Bande dessinée absente de l'aperçu publié (œuvre protégée) : elle n'existe que sur votre site, chiffrée.
  const img = ex.img ? `<figure class="pimg${ex.bd ? ' pbd' : ''}"><img src="${ex.img}" alt="${ex.bd ? 'Bande dessinée' : 'Illustrations'} de l’exercice ${ex.n}"></figure>`
    : ex.bdOmis ? '<p class="pomis">La bande dessinée de cet exercice n’est pas incluse dans l’aperçu de claude.ai (œuvre protégée). Elle s’affiche sur votre site, après le mot de passe.</p>' : '';
  const txt = ex.texte ? `<div class="ptexte${print ? ' xtexte' : ''}">${ex.texte}</div>` : '';
  return `${ex.banner ? `<img class="pban" src="${ex.banner}" alt="${esc(ex.titre || '')}">` : ex.titre ? `<p class="ptitre">${esc(ex.titre)}</p>` : ''}
    ${txt}${img}`;
}
const corrList = (ex) => `<ol class="xcl${ex.items.length === 1 ? ' single' : ''}">${ex.items.map((it) => `<li><span class="xq">${typo(it.q)}</span><span class="xc">${typo(it.c)}</span></li>`).join('')}</ol>${ex.note ? `<p class="xnote">${typo(ex.note)}</p>` : ''}`;

// ───────────────────────── Écran principal ─────────────────────────
export async function mountProf(ctx) {
  ctx.mount(null);
  if (!unlocked()) await resume();
  if (!unlocked()) return loginView(ctx);
  if (!DATA) {
    ctx.setView('<h1>Espace enseignant</h1><p class="lead">Ouverture du coffre…</p>', { title: 'Espace enseignant' });
    try { DATA = await readJson('exos.bin'); } catch { lock(); return loginView(ctx, 'Le contenu n’a pas pu être ouvert. Relancez « npm run chiffrer », puis reconnectez-vous.'); }
  }
  homeView(ctx);
}

function loginView(ctx, msg = '') {
  ctx.setView(`<h1>Espace enseignant <span aria-hidden="true">🔒</span></h1>
    <p class="lead">Le manuel d’exercices, les exercices à projeter avec leur correction, et vos fiches à imprimer.</p>
    <form class="panel plogin" id="plogin" autocomplete="on">
      <input type="text" name="username" value="enseignant" autocomplete="username" hidden>
      <label class="lab" for="pw">Mot de passe</label>
      <div class="pwrow"><input id="pw" name="password" type="password" autocomplete="current-password" required minlength="1" autocapitalize="off" autocorrect="off" spellcheck="false">
        <button type="button" class="btn ghost pweye" id="pweye" aria-pressed="false" aria-label="Afficher le mot de passe" title="Afficher le mot de passe">👁</button></div>
      <p class="xmsg" id="pcaps" hidden>⇪ La touche Verr. Maj (majuscules) est activée.</p>
      <label class="premember"><input type="checkbox" id="premember"> Rester connectée sur cet ordinateur <span class="vnote">(pas sur un ordinateur partagé)</span></label>
      <div class="actions"><button class="btn big" type="submit" id="pgo">Ouvrir</button></div>
      <p class="vnote" id="pmsg" role="alert">${msg}</p>
      <p class="vnote">Le contenu est chiffré : sans le mot de passe, il est illisible, même pour qui connaît l’adresse des fichiers. Sans « Rester connectée », le mot de passe est oublié quand vous fermez l’onglet.</p>
    </form>`, { title: 'Espace enseignant' });
  $('#pw').focus();
  $('#pweye').addEventListener('click', () => {
    const show = $('#pw').type === 'password';
    $('#pw').type = show ? 'text' : 'password';
    $('#pweye').setAttribute('aria-pressed', String(show));
    $('#pweye').setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
    $('#pw').focus();
  });
  const caps = (e) => { if (e.getModifierState) $('#pcaps').hidden = !e.getModifierState('CapsLock'); };
  $('#pw').addEventListener('keydown', caps);
  $('#pw').addEventListener('keyup', caps);
  $('#plogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const b = $('#pgo'); b.disabled = true; $('#pmsg').textContent = 'Vérification…';
    try {
      if (await unlock($('#pw').value, $('#premember').checked)) { $('#pw').value = ''; return mountProf(ctx); }
      $('#pmsg').textContent = `Mot de passe incorrect (${[...$('#pw').value].length} caractères tapés). Vérifiez avec 👁, puis réessayez.`;
    } catch (err) {
      $('#pmsg').textContent = err.message === 'absent' ? 'L’espace enseignant n’est pas encore créé sur ce site : lancez « npm run chiffrer » sur votre ordinateur, puis publiez (voir README).' : 'Ouverture impossible (connexion ?). Réessayez.';
    }
    b.disabled = false; $('#pw').select();
  });
}

function homeView(ctx) {
  ctx.mount(null);
  const all = DATA.EXERCICES;
  const cfg = { sel: [], order: 'sel', layout: 'suite', lines: true, corr: false, ...store.getPref('profCfg', {}) };
  cfg.sel = cfg.sel.filter((n) => all.some((e) => e.n === n));
  const save = () => store.setPref('profCfg', cfg);
  const chaps = Object.keys(DATA.CHAPITRES);
  const ordered = () => (cfg.order === 'num' ? [...cfg.sel].sort(byNum) : cfg.sel);
  const manuelOk = globalThis.__PROF ? !!globalThis.__PROF['manuel.bin'] : true;

  ctx.setView(`<h1>Espace enseignant</h1>
    <div class="actions ptop"><span class="vnote">${all.length} exercices du manuel avec leur correction.</span><span class="spacer"></span>${remembered() ? '<span class="vnote">Connectée sur cet ordinateur.</span>' : ''}<button class="btn ghost" id="plock" title="Verrouiller (et oublier le mot de passe sur cet ordinateur)">🔒 Verrouiller</button></div>
    <section class="panel"><h2>Le manuel d’exercices</h2>
      ${manuelOk ? `<p>Le manuel complet, en PDF.</p><div class="actions"><button class="btn" id="pman">📖 Ouvrir dans un nouvel onglet</button><button class="btn ghost" id="pdl">⬇ Télécharger</button><span class="vnote" id="pmanmsg" aria-live="polite"></span></div>`
        : '<p class="vnote">Le manuel complet n’est pas inclus dans l’aperçu (fichier trop lourd) ; il est bien disponible sur le site.</p>'}
    </section>
    <section class="panel"><h2>Choisir des exercices</h2>
      <p class="vnote">Tapez des numéros, des plages ou des chapitres : « 00, 13, 25 », « 20-25 », « ch1 ». Ou cliquez dans la liste.</p>
      <form class="psel" id="psel"><label class="sr-only" for="pnums">Numéros des exercices</label><input id="pnums" placeholder="00, 13, 25" autocomplete="off"><button class="btn" type="submit">Ajouter</button><span class="vnote" id="punk" aria-live="polite"></span></form>
      <div class="pchaps">${chaps.map((c) => { const exs = all.filter((e) => chapOf(e.n) === c); return `<div class="pchap"><div class="pchap-h"><b>Chapitre ${c}</b> ${esc(DATA.CHAPITRES[c].titre)}
        ${exs.length ? `<button type="button" class="chip" data-chap="${c}">Tout le chapitre</button>` : '<span class="vnote">(bientôt)</span>'}</div>
        ${exs.length ? `<div class="chips">${exs.map((e) => `<button type="button" class="chip pex" data-n="${e.n}" aria-pressed="false" title="${esc(e.titre || DATA.CHAPITRES[c].titre)}"><b>${e.n}</b>${e.titre ? ` ${esc(e.titre)}` : ''}</button>`).join('')}</div>` : ''}</div>`; }).join('')}</div>
    </section>
    <section class="panel" aria-labelledby="pcart-h"><h2 id="pcart-h">Ma sélection</h2>
      <ol class="pcart" id="pcart"></ol>
      <div class="field"><span class="lab">Ordre</span><div class="chips"><button type="button" class="chip" data-g="order" data-v="sel">Ordre de ma sélection</button><button type="button" class="chip" data-g="order" data-v="num">Ordre des numéros</button></div></div>
      <div class="actions"><button class="btn big" id="pplay">▶ Projeter au TNI</button><button class="btn ghost" id="pprint">🖨 Préparer le PDF</button><button class="btn ghost" id="pclear">Tout retirer</button></div>
    </section>`, { title: 'Espace enseignant' });

  function refresh() {
    $$('.pex').forEach((b) => b.setAttribute('aria-pressed', String(cfg.sel.includes(b.dataset.n))));
    $$('[data-g="order"]').forEach((b) => b.setAttribute('aria-pressed', String(cfg.order === b.dataset.v)));
    const list = ordered();
    $('#pcart').innerHTML = list.length ? list.map((n) => { const e = all.find((x) => x.n === n); return `<li><b>${n}</b> <span>${esc(e.titre ? `${e.titre} · ` : '')}${esc(chap(e).titre)}</span> <button type="button" class="pdel" data-del="${n}" aria-label="Retirer l’exercice ${n}">✕</button></li>`; }).join('') : '<li class="vnote">Aucun exercice choisi.</li>';
    $$('#pcart [data-del]').forEach((b) => b.addEventListener('click', () => { cfg.sel = cfg.sel.filter((x) => x !== b.dataset.del); save(); refresh(); }));
    $('#pplay').disabled = $('#pprint').disabled = !list.length;
  }
  $('#psel').addEventListener('submit', (e) => {
    e.preventDefault();
    const { list, unknown, later } = parseSelection($('#pnums').value, all);
    list.forEach((n) => { if (!cfg.sel.includes(n)) cfg.sel.push(n); });
    const msg = [];
    if (list.length) msg.push(`${list.length} ajouté${list.length > 1 ? 's' : ''}.`);
    if (later.length) msg.push(`Pas encore dans l’espace : ${later.join(', ')}.`);
    if (unknown.length) msg.push(`Numéro inconnu : ${unknown.join(', ')} (le manuel va de 00 à 119).`);
    $('#punk').textContent = msg.join(' ');
    $('#pnums').value = ''; save(); refresh();
  });
  $$('.pex').forEach((b) => b.addEventListener('click', () => { const n = b.dataset.n; cfg.sel = cfg.sel.includes(n) ? cfg.sel.filter((x) => x !== n) : [...cfg.sel, n]; save(); refresh(); }));
  $$('[data-chap]').forEach((b) => b.addEventListener('click', () => { const ns = all.filter((e) => chapOf(e.n) === b.dataset.chap).map((e) => e.n); const allIn = ns.every((n) => cfg.sel.includes(n)); cfg.sel = allIn ? cfg.sel.filter((n) => !ns.includes(n)) : [...cfg.sel, ...ns.filter((n) => !cfg.sel.includes(n))]; save(); refresh(); }));
  $$('[data-g="order"]').forEach((b) => b.addEventListener('click', () => { cfg.order = b.dataset.v; save(); refresh(); }));
  $('#pclear').addEventListener('click', () => { cfg.sel = []; save(); refresh(); });
  $('#plock').addEventListener('click', () => { lock(); DATA = null; location.hash = '#accueil'; });
  $('#pplay').addEventListener('click', () => play(ctx, ordered().map((n) => all.find((e) => e.n === n))));
  $('#pprint').addEventListener('click', () => printView(ctx, ordered().map((n) => all.find((e) => e.n === n)), cfg, save));
  const manual = async (download) => {
    const w = download ? null : window.open('', '_blank');
    $('#pmanmsg').textContent = 'Ouverture…';
    try {
      const url = URL.createObjectURL(await readBlob('manuel.bin', 'application/pdf'));
      if (download) { const a = Object.assign(document.createElement('a'), { href: url, download: 'Manuel-exercices-Orthographe-CM2.pdf' }); document.body.append(a); a.click(); a.remove(); }
      else if (w) w.location = url; else location.href = url;
      $('#pmanmsg').textContent = '';
      setTimeout(() => URL.revokeObjectURL(url), 120000);
    } catch { w?.close(); $('#pmanmsg').textContent = 'Le manuel n’a pas pu être ouvert.'; }
  };
  $('#pman')?.addEventListener('click', () => manual(false));
  $('#pdl')?.addEventListener('click', () => manual(true));
  refresh();
}

// ───────────────────────── Projection au TNI ─────────────────────────
function play(ctx, list) {
  const S = { i: 0, shown: 0, corr: false };
  function draw() {
    const ex = list[S.i], n = ex.items.length, last = S.i === list.length - 1, allShown = S.shown >= n;
    // Réponse courte (détective…) : sur la même ligne que la question, dans la couleur du personnage.
    const qs = ex.items.map((it, k) => (k >= S.shown ? '' : `<li class="${it.r ? 'pinl' : ''}"><span class="pqq">${typo(it.q)}</span>${S.corr ? `<span class="pcorr"${it.r ? ` data-r="${it.r}"` : ''}>${typo(it.c)}</span>` : ''}</li>`)).join('');
    app().innerHTML = `<div class="flash pplay">
      <div class="ftop"><span class="logo" aria-hidden="true"></span><span class="fnotion"><b aria-hidden="true">${ex.n}</b>${esc(chapLabel(ex))}</span><span class="fcount">${S.i + 1} / ${list.length}</span></div>
      <main class="pmain${ex.texte || ex.img ? '' : ' solo'}">
        <section class="pdocs${S.corr ? ' corr' : ''}"><div class="psup">${supportHtml(ex)}</div></section>
        <section class="pq${S.corr ? ' corrq' : ''}" aria-live="polite"><div class="pqin"><p class="pconsigne">${typo(chap(ex).consigne)}</p>
          ${S.shown ? `<ol class="pql${n === 1 ? ' single' : ''}">${qs}</ol>` : `<p class="vnote">Espace : afficher la première question (${n} question${n > 1 ? 's' : ''}).</p>`}
          ${S.corr && ex.note ? `<p class="pnote">${typo(ex.note)}</p>` : ''}</div></section>
      </main>
      <footer class="fctrl">
        <button class="btn ghost" data-a="prev" ${S.i === 0 ? 'disabled' : ''} title="Exercice précédent (←)">◀</button>
        <button class="btn ghost" data-a="all" ${allShown ? 'disabled' : ''} title="Toutes les questions (A)">Tout afficher</button>
        <button class="btn go" data-a="primary">${allShown ? (last ? 'Terminer' : 'Exercice suivant →') : `Question ${S.shown + 1} / ${n}`} <kbd>Espace</kbd></button>
        <button class="btn ghost" data-a="corr" aria-pressed="${S.corr}" title="Correction (C)">${S.corr ? 'Masquer la correction' : '✔ Correction'}</button>
        <button class="btn ghost" data-a="next" ${last ? 'disabled' : ''} title="Exercice suivant (→)">▶</button>
        <button class="btn ghost" data-a="fs" title="Plein écran (F)">⛶</button>
        <button class="btn ghost" data-a="quit" title="Quitter (Échap)">✕ Quitter</button>
      </footer></div>`;
    $$('.fctrl [data-a]').forEach((b) => b.addEventListener('click', () => act(b.dataset.a)));
    $$('.pmain img').forEach((im) => { if (!im.complete) im.addEventListener('load', fit, { once: true }); });
    fit(); requestAnimationFrame(() => setTimeout(fit, 60));
  }
  // Pas de défilement au TNI : images, puis taille du texte (jamais sous 16 px) ajustées à l'écran, dans chaque colonne.
  // Sur un petit écran, la colonne des questions s'élargit, puis défile si le texte ne tient toujours pas.
  function fit() {
    const m = $('.pmain'); if (!m) return;
    if (innerWidth < 700) return;
    if (m.classList.contains('solo')) { fitText($('.pq'), $('.pqin'), '--pz', 2.2); return; }
    // On essaie plusieurs partages de la largeur entre le texte et les questions ; on garde le premier où tout tient.
    // Sinon (petit écran), on garde celui qui déborde le moins : la colonne des questions défile, le texte ne descend pas sous 16 px.
    let best = null;
    for (const sp of [57, 50, 63, 44, 68, 38]) {
      m.style.gridTemplateColumns = `minmax(0, ${sp}fr) minmax(0, ${100 - sp}fr)`;
      const over = fitAll();
      if (!over) return;
      if (!best || over < best.over) best = { sp, over };
    }
    m.style.gridTemplateColumns = `minmax(0, ${best.sp}fr) minmax(0, ${100 - best.sp}fr)`; fitAll();
  }
  function fitAll() {
    const d = $('.pdocs'), sup = $('.psup'), q = $('.pq'), qi = $('.pqin');
    sup.classList.remove('noban');
    fitText(d, sup, '--tz', 1.9);
    // Écran trop petit : l'image de titre (décorative) s'efface avant que le texte ne défile.
    if (d.style.overflowY === 'auto' && sup.querySelector('.pban')) { sup.classList.add('noban'); fitText(d, sup, '--tz', 1.9); }
    fitText(q, qi, '--pz', 1.6);
    return Math.max(0, d.scrollHeight - d.clientHeight) + Math.max(0, q.scrollHeight - q.clientHeight);
  }
  function fitText(box, inner, v, max) {
    box.style.overflowY = 'hidden';
    const ok = (z) => { inner.style.setProperty(v, z); return box.scrollHeight <= box.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1; };
    inner.style.setProperty(v, 1);
    const base = parseFloat(getComputedStyle(inner).fontSize) || 20;
    let a = Math.max(0.4, 16 / base), b = max;
    if (ok(b)) return;
    if (!ok(a)) { box.style.overflowY = 'auto'; return; }
    for (let k = 0; k < 10; k++) { const mid = (a + b) / 2; if (ok(mid)) a = mid; else b = mid; }
    ok(a);
  }
  function act(a) {
    const n = list[S.i].items.length;
    if (a === 'primary') { if (S.shown < n) S.shown++; else if (S.i < list.length - 1) return go(S.i + 1); else return quit(); }
    else if (a === 'all') S.shown = n;
    else if (a === 'corr') { S.corr = !S.corr; if (S.corr) S.shown = n; }
    else if (a === 'next') return go(S.i + 1);
    else if (a === 'prev') return go(S.i - 1);
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); return; }
    else if (a === 'quit') return quit();
    draw();
  }
  function go(i) { if (i < 0 || i >= list.length) return; S.i = i; S.shown = 0; S.corr = false; draw(); }
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === ' ' || k === 'Enter') { if (e.target.closest?.('button')) return; e.preventDefault(); act('primary'); }
    else if (k === 'ArrowRight') { e.preventDefault(); act('next'); }
    else if (k === 'ArrowLeft') { e.preventDefault(); act('prev'); }
    else if (k === 'c' || k === 'C') act('corr');
    else if (k === 'a' || k === 'A') act('all');
    else if (k === 'f' || k === 'F') act('fs');
    else if (k === 'Escape' && !document.fullscreenElement) quit();
  }
  let t = 0; const refit = () => { clearTimeout(t); t = setTimeout(fit, 80); };
  function cleanup() { document.removeEventListener('keydown', key); window.removeEventListener('resize', refit); document.body.classList.remove('tni-play'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  function quit() { cleanup(); homeView(ctx); }
  document.addEventListener('keydown', key);
  window.addEventListener('resize', refit);
  ctx.mount({ destroy: cleanup }); // ferme proprement l'écran précédent AVANT de passer en mode TNI
  document.body.classList.add('tni-play');
  document.title = 'Exercices du manuel · Orthographe CM2';
  draw();
}

// ───────────────────────── PDF prêt à imprimer ─────────────────────────
// L'aperçu publié sur claude.ai s'affiche dans un cadre protégé qui interdit l'impression : on le signale.
const framed = () => { try { return !!globalThis.__PROF && window.top !== window; } catch { return true; } };
const BLOCKED = '<b>L’impression est bloquée dans l’aperçu de claude.ai</b> (protection de l’aperçu). Sur votre site, ce bouton ouvre la fenêtre d’impression. Pour essayer avant de publier : dans le terminal de VS Code, <code>npm start</code>, puis ouvrez l’adresse affichée suivie de <code>#prof</code>.';
const PAGE_PX = 257 * 96 / 25.4; // hauteur utile d'une page A4 (297 mm − marges − en-tête), en pixels CSS
// Lignes pour recopier : environ deux par phrase (un texte du chapitre 2 : six lignes).
const linesFor = (ex) => (chapOf(ex.n) === '2' ? 6 : Math.min(10, ex.items.length * 2));
// ───── Banque d'exercices (BEX) : A4 paysage, un exercice par page, correction au verso en cursive bleue sur papier Seyès
const MM = 96 / 25.4; // pixels CSS par millimètre
const SEYES = { w: 277, h: 170, big: 8, small: 2, marge: 24, margeMax: 32 }; // zone Seyès du verso (mm), au zoom ×1
// Agrandissement adaptatif du verso : le cahier entier est agrandi (carreaux, écriture, traits, marge). Pour chaque fiche,
// on garde le plus grand cran pour lequel la correction tient sur le verso, en une seule page.
export const ZOOMS = [4, 3.5, 3, 2.5, 2, 1.75, 1.5, 1.25, 1];
const margeOf = (z) => Math.min(SEYES.marge * z, SEYES.margeMax);
// Papier Seyès dessiné en SVG (et non en image de fond) : il s'imprime même quand le navigateur n'imprime pas les fonds
// (Safari par défaut), avec des traits pleins, sans transparence. Au zoom z, tout est multiplié par z (traits : ×2,5 au plus).
function seyesSvg(z = 1) {
  const { w, h } = SEYES, big = SEYES.big * z, small = SEYES.small * z, marge = margeOf(z), t = Math.min(z, 2.5);
  const r = (v) => Math.round(v * 1000) / 1000;
  let l = '';
  for (let k = 1; k * small < h; k++) if (k % 4) l += `<line x1="0" y1="${r(k * small)}" x2="${w}" y2="${r(k * small)}" stroke="#c6cdea" stroke-width="${r(0.12 * t)}"/>`;
  for (let x = marge + big; x < w; x += big) l += `<line x1="${r(x)}" y1="0" x2="${r(x)}" y2="${h}" stroke="#c6cdea" stroke-width="${r(0.12 * t)}"/>`;
  for (let k = 1; k * big < h; k++) l += `<line class="bmain" x1="0" y1="${r(k * big)}" x2="${w}" y2="${r(k * big)}" stroke="#7d84c4" stroke-width="${r(0.25 * t)}"/>`;
  l += `<line x1="${r(marge)}" y1="0" x2="${r(marge)}" y2="${h}" stroke="#d9403a" stroke-width="${r(0.35 * t)}"/>`;
  return `<svg class="bsvg" viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" aria-hidden="true"><rect width="${w}" height="${h}" fill="#ffffff"/>${l}</svg>`;
}
// Correction telle que l'élève l'écrit dans son cahier : la phrase juste, sans les explications pour l'enseignant.
// Au chapitre 5, la consigne demande aussi la raison : elle est écrite à la suite.
function cahierLine(ex, it) {
  let c = it.c;
  const why = c.match(/ <i>\((.*)\)<\/i>$/);
  c = c.replace(/ <i>\(.*\)<\/i>$/, '');
  if (why && chapOf(ex.n) === '5') c += ` → ${why[1].replace(/^pas de -e muet : /, 'pas de -e muet : ')}`;
  return typo(c);
}
// Titre de la leçon, écrit en rouge en première ligne comme dans le cahier : « Orthographe : titre (12) ».
export const titreCahier = (ex) => `Orthographe : ${chap(ex).titre} (${ex.n.padStart(2, '0')})`;

// Applique le zoom z à un verso (écriture, interligne, marge) — sans le SVG, redessiné une seule fois à la fin.
function setZoom(v, z) {
  const t = v.querySelector('.btext');
  v.dataset.z = String(z);
  t.style.setProperty('--z', z);
  t.style.setProperty('--zn', Math.min(z, 2));
  t.style.setProperty('--zt', Math.min(z, 2.5));
  t.style.setProperty('--marge', `${margeOf(z)}mm`);
  t.style.paddingTop = '0px';
}
// Mise en page de tous les versos, par lots : toutes les fiches essaient ×4, puis seules celles qui débordent essaient le
// cran suivant, etc. Chaque lot groupe les écritures puis les lectures du DOM. La première ligne d'écriture est posée
// sur une grande ligne (la 1re à partir de ×2, la 2e en dessous), et toutes les lignes font 8 mm × z.
function layoutVersos(root) {
  const versos = [...root.querySelectorAll('.bverso')];
  let pending = versos;
  for (const z of ZOOMS) {
    if (!pending.length) break;
    pending.forEach((v) => setZoom(v, z)); // écritures
    const probes = pending.map((v) => { const p = document.createElement('span'); p.className = 'bprobe'; v.querySelector('.btext .bline').prepend(p); return p; });
    const bases = pending.map((v, k) => probes[k].getBoundingClientRect().top - v.querySelector('.btext').getBoundingClientRect().top); // lectures
    probes.forEach((p) => p.remove());
    pending.forEach((v, k) => { // écritures
      const target = (z >= 2 ? 1 : 2) * SEYES.big * z * MM;
      v.querySelector('.btext').style.paddingTop = `${Math.max(0, target - bases[k])}px`;
    });
    const fits = pending.map((v) => { const t = v.querySelector('.btext'); return t.scrollHeight <= t.clientHeight + 1 && t.scrollWidth <= t.clientWidth + 1; }); // lectures
    pending = z === ZOOMS.at(-1) ? [] : pending.filter((_, k) => !fits[k]);
  }
  // Le papier Seyès est redessiné une fois, au zoom retenu.
  versos.forEach((v) => { const z = Number(v.dataset.z); if (v.dataset.svgz !== v.dataset.z) { v.querySelector('.bsvg').outerHTML = seyesSvg(z); v.dataset.svgz = v.dataset.z; } });
  return versos.filter((v) => { const t = v.querySelector('.btext'); return t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1; }).map((v) => `${v.dataset.c} (correction)`);
}
function fitRecto(root) {
  const over = [];
  root.querySelectorAll('.brecto').forEach((r) => {
    const box = r.querySelector('.bbody'); let z = 2.6;
    const ok = () => box.scrollHeight <= box.clientHeight + 1;
    box.style.setProperty('--bz', z);
    while (!ok() && z > 0.92) { z -= 0.05; box.style.setProperty('--bz', z.toFixed(2)); }
    if (!ok()) over.push(r.dataset.n);
  });
  return over;
}

export function printView(ctx, list, cfg, save) {
  const today = new Date().toLocaleDateString('fr-FR');
  const bex = cfg.layout === 'bex';
  if (bex) cfg.corr = true;
  const head = (sub) => `<header class="xtop"><span class="logo" aria-hidden="true"></span><div><b>Orthographe CM2</b><span>${sub}</span></div><div class="xname">Prénom : ____________________ &nbsp; Date : ____________</div></header>`;
  const exHtml = (ex) => `<article class="xex" data-n="${ex.n}">
      <header class="xh"><span class="xn">${ex.n}</span><span class="xsf">${esc(chap(ex).titre)}</span><span class="xch">Chapitre ${chapOf(ex.n)}</span></header>
      <p class="xcons">${typo(chap(ex).consigne)}</p>
      <div class="xsup">${supportHtml(ex, { print: true })}</div>
      <ol class="xql${ex.items.length === 1 ? ' single' : ''}">${ex.items.map((it) => `<li>${typo(it.q)}</li>`).join('')}</ol>
      ${cfg.lines ? `<div class="xlines" aria-hidden="true">${'<div class="xline"></div>'.repeat(linesFor(ex))}</div>` : ''}
    </article>`;
  const corrHtml = (ex) => `<article class="xex xcorr" data-c="${ex.n}"><header class="xh"><span class="xn">${ex.n}</span><span class="xsf">Correction</span><span class="xch">${esc(chap(ex).titre)}</span></header>${corrList(ex)}</article>`;
  const bexRecto = (ex) => `<section class="bsheet brecto" data-n="${ex.n}">
      <header class="btop"><span class="logo" aria-hidden="true"></span><b>Orthographe CM2</b><span class="bsub">Banque d’exercices · ${esc(chap(ex).titre)}</span><span class="bnum">${ex.n}</span></header>
      <div class="bbody"><article class="xex" data-n="${ex.n}"><p class="xcons">${typo(chap(ex).consigne)}</p>
        <ol class="xql${ex.items.length === 1 ? ' single' : ''}">${ex.items.map((it) => `<li>${typo(it.q)}</li>`).join('')}</ol>
        ${cfg.lines ? `<div class="xlines" aria-hidden="true">${'<div class="xline"></div>'.repeat(Math.min(6, linesFor(ex)))}</div>` : ''}</article></div>
    </section>`;
  const bexVerso = (ex) => `<section class="bsheet bverso xverso" data-c="${ex.n}">
      <header class="btop"><span class="bsub">Correction de l’exercice</span><span class="bnum">${ex.n}</span><span class="bch">${esc(chap(ex).titre)}</span></header>
      <div class="bseyes">${seyesSvg()}<div class="btext"><p class="bline btitre">${esc(titreCahier(ex))}</p>${ex.items.map((it, k) => `<p class="bline">${ex.items.length > 1 ? `<span class="bno">${k + 1})</span>` : ''}${cahierLine(ex, it)}</p>`).join('')}</div></div>
    </section>`;
  const body = bex
    ? list.map((ex) => bexRecto(ex) + bexVerso(ex)).join('')
    : cfg.corr
      ? list.map((ex, k) => `<section class="xsheet${k ? ' xbreak' : ''}">${head('Exercices du manuel')}${exHtml(ex)}</section><section class="xsheet xbreak xverso">${corrHtml(ex)}</section>`).join('')
      : `<section class="xsheet">${head('Exercices du manuel')}${list.map(exHtml).join('')}</section>`;
  const lay = bex ? 'bex' : cfg.corr ? 'page' : cfg.layout;
  ctx.setView(`<div class="no-print pbar">
      <h1>Aperçu avant impression</h1>
      <p class="lead">${list.length} exercice${list.length > 1 ? 's' : ''} : ${list.map((e) => e.n).join(', ')}.</p>
      <div class="field"><span class="lab">Mise en page</span><div class="chips">
        <button type="button" class="chip" data-g="layout" data-v="suite"${cfg.corr && !bex ? ' disabled' : ''}>Fiche A4 portrait : à la suite (sans couper un exercice)</button>
        <button type="button" class="chip" data-g="layout" data-v="page">Fiche A4 portrait : un exercice par page</button>
        <button type="button" class="chip" data-g="layout" data-v="bex">Banque d’exercices (BEX) : A4 paysage, correction au verso</button></div></div>
      <label class="switch"><input type="checkbox" id="xlines" ${cfg.lines ? 'checked' : ''}> Lignes pour répondre sous chaque exercice</label>
      ${bex ? '' : `<label class="switch"><input type="checkbox" id="xcorr" ${cfg.corr ? 'checked' : ''}> Ajouter la correction au verso (sur la page qui suit chaque exercice)</label>`}
      ${bex ? '<p class="vnote"><b>Banque d’exercices</b> : chaque exercice en grand sur une page A4 paysage ; au verso, la correction écrite en cursive bleue sur papier Seyès, comme dans le cahier. Imprimez en <b>recto verso, retournement sur le bord court</b>, et vérifiez que l’orientation choisie est « Paysage ».</p><p class="xmsg" id="xover" hidden></p>'
        : cfg.corr ? '<p class="vnote">Imprimez en <b>recto verso</b> : chaque exercice est au recto, sa correction au verso, invisible pendant la passation.</p><p class="xmsg" id="xover" hidden></p>' : ''}
      <div class="actions"><button class="btn big" id="xprint">🖨 Imprimer / Enregistrer en PDF</button><button class="btn ghost" id="xback">← Retour</button></div>
      <p class="vnote">Dans la fenêtre d’impression, choisissez « Enregistrer au format PDF » comme imprimante pour obtenir le fichier.</p>
      <p class="xmsg" id="xmsg" role="alert"${framed() ? '' : ' hidden'}>${framed() ? BLOCKED : ''}</p>
    </div>
    <div class="xpaper ${bex ? 'bex' : cfg.corr || cfg.layout === 'page' ? 'perpage' : ''}" id="xpaper">${body}${bex ? '' : `<p class="xfoot">Orthographe CM2 · ${today}</p>`}</div>`, { title: 'Impression' });
  ctx.mount(null);
  document.body.classList.add('printing');
  document.body.classList.toggle('print-bex', bex);
  // Orientation de la page : paysage pour la banque d'exercices, portrait sinon.
  let ps = document.getElementById('xpagesize');
  if (!ps) { ps = document.createElement('style'); ps.id = 'xpagesize'; document.head.append(ps); }
  ps.textContent = bex ? '@page { size: A4 landscape; margin: 0; }' : '@page { size: A4 portrait; margin: 10mm 10mm 12mm; }';
  const re = () => printView(ctx, list, cfg, save);
  $$('[data-g="layout"]').forEach((b) => { b.setAttribute('aria-pressed', String(lay === b.dataset.v)); b.addEventListener('click', () => { if (cfg.layout === 'bex' && b.dataset.v !== 'bex') cfg.corr = false; cfg.layout = b.dataset.v; save(); re(); }); });
  $('#xlines').addEventListener('change', (e) => { cfg.lines = e.target.checked; save(); re(); });
  $('#xcorr')?.addEventListener('change', (e) => { cfg.corr = e.target.checked; save(); re(); });
  const paper = $('#xpaper');
  // Logo en image (et non en fond CSS) : il s'imprime aussi quand le navigateur n'imprime pas les fonds (Safari par défaut).
  paper.querySelectorAll('.logo').forEach((el) => {
    const m = getComputedStyle(el).backgroundImage.match(/url\(["']?(.*?)["']?\)$/);
    if (m) el.outerHTML = `<img class="logo-img" src="${m[1]}" alt="">`;
  });
  if (bex) {
    const layout = () => {
      paper.style.zoom = '';
      const over = [...fitRecto(paper), ...layoutVersos(paper)];
      const m = $('#xover');
      if (m) { m.hidden = !over.length; m.innerHTML = over.length ? `Attention : l’exercice ${over.join(', ')} dépasse une page (le verso ne serait plus en face). Décochez les lignes ou imprimez-le à part.` : ''; }
      // À l'écran seulement : les pages paysage sont réduites pour tenir dans la fenêtre.
      const w = 297 * MM + 24; paper.style.zoom = innerWidth < w ? String(Math.max(0.3, (innerWidth - 24) / w)) : '';
    };
    layout();
    // La cursive change la largeur du texte : on recalcule quand les polices sont prêtes.
    document.fonts?.ready.then(() => { if (document.body.contains(paper)) layout(); });
    // Une image chargée après coup ne relance que le recto, en un seul passage par image (regroupé).
    let raf = 0;
    const recto = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (!document.body.contains(paper)) return; const z = paper.style.zoom; paper.style.zoom = ''; fitRecto(paper); paper.style.zoom = z; }); };
    paper.querySelectorAll('.brecto img').forEach((im) => { if (!im.complete) im.addEventListener('load', recto, { once: true }); });
    window.addEventListener('beforeprint', () => { if (document.body.contains(paper)) { paper.style.zoom = ''; layoutVersos(paper); } });
    window.addEventListener('afterprint', () => { if (document.body.contains(paper)) layout(); });
  } else {
    // Un exercice plus haut qu'une page peut être coupé (sinon il laisserait une page presque vide).
    requestAnimationFrame(() => $$('.xex').forEach((x) => x.classList.toggle('xlong', x.scrollHeight > PAGE_PX)));
    // Recto verso : un exercice qui dépasse une page décalerait toutes les corrections suivantes. On le signale.
    if (cfg.corr) {
      requestAnimationFrame(() => {
        const over = $$('.xsheet:not(.xverso)').filter((s) => s.scrollHeight > PAGE_PX + 40).map((s) => s.querySelector('.xex')?.dataset.n).filter(Boolean);
        const m = $('#xover');
        if (m && over.length) { m.hidden = false; m.innerHTML = `Attention : l’exercice ${over.join(', ')} risque de dépasser une page (le verso ne serait plus en face). Décochez les lignes ou imprimez-le à part.`; }
      });
    }
  }
  $('#xprint').addEventListener('click', () => {
    // Certains cadres (l'aperçu de claude.ai) ignorent window.print() sans rien dire : on le détecte et on l'explique.
    let fired = false;
    const on = () => { fired = true; };
    window.addEventListener('beforeprint', on, { once: true });
    try { window.print(); } catch { /* refusé */ }
    setTimeout(() => {
      window.removeEventListener('beforeprint', on);
      if (!fired) { const m = $('#xmsg'); if (m) { m.hidden = false; m.innerHTML = BLOCKED; } }
    }, 700);
  });
  const leave = () => { document.body.classList.remove('printing', 'print-bex'); ps.textContent = ''; };
  $('#xback').addEventListener('click', () => { leave(); homeView(ctx); });
  ctx.mount({ destroy: leave });
}
