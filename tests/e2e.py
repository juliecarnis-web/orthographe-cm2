#!/usr/bin/env python3
"""Tests dans un vrai navigateur (Playwright) : les 4 modes, plusieurs tailles d'écran.

    python3 tests/e2e.py            (sert le dossier public/ sur un port local)

Vérifie : aucune erreur JavaScript, aucun débordement horizontal, chaque bonne réponse acceptée,
le clavier (Tab → focus visible, Entrée), et le contraste des textes principaux.
Prérequis : pip install playwright && playwright install chromium (ou Chrome installé).
"""
import functools, http.server, os, re, shutil, socketserver, sys, threading
from collections import Counter
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
PORT = 8765
SIZES = {'mobile': (390, 844), 'portable': (1280, 800), 'tni': (1920, 1080)}
errors, checks = [], [0]


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def ok(cond, where, msg):
    checks[0] += 1
    if not cond:
        errors.append(f'{where} : {msg}')
        print('  ✗', where, msg)


# Répond à l'exercice affiché (juste, ou faux si wrong=True) en lisant l'objet exercice attaché au DOM.
ANSWER_JS = r"""
([wrong]) => {
  const root = document.querySelector('.ex'); if (!root) return 'pas d\'exercice';
  const ex = root.__ex;
  if (ex.kind === 'input') { const i = root.querySelector('#ans'); i.value = wrong ? 'zzz' : ex.answer; root.querySelector('form').requestSubmit(); return ex.kind; }
  if (ex.kind === 'table') { root.querySelectorAll('.cell').forEach((c, k) => { c.value = wrong ? 'zzz' : ex.rows[k].answer; }); root.querySelector('form').requestSubmit(); return ex.kind; }
  if (ex.kind === 'pick') {
    const ks = wrong ? [ex.pick.toks.findIndex((t, k) => t.word && !ex.pick.correct.includes(k) && !(ex.pick.optional || []).includes(k))] : ex.pick.correct;
    ks.forEach((k) => root.querySelector(`button.tok[data-k="${k}"]`).click()); root.querySelector('[data-validate]').click(); return ex.kind; }
  const i = wrong ? ex.choices.findIndex((_, j) => !ex.correct.includes(j)) : ex.correct[0];
  const b = root.querySelector(`button.choice[data-i="${i}"]`); if (b.disabled) { root.querySelector(`button.choice[data-i="${ex.correct[0]}"]`).click(); } else b.click(); return ex.kind;
}"""


def nav(page, hash_):
    """Change d'écran (même si l'adresse est déjà la bonne)."""
    page.evaluate("(h) => { location.hash = '#accueil'; setTimeout(() => { location.hash = h; }, 30); }", hash_)
    page.wait_for_timeout(150)


READY = []


def select(page, ids, scope=''):
    for nid in [f'{i:02d}' for i in range(12)]:
        if page.locator(f'{scope}.ncard[data-id="{nid}"]').count() == 0:
            continue
        on = page.locator(f'{scope}.ncard[data-id="{nid}"][aria-pressed="true"]').count() > 0
        if on != (nid in ids):
            page.click(f'{scope}.ncard[data-id="{nid}"]')


def no_overflow(page, where):
    w = page.evaluate('() => [document.documentElement.scrollWidth, window.innerWidth]')
    if w[0] > w[1] + 1:
        culprit = page.evaluate('''() => [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right) + ' ' + (e.textContent || '').slice(0, 40)).slice(-4).join(' | ')''')
        ok(False, where, f'débordement horizontal ({w[0]} px > {w[1]} px) : {culprit}')
    else:
        ok(True, where, '')


def answer_until_next(page, where, wrong=False):
    """Répond, puis clique sur « suivant » quand il apparaît."""
    kind = page.evaluate(ANSWER_JS, [wrong])
    if wrong:  # 2e essai éventuel (Apprendre : 2 essais) → bonne réponse
        if page.locator('[data-next]').count() == 0:
            page.evaluate(ANSWER_JS, [False])
    page.wait_for_selector('[data-next]', timeout=4000)
    fb = page.locator('.ex-fb .fb').first
    ok(fb.count() > 0, where, f'pas de retour après la réponse ({kind})')
    if not wrong:
        ok('ok' in (fb.get_attribute('class') or ''), where, f'bonne réponse refusée ({kind}) : {fb.inner_text()[:120]}')
    no_overflow(page, where)
    page.click('[data-next]')
    return kind


def flow_learn(page, size, nid):
    where = f'[{size}] Apprendre {nid}'
    nav(page, f'#apprendre?n={nid}')
    page.wait_for_selector('#go:not([disabled])')
    page.click('#go')
    page.wait_for_selector('.lesson')
    no_overflow(page, where + ' leçon')
    page.click('#next')
    for _ in range(4):
        no_overflow(page, where + ' méthode')
        page.click('#next')
    for _ in range(4):
        page.click('#step')
    no_overflow(page, where + ' exemple guidé')
    page.click('#next')
    kinds = set()
    for k in range(5):
        page.wait_for_selector('.ex')
        kinds.add(answer_until_next(page, f'{where} ex{k + 1}', wrong=(k == 2)))
    page.wait_for_selector('.score')
    ok(page.locator('.score').inner_text().endswith('/ 5'), where, 'bilan absent')
    return kinds


def flow_revise(page, size):
    where = f'[{size}] Réviser'
    nav(page, '#reviser')
    page.wait_for_selector('#go')
    select(page, tuple(READY))
    page.click('.chip[data-g="count"][data-v="10"]')
    page.click('#go')
    for k in range(10):
        page.wait_for_selector('.ex')
        answer_until_next(page, f'{where} q{k + 1}', wrong=(k % 4 == 1))
    page.wait_for_selector('.score')
    ok(page.locator('.why, .score').count() > 0, where, 'bilan absent')
    no_overflow(page, where + ' bilan')


def flow_train(page, size, support='toutes', brut='mix'):
    where = f'[{size}] S\'entraîner ({support}, {brut})'
    nav(page, '#entrainer')
    page.wait_for_selector('#go')
    select(page, tuple(READY))
    page.click('.chip[data-g="count"][data-v="10"]')
    page.click('.chip[data-g="level"][data-v="mix"]')
    page.click(f'.chip[data-g="support"][data-v="{support}"]')
    page.click(f'.chip[data-g="conj"][data-v="{brut}"]')
    no_overflow(page, where + ' réglages')
    page.click('#go')
    for k in range(10):
        page.wait_for_selector('.ex')
        answer_until_next(page, f'{where} ex{k + 1}', wrong=(k in (1, 6)))
    page.wait_for_selector('#redo-wrong')
    page.click('#redo-wrong')
    page.wait_for_selector('.ex')
    answer_until_next(page, f'{where} refaire')


def flow_class(page, size, mode='calcul', support='toutes'):
    where = f'[{size}] En classe ({mode}, {support})'
    nav(page, '#classe')
    page.wait_for_selector('#launch')
    select(page, tuple(READY), '#pk ')
    if page.locator(f'.chip[data-g="mode"][data-v="{mode}"]').count():
        page.click(f'.chip[data-g="mode"][data-v="{mode}"]')
    if mode != 'qcm' and page.locator(f'.chip[data-g="support"][data-v="{support}"]').count():
        page.click(f'.chip[data-g="support"][data-v="{support}"]')
    no_overflow(page, where + ' réglages')
    page.click('#launch')
    page.wait_for_selector('.flash')
    for k in range(4):
        no_overflow(page, f'{where} écran {k + 1}')
        if size == 'tni':  # le zoom doit remplir l'écran sans défilement vertical
            h = page.evaluate('() => [document.documentElement.scrollHeight, window.innerHeight]')
            ok(h[0] <= h[1] + 2, f'{where} écran {k + 1}', f'défilement vertical ({h[0]} > {h[1]})')
        page.keyboard.press('Space')
        page.wait_for_selector('.fans')
        no_overflow(page, f'{where} réponse {k + 1}')
        page.keyboard.press('ArrowRight')
    # aller à la fin
    for _ in range(30):
        if page.locator('.fend').count():
            break
        page.keyboard.press('ArrowRight')
    page.wait_for_selector('.recap', timeout=5000)
    ok(page.locator('.recap > div').count() >= 4, where, 'récapitulatif incomplet')


def keyboard_and_contrast(page, size):
    where = f'[{size}] clavier / contraste'
    nav(page, '#accueil')
    page.wait_for_selector('.modes')
    page.keyboard.press('Tab')
    page.keyboard.press('Tab')
    outline = page.evaluate('() => { const e = document.activeElement; const s = getComputedStyle(e); return [e.tagName, s.outlineStyle, s.outlineWidth, s.boxShadow]; }')
    ok(outline[0] in ('A', 'BUTTON') and (outline[1] != 'none' or outline[3] != 'none'), where, f'focus non visible {outline}')
    # contraste des textes et boutons principaux
    ratios = page.evaluate(r"""() => {
      const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number); const v = m.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const bgOf = (e) => { while (e) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; e = e.parentElement; } return 'rgb(255,255,255)'; };
      return [...document.querySelectorAll('h1, h2, p, .btn, .mode .go, .nstate, .ntitle, .nnum, .brand span, .nav a')].filter((e) => e.offsetParent).slice(0, 80).map((e) => {
        const a = lum(getComputedStyle(e).color), b = lum(bgOf(e)); const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        return [e.tagName + '.' + e.className, Math.round(r * 100) / 100, parseFloat(getComputedStyle(e).fontSize)];
      });
    }""")
    for tag, r, fs in ratios:
        need = 3 if fs >= 24 else 4.5
        ok(r >= need, where, f'contraste {r} < {need} pour {tag}')


BEX_JS = r"""() => {
  // Mesure à l'échelle réelle (à l'écran, la feuille est réduite pour tenir dans la fenêtre ; à l'impression, non).
  const paper = document.getElementById('xpaper'), zoom = paper.style.zoom; paper.style.zoom = '';
  const R = [];
  for (const v of document.querySelectorAll('.bverso')) {
    const z = Number(v.dataset.z), t = v.querySelector('.btext'), sey = v.querySelector('.bseyes');
    const box = sey.getBoundingClientRect(), mm = box.height / 170, step = 8 * z;
    const lines = [...t.querySelectorAll('.bline')].map((b) => {
      const p = document.createElement('span'); p.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; b.prepend(p);
      const y = (p.getBoundingClientRect().top - box.top) / mm; p.remove();
      const h = b.getBoundingClientRect().height / mm;
      return { y, h };
    });
    const ti = t.querySelector('.bline'), cs = getComputedStyle(ti), ct = getComputedStyle(t);
    const mains = [...v.querySelectorAll('.bsvg line.bmain')].map((l) => Number(l.getAttribute('y1')));
    const red = v.querySelector('.bsvg line[stroke="#d9403a"]');
    R.push({ n: v.dataset.c, z, over: t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1,
      lines, titre: ti.textContent, isT: ti.classList.contains('btitre'), color: cs.color, deco: cs.textDecorationLine, decoColor: cs.textDecorationColor,
      font: cs.fontFamily === ct.fontFamily && /Playwrite/.test(cs.fontFamily), size: cs.fontSize === ct.fontSize,
      step: mains.length > 1 ? mains[1] - mains[0] : null, marge: red ? Number(red.getAttribute('x1')) : null });
  }
  paper.style.zoom = zoom;
  return R;
}"""
ZOOMS = [4, 3.5, 3, 2.5, 2, 1.75, 1.5, 1.25, 1]


def bex_versos_check(page, where, full=False):
    """Versos des BEX : zoom adaptatif, titre rouge en 1re ligne, alignement sur le Seyès (pas de 8 mm × zoom)."""
    R = page.evaluate(BEX_JS)
    ok(len(R) > 0, where, 'BEX : aucun verso')
    for r in R:
        w = f"{where} BEX verso {r['n']}"
        z = r['z']
        ok(z in ZOOMS, w, f'zoom hors des crans ×1 à ×4 : {z}')
        ok(not r['over'], w, f'la correction déborde du verso (zoom ×{z})')
        ok(r['isT'] and re.fullmatch(r'Orthographe : .+ \(\d{2,3}\)', r['titre']) and r['titre'].endswith(f"({r['n']})"), w, f"titre de la leçon en 1re ligne, au bon format : {r['titre']!r}")
        ok(r['color'] == 'rgb(198, 40, 40)' and 'underline' in r['deco'] and r['decoColor'] == 'rgb(198, 40, 40)', w, 'titre en rouge #c62828, souligné en rouge')
        ok(r['font'] and r['size'], w, 'titre en cursive, de la même taille que l’écriture')
        ok(r['step'] is not None and abs(r['step'] - 8 * z) < 0.01, w, f"Seyès : grandes lignes tous les 8 mm × {z} ({r['step']})")
        ok(r['marge'] is not None and abs(r['marge'] - min(24 * z, 32)) < 0.01, w, f"marge = 24 mm × {z}, 32 mm au plus ({r['marge']})")
        first = (1 if z >= 2 else 2) * 8 * z
        ok(abs(r['lines'][0]['y'] - first) <= 0.3, w, f"1re ligne sur la {'1re' if z >= 2 else '2e'} grande ligne ({r['lines'][0]['y']:.2f} mm au lieu de {first} mm)")
        for k, l in enumerate(r['lines']):
            res = l['y'] % (8 * z)
            ok(min(res, 8 * z - res) <= 0.3, w, f"ligne {k + 1} posée sur une grande ligne (écart {min(res, 8 * z - res):.2f} mm, pas {8 * z} mm)")
            n = l['h'] / (8 * z)
            ok(abs(n - round(n)) <= 0.04, w, f"ligne {k + 1} : hauteur multiple de 8 mm × {z} ({l['h']:.2f} mm)")
    rep = Counter(r['z'] for r in R)
    if full:
        ok(max(rep) >= 3, where, f'au moins une fiche doit atteindre ×3 : {dict(rep)}')
        print(f"  {where} BEX, répartition des agrandissements ({len(R)} versos) : " + ', '.join(f'×{str(z).replace(".", ",")} : {rep[z]}' for z in ZOOMS if rep[z]))
    return rep


def prof_check(page, size):
    """Espace enseignant : mot de passe, sélection, projection (question par question, correction), impression, verrouillage."""
    import os
    where = f'[{size}] espace enseignant'
    if not os.path.exists(os.path.join(os.path.dirname(__file__), '..', 'public', 'prof', 'cle.json')):
        print(f'  {where} : pas encore chiffré, test sauté'); return
    nav(page, '#accueil')
    ok(page.locator('.site-foot a[href="#prof"]').count() == 1, where, 'lien « Espace enseignant » absent du bas de page')
    nav(page, '#prof')
    page.wait_for_selector('#pw')
    page.fill('#pw', 'pas-le-bon-mot-de-passe'); page.click('#pweye')
    ok(page.get_attribute('#pw', 'type') == 'text', where, 'le bouton 👁 n’affiche pas le mot de passe')
    page.click('#pweye'); page.click('#pgo')
    page.wait_for_function("document.querySelector('#pmsg').textContent.includes('incorrect')", timeout=20000)
    ok(page.locator('#pnums').count() == 0, where, 'un mauvais mot de passe ne doit pas ouvrir l’espace')
    page.fill('#pw', os.environ.get('PROF_MDP', 'apercu-ortho-2026')); page.click('#pgo')
    try:
        page.wait_for_selector('#pnums', timeout=20000)
    except Exception:
        print(f'  {where} : mot de passe de test refusé (coffre chiffré avec votre mot de passe), test sauté'); return
    no_overflow(page, where)
    n_all = page.locator('.pex').count()
    page.click('#pclear')
    page.fill('#pnums', '00, 13, 25, 205'); page.click('#psel button')
    ok(page.locator('#pcart li').count() == 3, where, 'sélection « 00, 13, 25 » non prise en compte')
    ok('205' in page.inner_text('#punk'), where, 'numéro inconnu non signalé')
    page.click('[data-g="order"][data-v="num"]')
    ok([t.strip()[:2] for t in page.locator('#pcart li b').all_inner_texts()] == ['00', '13', '25'], where, 'ordre des numéros')
    page.click('#pplay'); page.wait_for_selector('.pplay')
    ok(page.locator('.pql li').count() == 0, where, 'les questions doivent apparaître une par une')
    page.keyboard.press(' '); page.wait_for_timeout(80)
    ok(page.locator('.pql li').count() == 1, where, 'Espace n’affiche pas la première question')
    page.keyboard.press('c'); page.wait_for_timeout(80)
    ok(page.locator('.pcorr').count() >= 1, where, 'C n’affiche pas la correction')
    page.keyboard.press('Escape'); page.wait_for_selector('#pprint')
    # Tous les exercices, toutes les corrections : aucun défilement au TNI, texte jamais sous 16 px.
    page.click('#pclear'); page.fill('#pnums', '0-119'); page.click('#psel button')
    page.click('#pplay'); page.wait_for_selector('.pplay')
    for i in range(n_all):
        page.keyboard.press('c'); page.wait_for_timeout(120)
        r = page.evaluate("""() => { const q = document.querySelector('.pq'), d = document.querySelector('.pdocs');
            const fs = Math.min(...[...document.querySelectorAll('.psup p, .pqq, .pcorr, .pconsigne')].map((e) => parseFloat(getComputedStyle(e).fontSize)));
            return [document.querySelector('.fnotion b').textContent, Math.max(q.scrollHeight - q.clientHeight, d.scrollHeight - d.clientHeight, document.documentElement.scrollHeight - innerHeight), fs, document.querySelectorAll('.pcorr').length]; }""")
        ok(r[3] >= 1, where, f'correction absente sur l’exercice {r[0]}')
        bad = page.evaluate(r"""() => { const t = document.querySelector('.pq').innerText; return (t.match(/[^\u00a0\u202f(«][?!;:](\s|$)/g) || []).concat(t.match(/ [?!;:»]/g) || []); }""")
        ok(not bad, where, f'espace ordinaire avant ? ! : ; sur l’exercice {r[0]} : {bad}')
        ok(r[2] >= 15.9, where, f'texte trop petit ({r[2]} px) sur l’exercice {r[0]}')
        if size == 'tni':
            ok(r[1] <= 2, where, f'défilement au TNI ({r[1]} px) sur l’exercice {r[0]} avec sa correction')
        page.keyboard.press('ArrowRight'); page.wait_for_timeout(60)
    page.keyboard.press('Escape'); page.wait_for_selector('#pprint')
    # Impression : sans correction, puis avec la correction au verso ; lignes à fond blanc (pas de transparence).
    page.click('#pclear'); page.fill('#pnums', '00, 13, 25'); page.click('#psel button')
    page.click('#pprint'); page.wait_for_selector('#xpaper')
    if page.is_checked('#xcorr'): page.click('#xcorr'); page.wait_for_selector('#xpaper')
    if not page.is_checked('#xlines'): page.click('#xlines'); page.wait_for_selector('#xpaper')
    ok(page.locator('.xex').count() == 3 and page.locator('.xcorr').count() == 0, where, 'impression : 3 exercices, sans correction')
    ok(page.locator('.xtop .logo-img').count() == 1 and 'Prénom' in page.inner_text('.xtop'), where, 'impression : logo et ligne « Prénom / Date »')
    bg = page.evaluate("() => [...document.querySelectorAll('.xline, .xlines, .xex, .xpaper')].map((e) => getComputedStyle(e).backgroundColor)")
    ok(len(bg) > 3 and all(b == 'rgb(255, 255, 255)' for b in bg), where, f'lignes : fond blanc opaque attendu ({set(bg)})')
    page.click('#xcorr'); page.wait_for_selector('.xcorr')
    ok(page.locator('.xcorr').count() == 3 and page.locator('.xverso').count() == 3, where, 'impression : une correction au verso de chaque exercice')
    # Banque d'exercices : A4 paysage, un exercice par page, correction au verso en cursive bleue sur Seyès.
    page.click('[data-g="layout"][data-v="bex"]'); page.wait_for_selector('.bsheet'); page.wait_for_timeout(300)
    ok(page.locator('.brecto').count() == 3 and page.locator('.bverso').count() == 3, where, 'BEX : 3 rectos et 3 versos')
    ok('landscape' in page.evaluate("document.getElementById('xpagesize').textContent"), where, 'BEX : page A4 paysage')
    ok(page.locator('.bverso .bsvg').count() == 3 and page.locator('.bverso .bsvg rect[fill="#ffffff"]').count() == 3, where, 'BEX : papier Seyès dessiné (fond blanc opaque)')
    ok(page.evaluate("getComputedStyle(document.querySelector('.btext')).color") == 'rgb(29, 63, 166)', where, 'BEX : correction en bleu')
    ok(page.locator('#xover').is_hidden(), where, 'BEX : aucun exercice ne doit dépasser une page')
    ok(page.locator('.brecto img.logo-img').count() == 3, where, 'BEX : logo en image (imprimé même sans les fonds)')
    bex_versos_check(page, where)
    page.click('[data-g="layout"][data-v="page"]'); page.wait_for_selector('#xcorr')
    ok('portrait' in page.evaluate("document.getElementById('xpagesize').textContent"), where, 'retour en A4 portrait')
    if not page.is_checked('#xcorr'): page.click('#xcorr'); page.wait_for_selector('.xcorr')
    page.emulate_media(media='print')
    ok(page.locator('.pbar').is_hidden() and page.locator('.site-foot').is_hidden(), where, 'impression : les réglages ne doivent pas être imprimés')
    page.emulate_media(media='screen')
    page.click('#xcorr'); page.wait_for_selector('#xpaper')
    page.click('#xback'); page.wait_for_selector('#plock')
    if size == 'tni':
        # Les 120 exercices en banque d'exercices : aucun verso ne déborde, zoom ×1 à ×4, répartition affichée.
        page.click('#pclear'); page.fill('#pnums', '0-119'); page.click('#psel button')
        page.click('#pprint'); page.wait_for_selector('#xpaper')
        page.click('[data-g="layout"][data-v="bex"]'); page.wait_for_selector('.bsheet'); page.wait_for_timeout(500)
        ok(page.locator('.bverso').count() == 120 and page.locator('#xover').is_hidden(), where, 'BEX : 120 versos, aucun dépassement')
        bex_versos_check(page, where, full=True)
        page.click('[data-g="layout"][data-v="page"]'); page.wait_for_selector('#xpaper')
        page.click('#xback'); page.wait_for_selector('#plock')
    page.click('#plock'); page.wait_for_timeout(100)
    nav(page, '#prof'); page.wait_for_selector('#pw')
    page.reload(); page.wait_for_selector('#pw')
    ok(page.evaluate("() => !localStorage.getItem('cm2-orthographe-prof') && !sessionStorage.getItem('cm2-orthographe-prof')"), where, 'Verrouiller doit oublier le mot de passe')


def qcm_tni_check(page):
    """Toutes les questions de QCM, au TNI, en mode « En classe » QCM : aucun défilement, texte d'au moins 16 px."""
    where = '[tni] QCM au TNI'
    total = 0
    for n in READY:
        page.goto(f'http://127.0.0.1:{PORT}/#classe?n={n}&m=qcm&c=60&t=0'); page.wait_for_selector('#launch')
        page.click('#launch'); page.wait_for_selector('.flash')
        nb = int(page.inner_text('.fcount').split('/')[1])
        seen = set()
        for k in range(nb):
            page.wait_for_selector('.fq')
            seen.add(page.inner_text('.flash'))
            for state in ('question', 'réponse'):
                h = page.evaluate('() => [document.documentElement.scrollHeight, innerHeight, document.documentElement.scrollWidth, innerWidth, Math.min(...[...document.querySelectorAll(".fq, .fchoices *, .fans .val, .fwhy")].filter(e => e.offsetParent && e.textContent.trim()).map(e => parseFloat(getComputedStyle(e).fontSize)))]')
                ok(h[0] <= h[1] + 2 and h[2] <= h[3] + 2, f'{where} {n} écran {k + 1} ({state})', f'défilement {h[:4]}')
                ok(h[4] >= 16, f'{where} {n} écran {k + 1} ({state})', f'texte de {h[4]} px')
                if state == 'question':
                    page.keyboard.press('Space'); page.wait_for_selector('.fans')
            page.keyboard.press('ArrowRight')
        ok(len(seen) == nb, f'{where} {n}', f'{nb} questions attendues, {len(seen)} affichées')
        total += len(seen)
    print(f'  {where} : {total} questions vérifiées')


def main():
    srv = serve()
    exe = shutil.which('google-chrome') or shutil.which('chromium')
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        for size, (w, h) in SIZES.items():
            ctx = browser.new_context(viewport={'width': w, 'height': h}, locale='fr-FR')
            page = ctx.new_page()
            page.on('pageerror', lambda e, s=size: errors.append(f'[{s}] erreur JS : {e}'))
            page.on('console', lambda m, s=size: m.type == 'error' and 'fonts.g' not in m.text and errors.append(f'[{s}] console : {m.text}'))
            page.goto(f'http://127.0.0.1:{PORT}/#accueil')
            page.wait_for_selector('.modes')
            READY[:] = page.evaluate("async () => (await import('./js/content/notions.js')).READY.map((n) => n.id)")
            ok(page.locator('.picker .ncard:not(.soon)').count() == len(READY), f'[{size}] accueil', f'il faut {len(READY)} notions prêtes')
            ok(page.locator('.picker .ncard.soon').count() == 12 - len(READY), f'[{size}] accueil', 'notions « Bientôt »')
            no_overflow(page, f'[{size}] accueil')
            keyboard_and_contrast(page, size)
            prof_check(page, size)
            kinds = set()
            for nid in READY:
                kinds |= flow_learn(page, size, nid)
            flow_revise(page, size)
            flow_train(page, size)
            flow_train(page, size, support='courte', brut='brut')
            flow_train(page, size, support='extrait', brut='textes')
            flow_class(page, size)
            flow_class(page, size, support='longue')
            flow_class(page, size, mode='qcm')
            if size == 'tni':  # en dernier : l'écran de réglages garde le nombre d'écrans choisi
                qcm_tni_check(page)
            print(f'  {size} : parcours terminés (types vus en Apprendre : {", ".join(sorted(kinds))})')
            ctx.close()
        browser.close()
    srv.shutdown()
    print(f"\n{'✗' if errors else '✓'} {checks[0]} contrôles dans le navigateur, {len(errors)} problème(s).")
    for e in errors[:40]:
        print('  •', e)
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
