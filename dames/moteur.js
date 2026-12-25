/* =====================================================================
   DAMES — les règles et l'ordinateur
   Le damier : N × N cases, numérotées ligne par ligne (case = ligne × N + colonne).
   On ne joue que sur les cases foncées. Contenu d'une case :
   0 = vide, 1 = pion blanc, 2 = pion noir, 3 = dame blanche, 4 = dame noire.
   Les blancs (joueur 1) sont en bas et montent ; les noirs (joueur 2) descendent.
   ===================================================================== */
(function () {
  const VARIANTES = {
    internationale: { nom: 'Internationales', N: 10, rangs: 4, priseArriere: true, dameVolante: true, majorite: true },
    anglaise: { nom: 'Anglaises', N: 8, rangs: 3, priseArriere: false, dameVolante: false, majorite: false },
    bresilienne: { nom: 'Brésiliennes', N: 8, rangs: 3, priseArriere: true, dameVolante: true, majorite: true },
    italienne: { nom: 'Petit damier', N: 8, rangs: 3, priseArriere: true, dameVolante: false, majorite: false }
  };
  const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const camp = v => v === 1 || v === 3 ? 1 : v === 2 || v === 4 ? 2 : 0;
  const estDame = v => v >= 3;
  function creer(opt, premier) {
    const V = VARIANTES[opt.variante] || VARIANTES.internationale, N = V.N;
    const b = Array(N * N).fill(0);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if ((r + c) % 2 === 1) { if (r < V.rangs) b[r * N + c] = 2; else if (r >= N - V.rangs) b[r * N + c] = 1; }
    return { variante: opt.variante || 'internationale', V, N, b, tour: premier || 1, phase: 'jouer', gagnant: 0, dernier: null, sansPrise: 0, nCoups: 0, evts: [], histo: [] };
  }
  const dans = (N, r, c) => r >= 0 && r < N && c >= 0 && c < N;

  /* ----- Les prises : on explore toutes les suites de prises possibles ----- */
  function prisesDepuis(G, b, depart, j) {
    const N = G.N, V = G.V, v = b[depart], dame = estDame(v), res = [];
    const avant = j === 1 ? -1 : 1;
    const rec = (pos, chemin, prises) => {
      let suite = false;
      const r = Math.floor(pos / N), c = pos % N;
      for (const [dr, dc] of DIRS) {
        if (!dame && !V.priseArriere && dr !== avant) continue;
        if (dame && V.dameVolante) {
          // la dame volante : elle glisse, saute une pièce adverse, et peut s'arrêter sur n'importe quelle case libre derrière
          let rr = r + dr, cc = c + dc;
          while (dans(N, rr, cc) && (b[rr * N + cc] === 0 || rr * N + cc === depart)) { rr += dr; cc += dc; }
          if (!dans(N, rr, cc)) continue;
          const cible = rr * N + cc;
          if (camp(b[cible]) !== 3 - j || prises.includes(cible)) continue;
          let lr = rr + dr, lc = cc + dc;
          while (dans(N, lr, lc) && (b[lr * N + lc] === 0 || lr * N + lc === depart)) {
            suite = true; rec(lr * N + lc, chemin.concat([lr * N + lc]), prises.concat([cible]));
            lr += dr; lc += dc;
          }
        } else {
          const rr = r + dr, cc = c + dc, lr = r + 2 * dr, lc = c + 2 * dc;
          if (!dans(N, lr, lc)) continue;
          const cible = rr * N + cc, arrivee = lr * N + lc;
          if (camp(b[cible]) !== 3 - j || prises.includes(cible)) continue;
          if (b[arrivee] !== 0 && arrivee !== depart) continue;
          suite = true;
          // aux dames anglaises, un pion qui arrive au bout pendant une prise devient dame et s'arrête
          const promo = !dame && (j === 1 ? lr === 0 : lr === N - 1);
          if (promo && !V.priseArriere) res.push({ chemin: chemin.concat([arrivee]), prises: prises.concat([cible]) });
          else rec(arrivee, chemin.concat([arrivee]), prises.concat([cible]));
        }
      }
      if (!suite && prises.length) res.push({ chemin, prises });
    };
    rec(depart, [depart], []);
    return res;
  }
  function coupsPossibles(G, j, b) {
    b = b || G.b; const N = G.N, V = G.V;
    let prises = [];
    for (let i = 0; i < N * N; i++) if (camp(b[i]) === j) prises = prises.concat(prisesDepuis(G, b, i, j));
    if (prises.length) {
      if (V.majorite) { const max = Math.max(...prises.map(p => p.prises.length)); prises = prises.filter(p => p.prises.length === max); }
      return prises;
    }
    const res = [], avant = j === 1 ? -1 : 1;
    for (let i = 0; i < N * N; i++) {
      const v = b[i]; if (camp(v) !== j) continue;
      const r = Math.floor(i / N), c = i % N;
      for (const [dr, dc] of DIRS) {
        if (!estDame(v) && dr !== avant) continue;
        let rr = r + dr, cc = c + dc;
        while (dans(N, rr, cc) && b[rr * N + cc] === 0) {
          res.push({ chemin: [i, rr * N + cc], prises: [] });
          if (!(estDame(v) && V.dameVolante)) break;
          rr += dr; cc += dc;
        }
      }
    }
    return res;
  }
  // appliquer un coup sur un damier (renvoie le nouveau damier)
  function appliquer(G, b, m) {
    const N = G.N, nb = b.slice(), d = m.chemin[0], a = m.chemin[m.chemin.length - 1], v = nb[d];
    nb[d] = 0; m.prises.forEach(p => { nb[p] = 0; }); nb[a] = v;
    const r = Math.floor(a / N);
    if (v === 1 && r === 0) nb[a] = 3; if (v === 2 && r === N - 1) nb[a] = 4;
    return nb;
  }
  const memeCoup = (a, b) => a.chemin.length === b.chemin.length && a.chemin.every((x, i) => x === b.chemin[i]) && a.prises.length === b.prises.length;

  function jouer(G, j, m) {
    if (G.phase === 'fin') return 'La partie est finie';
    if (j !== G.tour) return 'Ce n’est pas ton tour';
    const ok = coupsPossibles(G, j).find(x => memeCoup(x, m) && x.prises.every(p => m.prises.includes(p)));
    if (!ok) return 'Coup impossible';
    const avant = G.b[ok.chemin[0]];
    G.b = appliquer(G, G.b, ok); G.dernier = ok; G.nCoups++;
    G.sansPrise = ok.prises.length || !estDame(avant) ? 0 : G.sansPrise + 1;
    G.evts.push({ k: ok.prises.length ? 'prise' : 'coup', n: ok.prises.length, promo: !estDame(avant) && estDame(G.b[ok.chemin[ok.chemin.length - 1]]) });
    G.tour = 3 - j;
    if (!coupsPossibles(G, G.tour).length) { G.phase = 'fin'; G.gagnant = j; G.evts.push({ k: 'fin', g: j }); return; }
    if (G.sansPrise >= 50) { G.phase = 'fin'; G.gagnant = 3; G.evts.push({ k: 'fin', g: 3 }); return; } // 25 coups de dames chacun sans prise : nul
    G.evts.push({ k: 'tour', j: G.tour });
  }

  /* ----- L'ordinateur : il regarde plusieurs coups à l'avance ----- */
  function noter(G, b, j) {
    const N = G.N; let s = 0;
    for (let i = 0; i < N * N; i++) {
      const v = b[i]; if (!v) continue;
      const r = Math.floor(i / N), c = i % N, moi = camp(v) === j ? 1 : -1;
      let val = estDame(v) ? 32 : 10;
      if (!estDame(v)) val += (camp(v) === 1 ? (N - 1 - r) : r) * .6;   // un pion avancé vaut plus
      if (c === 0 || c === N - 1) val -= .4;                              // les bords protègent mais bloquent
      if (!estDame(v) && (camp(v) === 1 ? r === N - 1 : r === 0)) val += 1.2; // garder sa dernière ligne
      s += moi * val;
    }
    return s;
  }
  function chercher(G, b, prof, alpha, beta, j, tour, compteur) {
    compteur.n++;
    const ms = coupsPossibles(G, tour, b);
    if (!ms.length) return tour === j ? -10000 - prof : 10000 + prof;
    if (prof <= 0 || compteur.n > compteur.max) {
      // on ne s'arrête pas au milieu d'une série de prises
      if (ms[0].prises.length && prof > -3 && compteur.n <= compteur.max) {} else return noter(G, b, j);
    }
    let best = tour === j ? -Infinity : Infinity;
    for (const m of ms) {
      const v = chercher(G, appliquer(G, b, m), prof - 1, alpha, beta, j, 3 - tour, compteur);
      if (tour === j) { if (v > best) best = v; if (v > alpha) alpha = v; } else { if (v < best) best = v; if (v < beta) beta = v; }
      if (alpha >= beta) break;
    }
    return best;
  }
  const PROF = { facile: 2, moyen: 4, difficile: 6 };
  function ordinateur(G, niveau) {
    const j = G.tour, ms = coupsPossibles(G, j); if (!ms.length) return null;
    if (niveau === 'facile' && Math.random() < .3) return ms[Math.floor(Math.random() * ms.length)];
    const compteur = { n: 0, max: niveau === 'difficile' ? (G.N > 8 ? 120000 : 250000) : 60000 }, prof = PROF[niveau] || 4;
    let best = null;
    for (const m of ms.sort(() => Math.random() - .5)) {
      const v = chercher(G, appliquer(G, G.b, m), prof - 1, -Infinity, Infinity, j, 3 - j, compteur) + Math.random() * (niveau === 'difficile' ? .1 : 1.5);
      if (!best || v > best.v) best = { m, v };
    }
    return best.m;
  }
  const api = { VARIANTES, camp, estDame, creer, jouer, coupsPossibles, ordinateur };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
