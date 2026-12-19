/* =====================================================================
   ROULETTE — roulette européenne (un seul zéro)
   Mises : un numéro plein (35 contre 1), rouge/noir, pair/impair, manque (1-18)/passe (19-36)
   (1 contre 1), douzaines et colonnes (2 contre 1).
   Règle française « la partage » : si le 0 sort, on récupère la moitié des mises simples.
   ===================================================================== */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .rl-roue{width:min(250px,64vw);aspect-ratio:1;margin:0 auto;position:relative;filter:drop-shadow(0 12px 18px rgba(0,0,0,.6))}
    .rl-roue svg{width:100%;height:100%;overflow:visible}
    .rl-tourne{transform-origin:150px 150px;transition:transform 5.2s cubic-bezier(.12,.8,.18,1)}
    .rl-bille{transform-origin:150px 150px;transition:transform 5.2s cubic-bezier(.15,.75,.2,1)}
    .rl-bille circle{transition:transform 5.2s cubic-bezier(.6,0,.4,1)}
    .rl-historique{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;min-height:26px}
    .rl-historique span{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:900;animation:tombe .3s backwards}
    .rl-r{background:#c1121f}.rl-n{background:#111318;box-shadow:inset 0 0 0 1px #444}.rl-z{background:#15803d}
    .rl-tableau{display:grid;grid-template-columns:1.05fr 1fr 1.3fr 1.3fr 1.3fr;gap:2px;background:rgba(233,196,106,.5);border:2px solid rgba(233,196,106,.7);border-radius:10px;overflow:hidden}
    .rl-tableau button{position:relative;min-height:31px;display:grid;place-items:center;font-weight:900;font-size:14px;color:#fff}
    .rl-tableau .ext{background:#0f5132;font-size:11px;letter-spacing:.02em}
    .rl-tableau .num.rl-r{background:#a4161a}.rl-tableau .num.rl-n{background:#16181f}
    .rl-tableau .zero{grid-column:3/6;background:#15803d;min-height:36px}
    .rl-tableau .gagnant{animation:clignoteCase .5s 6}
    @keyframes clignoteCase{50%{background:#e9c46a;color:#2a1a00}}
    .rl-tableau .jeton{--t:24px;position:absolute;right:1px;top:50%;transform:translateY(-50%);pointer-events:none;z-index:2}
    .rl-tableau .jeton b{font-size:8.5px}
    .rl-resultat{font-family:'Playfair Display',serif;font-size:22px;text-align:center;min-height:30px}
    .rl-actions{position:sticky;bottom:calc(env(safe-area-inset-bottom) + 6px);z-index:5;display:grid;gap:8px;padding-top:4px;background:linear-gradient(transparent,var(--noir) 30%)}
  </style>`);
  const ORDRE = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const ROUGES = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  const coul = n => n === 0 ? 'rl-z' : ROUGES.has(n) ? 'rl-r' : 'rl-n';
  let E = null;
  const total = () => Object.values(E.mises).reduce((a, b) => a + b, 0);
  /* Est-ce que la mise « cle » gagne avec le numéro n ? Renvoie ce qu'on récupère pour 1 misé */
  function rapport(cle, n) {
    if (cle[0] === 'n') return +cle.slice(1) === n ? 36 : 0;
    if (n === 0) return ['rouge', 'noir', 'pair', 'impair', 'manque', 'passe'].includes(cle) ? .5 : 0; // la partage
    switch (cle) {
      case 'rouge': return ROUGES.has(n) ? 2 : 0; case 'noir': return ROUGES.has(n) ? 0 : 2;
      case 'pair': return n % 2 === 0 ? 2 : 0; case 'impair': return n % 2 ? 2 : 0;
      case 'manque': return n <= 18 ? 2 : 0; case 'passe': return n >= 19 ? 2 : 0;
      case 'd1': return n <= 12 ? 3 : 0; case 'd2': return n > 12 && n <= 24 ? 3 : 0; case 'd3': return n > 24 ? 3 : 0;
      case 'c1': return n % 3 === 1 ? 3 : 0; case 'c2': return n % 3 === 2 ? 3 : 0; case 'c3': return n % 3 === 0 ? 3 : 0;
    }
    return 0;
  }
  /* Dessin de la roue (SVG) : 37 cases autour, la bille dans un groupe qui tourne à l'envers */
  function roueSVG() {
    const pas = 360 / 37; let cases = '';
    ORDRE.forEach((n, k) => {
      const a0 = (k * pas - pas / 2 - 90) * Math.PI / 180, a1 = (k * pas + pas / 2 - 90) * Math.PI / 180;
      const p = (r, a) => [150 + r * Math.cos(a), 150 + r * Math.sin(a)].map(v => v.toFixed(2)).join(' ');
      const fond = n === 0 ? '#15803d' : ROUGES.has(n) ? '#b5121b' : '#14161c';
      cases += `<path d="M${p(140, a0)} A140 140 0 0 1 ${p(140, a1)} L${p(96, a1)} A96 96 0 0 0 ${p(96, a0)}Z" fill="${fond}" stroke="#c9a227" stroke-width=".8"/>`;
      const am = (k * pas - 90) * Math.PI / 180;
      cases += `<text x="${(150 + 124 * Math.cos(am)).toFixed(1)}" y="${(150 + 124 * Math.sin(am)).toFixed(1)}" fill="#fff" font-size="10.5" font-weight="800" font-family="Inter" text-anchor="middle" dominant-baseline="central" transform="rotate(${k * pas} ${(150 + 124 * Math.cos(am)).toFixed(1)} ${(150 + 124 * Math.sin(am)).toFixed(1)})">${n}</text>`;
    });
    return `<svg viewBox="0 0 300 300"><defs><radialGradient id="rlBois" cx="50%" cy="40%"><stop offset="0" stop-color="#8b5a2b"/><stop offset="1" stop-color="#3b2410"/></radialGradient>
      <radialGradient id="rlCentre" cx="45%" cy="40%"><stop offset="0" stop-color="#f4d58d"/><stop offset="1" stop-color="#8a6416"/></radialGradient></defs>
      <circle cx="150" cy="150" r="149" fill="url(#rlBois)" stroke="#2a1708" stroke-width="2"/>
      <g class="rl-tourne" id="rlTourne">${cases}<circle cx="150" cy="150" r="96" fill="#2c1a0b" stroke="#c9a227" stroke-width="1.5"/><circle cx="150" cy="150" r="62" fill="url(#rlBois)"/>
        <circle cx="150" cy="150" r="30" fill="url(#rlCentre)"/>${[0, 90, 180, 270].map(a => `<rect x="146" y="100" width="8" height="40" rx="4" fill="#d4a73c" transform="rotate(${a} 150 150)"/>`).join('')}<circle cx="150" cy="150" r="9" fill="#fff3c4"/></g>
      <g class="rl-bille" id="rlBille"><circle id="rlBilleRond" cx="150" cy="5" r="6.5" fill="#fff" stroke="#bbb" style="transform-origin:150px 150px"/></g>
      <path d="M150 0 l-7 -12 h14z" fill="#e9c46a"/></svg>`;
  }
  function dessiner(complet) {
    if (window.JEU_ACTIF !== 'roulette') return; // on n'affiche rien si on a changé de jeu
    if (complet || !C.$('#rlTableau')) {
      C.$('#app').innerHTML = C.entete('Roulette', true) + `<div class="tapis" style="padding:12px 8px">
        <div class="rl-roue">${roueSVG()}</div><div class="rl-resultat" id="rlResultat"></div><div class="rl-historique" id="rlHisto"></div></div>
        <div class="rl-tableau" id="rlTableau"></div><div class="rl-actions" id="rlActions"></div>`;
      C.$('#rlTourne').style.transform = `rotate(${E.angleRoue}deg)`; C.$('#rlBille').style.transform = `rotate(${E.angleBille}deg)`;
      C.$('#rlBilleRond').style.transform = E.billeDedans ? 'translateY(36px)' : '';
    }
    // le tableau des mises : colonnes extérieures à gauche, numéros sur 3 colonnes
    const j = cle => E.mises[cle] ? C.jeton(E.mises[cle]) : ''; // le jeton posé sur la case, avec le montant
    const g = E.gagnant;
    let t = `<button class="ext" data-a="rlMise" data-c="d1" style="grid-row:2/6;grid-column:2">1 à 12${j('d1')}</button>
      <button class="ext" data-a="rlMise" data-c="d2" style="grid-row:6/10;grid-column:2">13 à 24${j('d2')}</button>
      <button class="ext" data-a="rlMise" data-c="d3" style="grid-row:10/14;grid-column:2">25 à 36${j('d3')}</button>`;
    [['manque', '1-18'], ['pair', 'PAIR'], ['rouge', '◆'], ['noir', '◆'], ['impair', 'IMPAIR'], ['passe', '19-36']].forEach(([c, l], k) =>
      t += `<button class="ext ${g != null && rapport(c, g) >= 2 ? 'gagnant' : ''}" data-a="rlMise" data-c="${c}" style="grid-row:${2 + k * 2}/${4 + k * 2};grid-column:1;${c === 'rouge' ? 'color:#e63946;font-size:22px' : c === 'noir' ? 'color:#000;font-size:22px;text-shadow:0 0 2px #fff' : ''}">${l}${j(c)}</button>`);
    t += `<button class="zero num ${g === 0 ? 'gagnant' : ''}" data-a="rlMise" data-c="n0" style="grid-row:1">0${j('n0')}</button>`;
    for (let n = 1; n <= 36; n++) t += `<button class="num ${coul(n)} ${g === n ? 'gagnant' : ''}" data-a="rlMise" data-c="n${n}" style="grid-row:${1 + Math.ceil(n / 3)};grid-column:${3 + (n - 1) % 3}">${n}${j('n' + n)}</button>`;
    t += `<span style="grid-row:14;grid-column:1/3;background:#0a3a24"></span>` + [1, 2, 3].map(c => `<button class="ext" data-a="rlMise" data-c="c${c}" style="grid-row:14;grid-column:${2 + c}">2:1${j('c' + c)}</button>`).join('');
    C.$('#rlTableau').innerHTML = t;
    C.$('#rlHisto').innerHTML = E.histo.map((n, k) => `<span class="${coul(n)}" style="${k ? 'opacity:' + (1 - k * .08) : ''}">${n}</span>`).join('');
    const tot = total();
    C.$('#rlActions').innerHTML = C.selecteur([1, 5, 25, 100, 500]) + `<div class="ligne"><button class="btn sombre petit" data-a="rlAnnuler" ${E.pile.length && !E.tourne ? '' : 'disabled'}>↶ Annuler</button><button class="btn sombre petit" data-a="rlEffacer" ${tot && !E.tourne ? '' : 'disabled'}>Effacer</button><button class="btn sombre petit" data-a="rlRemise" ${!tot && E.dernieres && !E.tourne ? '' : 'disabled'}>↻ Remise</button></div>
      <button class="btn" data-a="rlLancer" ${tot && !E.tourne ? '' : 'disabled'}>${E.tourne ? 'Rien ne va plus…' : tot ? 'Lancer la bille · ' + C.fmt(tot) : 'Place tes jetons'}</button>`;
  }
  async function lancer() {
    if (E.tourne || !total()) return;
    E.tourne = true; E.gagnant = null; E.dernieres = Object.assign({}, E.mises); dessiner();
    window.scrollTo({ top: 0, behavior: 'smooth' }); // on remonte pour voir la roue tourner
    const n = Math.floor(Math.random() * 37), k = ORDRE.indexOf(n), pas = 360 / 37;
    // la roue tourne dans un sens, la bille dans l'autre ; à la fin la bille est pile sur la case gagnante
    E.angleRoue += 360 * 3 + (360 - ((E.angleRoue % 360) + 360) % 360) + Math.random() * 360;
    const caseFinale = (E.angleRoue + k * pas) % 360;
    E.angleBille = E.angleBille - 360 * 5 - (((E.angleBille - caseFinale) % 360) + 360) % 360;
    C.$('#rlTourne').style.transform = `rotate(${E.angleRoue}deg)`; C.$('#rlBille').style.transform = `rotate(${E.angleBille}deg)`;
    // la bille repart du bord de la roue, puis descend dans les cases en ralentissant
    const rond = C.$('#rlBilleRond'); rond.style.transition = 'none'; rond.style.transform = ''; rond.getBoundingClientRect(); rond.style.transition = '';
    E.billeDedans = true; rond.style.transform = 'translateY(36px)';
    C.$('#rlResultat').textContent = 'Rien ne va plus !';
    // le cliquetis de la bille qui ralentit
    for (let t = 0, d = 60; t < 5000; t += d, d *= 1.07) setTimeout(() => C.son.tic(), 400 + t);
    await C.pause(5400);
    E.gagnant = n; E.histo.unshift(n); const ici = window.JEU_ACTIF === 'roulette'; E.histo = E.histo.slice(0, 12);
    let gains = 0; const mises = total();
    for (const [cle, m] of Object.entries(E.mises)) gains += m * rapport(cle, n);
    E.mises = {}; E.pile = []; E.tourne = false;
    if (ici) C.$('#rlResultat').innerHTML = `<span class="${coul(n)}" style="display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%">${n}</span> ${n === 0 ? 'Zéro' : ROUGES.has(n) ? 'Rouge' : 'Noir'}${n ? ', ' + (n % 2 ? 'impair' : 'pair') + ', ' + (n <= 18 ? 'manque' : 'passe') : ''}`;
    if (gains) C.gagner(gains, gains - mises);
    dessiner();
    if (!ici) return;
    if (gains > mises) C.annonce(gains >= mises * 10 ? 'Plein !' : 'Gagné !', '+' + C.fmt(gains - mises), gains >= mises * 10 ? 'jackpot' : 'gain');
    else if (gains > 0) C.annonce(n === 0 ? 'La partage' : 'Presque…', 'Tu récupères ' + C.fmt(gains));
    else C.annonce(String(n), 'Perdu cette fois', 'perte');
    setTimeout(() => window.verifierFauche(), 2000);
  }
  JEUX.roulette = {
    titre: 'Roulette', ico: '🎡', sous: 'Rouge ou noir ? Faites vos jeux !', fond: 'linear-gradient(140deg,#7a0f1d,#2a050a)',
    regles: `<p>Choisis la valeur d’un jeton, puis touche les cases du tapis pour miser (on peut miser sur plusieurs cases). Lance la bille !</p>
      <table class="tableau"><tr><td>Un numéro (plein)</td><td>35 contre 1</td></tr><tr><td>Douzaine ou colonne (2:1)</td><td>2 contre 1</td></tr><tr><td>Rouge, noir, pair, impair, 1-18, 19-36</td><td>1 contre 1</td></tr></table>
      <p>Roulette européenne avec un seul zéro. <b>La partage</b> : si le 0 sort, tu récupères la moitié de tes mises sur les chances simples.</p>`,
    ouvrir() { E = E || { mises: {}, pile: [], histo: [], angleRoue: 0, angleBille: 0 }; dessiner(true); },
    quitter() { if (E && !E.tourne && total()) { C.gagner(total(), 0); E.mises = {}; E.pile = []; } },
    actions: {
      rlMise: b => {
        if (E.tourne) return; const v = C.valeur();
        if (!C.payer(v)) return C.alerte('Pas assez de jetons');
        if (E.gagnant != null) E.gagnant = null;
        E.mises[b.dataset.c] = (E.mises[b.dataset.c] || 0) + v; E.pile.push([b.dataset.c, v]); C.son.jeton(); dessiner();
      },
      rlAnnuler: () => { const d = E.pile.pop(); if (!d) return; E.mises[d[0]] -= d[1]; if (!E.mises[d[0]]) delete E.mises[d[0]]; C.gagner(d[1], 0); C.son.jeton(); dessiner(); },
      rlEffacer: () => { C.gagner(total(), 0); E.mises = {}; E.pile = []; C.son.jeton(); dessiner(); },
      rlRemise: () => {
        const t = Object.values(E.dernieres).reduce((a, b) => a + b, 0);
        if (!C.payer(t)) return C.alerte('Pas assez de jetons');
        E.mises = Object.assign({}, E.dernieres); E.pile = Object.entries(E.mises); E.gagnant = null; C.son.jeton(); dessiner();
      },
      rlLancer: () => lancer()
    }
  };
})();
