/* =====================================================================
   VIDÉO POKER — « Jacks or Better » (paire de Valets ou mieux)
   On reçoit 5 cartes, on garde celles qu'on veut, on remplace les autres une seule fois.
   Table de paiement classique « 9/6 » (Full 9, Couleur 6), qui rend environ 98 % des mises.
   ===================================================================== */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .vp-ecran{border-radius:22px;padding:12px;background:linear-gradient(180deg,#0b1f5c,#071233);box-shadow:inset 0 0 0 3px #e9c46a,inset 0 0 0 7px #0b1f5c,0 16px 30px rgba(0,0,0,.55);display:grid;gap:10px}
    .vp-paie{width:100%;border-collapse:collapse;font-size:13px;font-family:'Courier New',monospace;font-weight:900;color:#ffd60a}
    .vp-paie td{padding:2px 6px}.vp-paie td:last-child{text-align:right}
    .vp-paie tr.on{background:#c1121f;color:#fff;animation:clignoteCase .4s 6}
    .vp-cartes{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;--lc:100%}
    .vp-cartes button{display:grid;gap:4px;justify-items:center}
    .vp-cartes .carte{width:100%}
    .vp-garde{font-size:11px;font-weight:900;letter-spacing:.08em;color:#ffd60a;min-height:15px}
    .vp-message{text-align:center;font-family:'Playfair Display',serif;font-size:20px;color:#fff;min-height:28px}
  </style>`);
  const PAIE = [['Quinte flush royale', 250], ['Quinte flush', 50], ['Carré', 25], ['Full', 9], ['Couleur', 6], ['Quinte', 4], ['Brelan', 3], ['Deux paires', 2], ['Valets ou mieux', 1]];
  /* Quelle combinaison ? Renvoie l'indice dans PAIE, ou -1 */
  function combinaison(main) {
    const rangs = main.map(c => c.r).sort((a, b) => a - b), couleur = main.every(c => c.s === main[0].s);
    const compte = {}; rangs.forEach(r => compte[r] = (compte[r] || 0) + 1);
    const n = Object.values(compte).sort((a, b) => b - a);
    const suite = new Set(rangs).size === 5 && (rangs[4] - rangs[0] === 4 || rangs.join() === '2,3,4,5,14');
    if (suite && couleur) return rangs[0] === 10 ? 0 : 1;
    if (n[0] === 4) return 2; if (n[0] === 3 && n[1] === 2) return 3; if (couleur) return 4; if (suite) return 5;
    if (n[0] === 3) return 6; if (n[0] === 2 && n[1] === 2) return 7;
    if (n[0] === 2 && Object.entries(compte).some(([r, k]) => k === 2 && +r >= 11)) return 8;
    return -1;
  }
  let E = null;
  function dessiner() {
    if (window.JEU_ACTIF !== 'videopoker') return; // on n'affiche rien si on a changé de jeu
    const c = E.resultat;
    C.$('#app').innerHTML = C.entete('Vidéo poker', true) + `<div class="vp-ecran">
      <table class="vp-paie">${PAIE.map(([n, m], k) => `<tr class="${c === k && E.phase === 'fin' ? 'on' : ''}"><td>${n.toUpperCase()}</td><td>${C.fmt(m * E.mise)}</td></tr>`).join('')}</table>
      <div class="vp-cartes">${(E.main.length ? E.main : [null, null, null, null, null]).map((carte, k) => `<button data-a="vpGarder" data-k="${k}" ${E.phase === 'garder' ? '' : 'disabled'}>${C.carte(carte, (E.gardees[k] ? 'gardee ' : '') + (E.phase === 'fin' && c >= 0 && E.utiles && E.utiles[k] ? 'gagne' : '') + (E.phase === 'fin' && c < 0 ? ' terne' : ''), E.anim ? k * .08 : 0)}<span class="vp-garde">${E.gardees[k] ? 'GARDÉE' : ''}</span></button>`).join('')}</div>
      <div class="vp-message">${E.message}</div></div>
      <div class="ms-mises" style="display:flex;gap:6px;justify-content:center">${[5, 10, 25, 50, 100].map(v => `<button class="btn petit ${E.mise === v ? '' : 'sombre'}" style="width:auto;min-width:54px" data-a="vpMise" data-v="${v}" ${E.phase === 'garder' ? 'disabled' : ''}>${v}</button>`).join('')}</div>
      <button class="btn" data-a="vpJouer">${E.phase === 'garder' ? 'Remplacer les cartes' : 'Distribuer · ' + E.mise}</button>
      <p class="note">${E.phase === 'garder' ? 'Touche les cartes à garder, puis remplace les autres.' : 'Mise ' + E.mise + ' jetons · une paire de Valets ou mieux rend la mise.'}</p>`;
    E.anim = false;
  }
  /* Les cartes qui forment la combinaison (pour les faire briller) */
  function utiles(main, c) {
    if (c <= 5 && c !== 2) return main.map(() => true);
    const compte = {}; main.forEach(x => compte[x.r] = (compte[x.r] || 0) + 1);
    return main.map(x => compte[x.r] >= 2);
  }
  function jouer() {
    if (E.phase !== 'garder') {
      if (!C.payer(E.mise)) { C.alerte('Pas assez de jetons'); return window.verifierFauche(); }
      E.paquet = C.paquet(1); E.main = Array.from({ length: 5 }, () => E.paquet.pop()); E.gardees = [false, false, false, false, false];
      E.phase = 'garder'; E.anim = true; E.message = '';
      // on signale déjà une combinaison servie d'entrée
      const c = combinaison(E.main); if (c >= 0) E.message = '✨ ' + PAIE[c][0] + ' !';
      for (let k = 0; k < 5; k++) setTimeout(() => C.son.carte(), k * 80);
      return dessiner();
    }
    E.main = E.main.map((c, k) => E.gardees[k] ? c : E.paquet.pop());
    E.main.forEach((c, k) => { if (!E.gardees[k]) setTimeout(() => C.son.carte(), k * 80); });
    const c = combinaison(E.main); E.resultat = c; E.utiles = c >= 0 ? utiles(E.main, c) : null; E.phase = 'fin';
    if (c >= 0) { const g = PAIE[c][1] * E.mise; C.gagner(g, g - E.mise); E.message = PAIE[c][0] + ' · +' + C.fmt(g); }
    else E.message = 'Pas de combinaison';
    dessiner();
    if (c >= 0 && c <= 3) C.annonce(PAIE[c][0] + ' !', '+' + C.fmt(PAIE[c][1] * E.mise), c <= 2 ? 'jackpot' : 'gain');
    else if (c >= 0) C.son.gain(); else setTimeout(() => window.verifierFauche(), 800);
  }
  JEUX.videopoker = {
    titre: 'Vidéo poker', ico: '🃏', sous: 'Garde les bonnes cartes', fond: 'linear-gradient(140deg,#0e7490,#06303d)',
    regles: `<p>Tu reçois 5 cartes. Touche celles que tu veux <b>garder</b>, puis remplace les autres (une seule fois). Ta main finale est payée selon le tableau, à partir d’une <b>paire de Valets</b> (ou de Dames, Rois, As).</p>
      <p>Conseil : garde toujours une paire, un brelan ou mieux ; avec 4 cartes de la même couleur, tente la couleur !</p>`,
    ouvrir() { E = E || { mise: 10, main: [], gardees: [false, false, false, false, false], phase: 'debut', message: 'Bonne chance !' }; dessiner(); },
    actions: {
      vpGarder: b => { const k = +b.dataset.k; E.gardees[k] = !E.gardees[k]; C.son.carte(); dessiner(); },
      vpMise: b => { E.mise = +b.dataset.v; C.son.jeton(); dessiner(); },
      vpJouer: () => jouer()
    }
  };
  JEUX.videopoker.combinaison = combinaison;
})();
