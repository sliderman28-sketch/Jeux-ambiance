/* =====================================================================
   BATAILLE NAVALE — les règles et l'ordinateur
   Chaque joueur a une grille (N × N cases, numérotées ligne par ligne).
   Un bateau = { l: longueur, r: ligne, c: colonne, v: vertical ou non }.
   ===================================================================== */
(function () {
  const FLOTTES = {
    10: [{ n: 'Porte-avions', l: 5 }, { n: 'Croiseur', l: 4 }, { n: 'Contre-torpilleur', l: 3 }, { n: 'Sous-marin', l: 3 }, { n: 'Torpilleur', l: 2 }],
    8: [{ n: 'Croiseur', l: 4 }, { n: 'Contre-torpilleur', l: 3 }, { n: 'Sous-marin', l: 3 }, { n: 'Torpilleur', l: 2 }]
  };
  const casesBateau = (b, N) => Array.from({ length: b.l }, (_, i) => (b.r + (b.v ? i : 0)) * N + b.c + (b.v ? 0 : i));
  // la flotte est-elle bien placée ? (dans la grille, sans chevauchement, et sans se toucher si c'est la règle)
  function flotteValide(fl, N, colles) {
    const pris = new Set(), FL = FLOTTES[N];
    if (!Array.isArray(fl) || fl.length !== FL.length) return false;
    for (let k = 0; k < fl.length; k++) {
      const b = fl[k]; if (!b || b.l !== FL[k].l) return false;
      if (b.r < 0 || b.c < 0 || (b.v ? b.r + b.l > N : b.c + b.l > N) || b.r >= N || b.c >= N) return false;
      for (const i of casesBateau(b, N)) { if (pris.has(i)) return false; }
      if (!colles) for (const i of casesBateau(b, N)) { const r = Math.floor(i / N), c = i % N; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < N && cc >= 0 && cc < N && pris.has(rr * N + cc)) return false; } }
      casesBateau(b, N).forEach(i => pris.add(i));
    }
    return true;
  }
  function flotteAuHasard(N, colles) {
    for (let essai = 0; essai < 5000; essai++) {
      const fl = [];
      for (const f of FLOTTES[N]) {
        let ok = false;
        for (let t = 0; t < 200 && !ok; t++) {
          const v = Math.random() < .5, b = { l: f.l, v, r: Math.floor(Math.random() * (v ? N - f.l + 1 : N)), c: Math.floor(Math.random() * (v ? N : N - f.l + 1)) };
          if (partielValide(fl.concat([b]), N, colles)) { fl.push(b); ok = true; }
        }
        if (!ok) break;
      }
      if (fl.length === FLOTTES[N].length) return fl;
    }
    return null;
  }
  function partielValide(fl, N, colles) { // comme flotteValide, mais pour une flotte pas encore complète
    const pris = new Set();
    for (const b of fl) {
      if (b.v ? b.r + b.l > N : b.c + b.l > N) return false;
      const cs = casesBateau(b, N);
      for (const i of cs) if (pris.has(i)) return false;
      if (!colles) for (const i of cs) { const r = Math.floor(i / N), c = i % N; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < N && cc >= 0 && cc < N && pris.has(rr * N + cc)) return false; } }
      cs.forEach(i => pris.add(i));
    }
    return true;
  }

  function creer(opt, joueurs) {
    const R = Object.assign({ taille: 10, rejouer: false, salve: false, colles: false, niveau: 'moyen' }, opt);
    joueurs = joueurs.slice(0, 2);
    if (joueurs.length < 2) joueurs.push({ id: 'robot', nom: '🤖 Amiral Robot', bot: true });
    const N = R.taille;
    const G = { regles: R, N, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, bot: !!p.bot, pret: false })), flottes: [null, null], tirs: [[], []], coules: [[], []], phase: 'placement', tour: 0, salveReste: 0, evts: [], gagnant: -1, nTirs: [0, 0], nTouches: [0, 0] };
    // tirs[k] = les tirs reçus par la grille du joueur k : { i, t } avec t = 0 (à l'eau), 1 (touché), 2 (coulé)
    G.joueurs.forEach((j, k) => { if (j.bot) { G.flottes[k] = flotteAuHasard(N, R.colles); j.pret = true; } });
    if (G.joueurs.every(j => j.pret)) demarrer(G);
    return G;
  }
  // tout le monde est prêt : la bataille commence (on tire au sort qui commence)
  function demarrer(G) { G.phase = 'tir'; G.tour = Math.floor(Math.random() * 2); G.salveReste = G.regles.salve ? vivants(G, G.tour) : 1; G.evts.push({ k: 'debut', qui: G.tour }); }
  const vivants = (G, k) => G.flottes[k].filter((b, n) => !G.coules[k].includes(n)).length;
  function action(G, id, a, d) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas';
    d = d || {};
    if (a === 'placer') {
      if (G.phase !== 'placement') return 'La bataille a commencé';
      const fl = (d.flotte || []).map((b, n) => ({ l: FLOTTES[G.N][n] ? FLOTTES[G.N][n].l : 0, r: +b.r, c: +b.c, v: !!b.v }));
      if (!flotteValide(fl, G.N, G.regles.colles)) return G.regles.colles ? 'Les bateaux se chevauchent ou dépassent' : 'Les bateaux ne doivent ni se chevaucher ni se toucher';
      G.flottes[k] = fl; G.joueurs[k].pret = true; G.evts.push({ k: 'pret', qui: k });
      if (G.joueurs.every(j => j.pret)) demarrer(G);
      return;
    }
    if (a === 'tirer') {
      if (G.phase !== 'tir') return 'Pas maintenant';
      if (G.tour !== k) return 'Ce n’est pas ton tour';
      const i = +d.i, adv = 1 - k; if (!(i >= 0 && i < G.N * G.N)) return 'Case inconnue';
      if (G.tirs[adv].some(t => t.i === i)) return 'Tu as déjà tiré ici';
      const n = G.flottes[adv].findIndex(b => casesBateau(b, G.N).includes(i));
      const tir = { i, t: n < 0 ? 0 : 1 }; G.tirs[adv].push(tir); G.nTirs[k]++;
      if (n >= 0) {
        G.nTouches[k]++;
        if (casesBateau(G.flottes[adv][n], G.N).every(c => G.tirs[adv].some(t => t.i === c))) { G.coules[adv].push(n); tir.t = 2; }
      }
      G.evts.push({ k: 'tir', qui: k, i, t: tir.t, n: tir.t === 2 ? n : -1 });
      if (G.coules[adv].length === G.flottes[adv].length) { G.phase = 'termine'; G.gagnant = k; G.evts.push({ k: 'fin', gagnant: k }); return; }
      G.salveReste--;
      if (G.regles.rejouer && tir.t > 0 && !G.regles.salve) G.salveReste = 1; // touché : on rejoue
      if (G.salveReste <= 0) { G.tour = adv; G.salveReste = G.regles.salve ? vivants(G, adv) : 1; G.evts.push({ k: 'tour', qui: adv }); }
      return;
    }
    return 'Action inconnue';
  }

  /* =====================================================================
     L'ORDINATEUR
     - facile : tire au hasard, mais termine un bateau touché une fois sur deux
     - moyen : chasse puis vise autour des touches
     - difficile : calcule, pour chaque case, combien de bateaux restants pourraient y passer
     ===================================================================== */
  function choisirTir(G, k) {
    const adv = 1 - k, N = G.N, tirs = G.tirs[adv], deja = new Set(tirs.map(t => t.i)), niv = G.regles.niveau;
    const libres = [...Array(N * N).keys()].filter(i => !deja.has(i));
    // les touches qui ne font pas encore partie d'un bateau coulé
    const casesCoulees = new Set([].concat(...G.coules[adv].map(n => casesBateau(G.flottes[adv][n], N))));
    const touches = tirs.filter(t => t.t > 0 && !casesCoulees.has(t.i)).map(t => t.i);
    const voisins = i => { const r = Math.floor(i / N), c = i % N; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && a < N && b >= 0 && b < N).map(([a, b]) => a * N + b); };
    // autour d'un bateau coulé, si les bateaux ne peuvent pas se toucher, il n'y a rien
    const interdits = new Set();
    if (!G.regles.colles) casesCoulees.forEach(i => { const r = Math.floor(i / N), c = i % N; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < N && cc >= 0 && cc < N) interdits.add(rr * N + cc); } });
    const ok = libres.filter(i => !interdits.has(i));
    if (niv === 'facile') {
      if (touches.length && Math.random() < .5) { const v = [].concat(...touches.map(voisins)).filter(i => ok.includes(i)); if (v.length) return v[Math.floor(Math.random() * v.length)]; }
      return ok[Math.floor(Math.random() * ok.length)];
    }
    if (niv === 'moyen' || touches.length) {
      if (touches.length) {
        // si deux touches sont alignées, on continue dans la même direction
        if (touches.length >= 2) {
          const lig = touches.every(i => Math.floor(i / N) === Math.floor(touches[0] / N)), col = touches.every(i => i % N === touches[0] % N);
          if (lig || col) { const tr = touches.slice().sort((a, b) => a - b), pas = lig ? 1 : N, bouts = [tr[0] - pas, tr[tr.length - 1] + pas].filter(i => i >= 0 && i < N * N && ok.includes(i) && (!lig || Math.floor(i / N) === Math.floor(tr[0] / N))); if (bouts.length) return bouts[Math.floor(Math.random() * bouts.length)]; }
        }
        const v = [].concat(...touches.map(voisins)).filter(i => ok.includes(i)); if (v.length) return v[Math.floor(Math.random() * v.length)];
      }
      if (niv === 'moyen') { const damier = ok.filter(i => (Math.floor(i / N) + i % N) % 2 === 0); const src = damier.length ? damier : ok; return src[Math.floor(Math.random() * src.length)]; }
    }
    // difficile : la carte des probabilités
    const restants = G.flottes[adv].map((b, n) => n).filter(n => !G.coules[adv].includes(n)).map(n => FLOTTES[N][n].l);
    const rates = new Set(tirs.filter(t => t.t === 0).map(t => t.i)), score = new Array(N * N).fill(0);
    restants.forEach(l => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const v of [false, true]) { if (v ? r + l > N : c + l > N) continue; const cs = casesBateau({ l, r, c, v }, N); if (cs.some(i => rates.has(i) || casesCoulees.has(i) || interdits.has(i))) continue; cs.forEach(i => { if (!deja.has(i)) score[i]++; }); } });
    let best = ok[0]; ok.forEach(i => { if (score[i] + Math.random() * .5 > score[best]) best = i; });
    return best;
  }
  function robot(G) {
    if (G.phase !== 'tir') return false;
    const k = G.tour; if (!G.joueurs[k].bot) return false;
    return !action(G, G.joueurs[k].id, 'tirer', { i: choisirTir(G, k) });
  }
  function robotAttend(G) { return G.phase === 'tir' && G.joueurs[G.tour].bot ? 950 : 0; }
  // les bateaux de l'adversaire restent secrets, sauf ceux qui sont coulés (et tout à la fin)
  function public_(G) {
    const P = Object.assign({}, G);
    P.flottes = G.phase === 'termine' ? G.flottes : G.flottes.map((fl, k) => fl ? fl.map((b, n) => G.coules[k].includes(n) ? b : null) : null);
    P.vivants = G.flottes.map((fl, k) => fl ? fl.length - G.coules[k].length : 0);
    return P;
  }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); return k < 0 ? null : { k, flotte: G.flottes[k] }; }
  const api = { FLOTTES, casesBateau, flotteValide, partielValide, flotteAuHasard, creer, action, robot, robotAttend, public: public_, prive };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
