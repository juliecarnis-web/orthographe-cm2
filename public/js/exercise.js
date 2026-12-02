// Composant « un exercice » : énoncé, saisie, vérification, feedback ciblé, méthode, chrono.
import { check } from './gen/index.js';
import { solutionHtml, letter } from './ui.js';
import { context } from './textes.js';
import { esc } from './lib.js';

/** Phrase aux mots cliquables (type « pick »). */
export function pickHtml(ex, { buttons = true, show = null } = {}) {
  const P = ex.pick;
  return P.toks.map((t, k) => {
    const sp = k && t.sp ? ' ' : '';
    const w = esc(t.w).replace(/'/g, '’');
    if (!t.word) return `${sp}<span class="punct">${w}</span>`;
    const bold = (P.bold.includes(k) ? ' vb' : '') + (k && !t.sp && P.toks[k - 1].word ? ' glue' : '') + (/'$/.test(t.w) ? ' elid' : '');
    if (show) return `${sp}<span class="tok${bold}${show.has(k) ? ' good' : ''}">${w}</span>`;
    return buttons ? `${sp}<button type="button" class="tok${bold}" data-k="${k}" aria-pressed="false">${w}</button>` : `${sp}<span class="${bold.trim()}">${w}</span>`;
  }).join('');
}

/** Bandeau « Dans le texte » : phrases voisines (option « Avec le texte »). */
export function contextHtml(ex) {
  const c = ex.sid && context(ex.sid, ex.extract === 'context' ? 4 : 2);
  if (!c || (!c.prev && !c.next)) return '';
  return `<div class="ctx"><span class="lab">${ex.extract ? 'Lis l’extrait' : 'Dans le texte'} · ${esc(c.title)}</span>${c.prev ? esc(c.prev) + ' ' : ''}<span class="now" title="phrase de l’exercice">[…]</span>${c.next ? ' ' + esc(c.next) : ''}</div>`;
}
const offNote = (ex) => (ex.offSupport ? '<p class="vnote offs">Pas assez de phrases de cette longueur pour cet exercice : voici la plus proche.</p>' : '');

/**
 * opts : { attempts = 1, timeLimit = 0 (s), hintBtn = false, nextLabel = 'Suivant →', onDone(result) }
 * result : { ok, tries, ms, timedOut, response }
 * Retourne { destroy() }.
 */
export function mountExercise(root, ex, opts = {}) {
  const { attempts = 1, timeLimit = 0, hintBtn = false, nextLabel = 'Suivant →', onDone = () => {}, withText = false } = opts;
  const t0 = Date.now();
  let tries = 0, finished = false, timer = null, keyHandler = null, lastResponse = null, result = null;
  const selected = new Set();

  const body = (() => {
    if (ex.kind === 'table') {
      return `<form class="ex-form tab" novalidate><table class="cjgrid in"><caption>${esc(ex.cap)}</caption><tbody>${ex.rows.map((r, k) => `<tr><th scope="row"><label for="c${k}">${esc(r.label)}</label></th><td><input id="c${k}" data-r="${k}" class="ex-input cell" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><span class="fix"></span></td></tr>`).join('')}</tbody></table>
        <button class="btn big" type="submit">Valider</button></form>`;
    }
    if (ex.kind === 'input') {
      return `<form class="ex-form" novalidate>
        <label class="sr-only" for="ans">Ta réponse</label>
        <input id="ans" class="ex-input${ex.long ? ' word' : ''}" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${ex.inputHint || 'ta réponse'}">
        <button class="btn big" type="submit">Valider</button></form>`;
    }
    if (ex.kind === 'pick') return '<div class="ex-form" style="margin-top:4px"><button type="button" class="btn big" data-validate>Valider</button><span class="vnote">Clique sur les mots, puis valide. Reclique sur un mot pour l\'enlever.</span></div>';
    const letters = ex.kind === 'choice' && ex.choices.length > 2;
    const items = ex.choices.map((c, i) => `<button type="button" class="choice" data-i="${i}" aria-pressed="false">${letters ? `<span class="lt" aria-hidden="true">${letter(i)}</span>` : ''}<span>${c}</span></button>`).join('');
    return `<div class="choices${ex.concept || ex.stack ? " stack" : ""}" role="group" aria-label="Réponses possibles">${items}</div>${ex.kind === 'multi' ? '<div class="ex-form" style="margin-top:14px"><button type="button" class="btn big" data-validate>Valider</button><span class="vnote">Tu peux choisir plusieurs réponses (ou aucune s\'il n\'y en a pas).</span></div>' : ''}`;
  })();

  root.innerHTML = `<div class="ex">
    <p class="ex-instr">${ex.instr}</p>
    ${withText || ex.extract === 'context' ? contextHtml(ex) : ''}${offNote(ex)}
    ${(ex.q || ex.kind === 'pick') && (ex.kind !== 'table' || ex.showQ) ? `<div class="ex-q${ex.long ? ' phrase' : ''}${ex.concept ? ' concept' : ''}${ex.kind === 'pick' ? ' toks' : ''}">${ex.kind === 'pick' ? pickHtml(ex) : ex.q}</div>` : ''}
    ${ex.src ? `<p class="src">${ex.src}</p>` : ''}
    ${timeLimit ? `<div class="timer" aria-hidden="true"><i></i></div><p class="timer-txt" aria-live="off"></p>` : ''}
    ${body}
    <div class="ex-fb" aria-live="polite"></div>
    <div class="ex-sol"></div>
    <div class="ex-actions"></div></div>`;

  const q = (s) => root.querySelector(s);
  root.querySelector('.ex').__ex = ex; // accessible aux tests automatiques
  const fb = q('.ex-fb'), sol = q('.ex-sol'), actions = q('.ex-actions');
  const input = q('#ans') || q('.cell');
  const cells = [...root.querySelectorAll('.cell')];
  const setFb = (cls, html) => { fb.innerHTML = html ? `<div class="fb ${cls}">${html}</div>` : ''; };

  if (hintBtn && ex.hint) {
    actions.innerHTML = '<button type="button" class="btn ghost small" data-hint>💡 Un coup de pouce</button>';
    q('[data-hint]').addEventListener('click', (e) => {
      setFb('info', `<strong class="v">Un coup de pouce</strong>${ex.hint}`);
      e.currentTarget.disabled = true;
    });
  }
  if (input) setTimeout(() => input.focus(), 30);

  // ─── chrono ───
  if (timeLimit) {
    const bar = q('.timer'), fill = q('.timer i'), txt = q('.timer-txt');
    const end = t0 + timeLimit * 1000;
    const tick = () => {
      const left = Math.max(0, end - Date.now());
      fill.style.width = `${(left / (timeLimit * 1000)) * 100}%`;
      txt.textContent = `${Math.ceil(left / 1000)} s`;
      bar.classList.toggle('low', left < 3000);
      if (left <= 0) finish(false, true);
    };
    timer = setInterval(tick, 100);
    tick();
  }

  function lock() {
    root.querySelectorAll('button.choice, button.tok, [data-validate], .ex-form button, .ex-input').forEach((el) => { el.disabled = true; });
    root.querySelector('[data-hint]')?.setAttribute('disabled', '');
  }

  function finish(ok, timedOut = false, msg = null) {
    if (finished) return;
    finished = true;
    clearInterval(timer);
    lock();
    markChoices();
    const why = ex.concept ? `<div class="why"><b>À retenir :</b> ${ex.why}</div>` : '';
    if (ok) setFb('ok', `<strong class="v">Bravo !</strong>Bonne réponse.${why}`);
    else if (ex.kind === 'table') setFb('ko', `<strong class="v">${timedOut ? 'Temps écoulé' : 'Pas tout à fait'}</strong>${msg ? msg + '<br>' : ''}Les bonnes réponses sont écrites en vert dans le tableau.`);
    else setFb('ko', `<strong class="v">${timedOut ? 'Temps écoulé' : 'Pas tout à fait'}</strong>${msg ? msg + '<br>' : ''}La bonne réponse est <span class="ans">${ex.answerHtml}</span>${why}`);
    sol.innerHTML = ex.concept ? '' : ok
      ? '<div class="ex-actions"><button type="button" class="btn ghost small" data-show>Voir la méthode</button></div>'
      : solutionHtml(ex, { title: 'Voici la méthode' });
    sol.querySelector('[data-show]')?.addEventListener('click', () => { sol.innerHTML = solutionHtml(ex); });
    actions.innerHTML = `<button type="button" class="btn big" data-next>${nextLabel}</button>`;
    const next = q('[data-next]');
    next.addEventListener('click', go);
    next.focus({ preventScroll: true });
    setTimeout(() => {
      keyHandler = (e) => { if (e.key === 'Enter' && !e.repeat && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); go(); } };
      document.addEventListener('keydown', keyHandler);
    }, 0);
    const r = { ok, tries: Math.max(tries, 1), ms: Date.now() - t0, timedOut, response: lastResponse };
    result = r;
  }
  function go() { destroy(); onDone(result); }

  function markCells(final) {
    const res = check(ex, cells.map((c) => c.value)).cells || ex.rows.map((r, k) => !!cells[k].value && check({ ...r, kind: 'input' }, cells[k].value).ok);
    cells.forEach((c, k) => {
      const td = c.parentElement;
      td.classList.toggle('good', res[k]); td.classList.toggle('bad', !res[k]);
      if (final && !res[k]) td.querySelector('.fix').textContent = ex.rows[k].answer;
    });
    return res;
  }

  function markChoices() {
    if (ex.kind === 'table') { markCells(true); return; }
    if (ex.kind === 'input') return;
    if (ex.kind === 'pick') {
      root.querySelectorAll('button.tok').forEach((b) => {
        const k = Number(b.dataset.k), chosen = selected.has(k), good = ex.pick.correct.includes(k) || (chosen && (ex.pick.optional || []).includes(k));
        b.setAttribute('aria-pressed', 'false');
        if (good && chosen) b.classList.add('good'); else if (good) b.classList.add('miss'); else if (chosen) b.classList.add('bad');
      });
      return;
    }
    root.querySelectorAll('button.choice').forEach((b) => {
      const i = Number(b.dataset.i), good = ex.correct.includes(i), chosen = selected.has(i);
      b.setAttribute('aria-pressed', 'false');
      if (good) b.classList.add('good'); else if (chosen) b.classList.add('bad');
    });
  }

  function submit(response) {
    lastResponse = response;
    const res = check(ex, response);
    if (!res.valid) { setFb('info', res.msg); input?.focus(); return; }
    tries++;
    if (res.ok) return finish(true);
    if (tries < attempts) {
      if (ex.kind === 'table') {
        setFb('ko', `<strong class="v">Pas tout à fait, corrige les cases en rouge !</strong>${res.msg || ''}`);
        const r = markCells(false); cells[r.findIndex((x) => !x)]?.select();
        return;
      }
      setFb('ko', `<strong class="v">Pas tout à fait, essaie encore !</strong>${res.msg || 'Relis bien la consigne.'}`);
      if (input) { input.select(); input.focus(); }
      else root.querySelectorAll('button.choice').forEach((b) => {
        if (selected.has(Number(b.dataset.i)) && ex.kind === 'choice') { b.disabled = true; b.classList.add('bad'); }
      });
      if (ex.kind === 'multi') root.querySelectorAll('button.choice').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      if (ex.kind === 'pick') { root.querySelectorAll('button.tok').forEach((b) => b.setAttribute('aria-pressed', 'false')); selected.clear(); return; }
      selected.clear();
      return;
    }
    finish(false, false, res.msg);
  }

  if (ex.kind === 'table') {
    q('form').addEventListener('submit', (e) => { e.preventDefault(); submit(cells.map((c) => c.value)); });
    // Entrée passe à la case suivante tant qu'il reste des cases vides.
    cells.forEach((c, k) => c.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const nextEmpty = cells.slice(k + 1).find((x) => !x.value.trim()) || cells.find((x) => !x.value.trim());
      if (nextEmpty && nextEmpty !== c) { e.preventDefault(); nextEmpty.focus(); }
    }));
  } else if (input) q('form').addEventListener('submit', (e) => { e.preventDefault(); submit(input.value); });
  else if (ex.kind === 'pick') {
    root.querySelectorAll('button.tok').forEach((b) => b.addEventListener('click', () => {
      const k = Number(b.dataset.k);
      selected.has(k) ? selected.delete(k) : selected.add(k);
      b.setAttribute('aria-pressed', String(selected.has(k)));
    }));
    q('[data-validate]').addEventListener('click', () => submit([...selected]));
  } else if (ex.kind === 'choice') {
    root.querySelectorAll('button.choice').forEach((b) => b.addEventListener('click', () => { selected.add(Number(b.dataset.i)); submit(Number(b.dataset.i)); }));
  } else {
    root.querySelectorAll('button.choice').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.i);
      selected.has(i) ? selected.delete(i) : selected.add(i);
      b.setAttribute('aria-pressed', String(selected.has(i)));
    }));
    q('[data-validate]').addEventListener('click', () => submit([...selected]));
  }

  function destroy() {
    clearInterval(timer);
    if (keyHandler) document.removeEventListener('keydown', keyHandler);
  }
  return { destroy };
}
