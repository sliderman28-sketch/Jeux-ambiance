/* =====================================================================
   REVERSI — les règles et l'ordinateur
   Le plateau : N × N cases (0 = vide, 1 ou 2 = le pion du joueur 1 ou 2).
   On pose un pion de façon à encadrer des pions adverses en ligne
   (horizontale, verticale ou diagonale) : ils se retournent et changent de camp.
   ===================================================================== */
(function () {
  const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  function creer(opt, premier) {
    const N = +opt.taille || 8, b = Array(N * N).fill(0), m = N / 2, p = premier === 2 ? 2 : 1, q = 3 - p;
    // position de départ : 4 pions en croix au centre (celui qui commence a les noirs)
    b[(m - 1) * N + m] = p; b[m * N + m - 1] = p; b[(m - 1) * N + m - 1] = q; b[m * N + m] = q;
    return { N, b, tour: p, noir: p, anti: opt.variante === 'anti', phase: 'jouer', gagnant: 0, dernier: -1, retournes: [], evts: [], nbCoups: 0 };
  }
  // les pions retournés si le joueur j pose en i
  function retournes(G, j, i) {
    const N = G.N, b = G.b; if (b[i]) return [];
    const r0 = Math.floor(i / N), c0 = i % N, res = [];
    for (const [dr, dc] of DIRS) {
      const ligne = []; let r = r0 + dr, c = c0 + dc;
      while (r >= 0 && r < N && c >= 0 && c < N && b[r * N + c] === 3 - j) { ligne.push(r * N + c); r += dr; c += dc; }
      if (ligne.length && r >= 0 && r < N && c >= 0 && c < N && b[r * N + c] === j) res.push(...ligne);
    }
    return res;
  }
  function coupsPossibles(G, j) { const l = []; for (let i = 0; i < G.N * G.N; i++) if (!G.b[i] && retournes(G, j, i).length) l.push(i); return l; }
  const compte = (G, j) => G.b.filter(v => v === j).length;
  function jouer(G, j, m) {
    if (G.phase === 'fin') return 'La partie est finie';
    if (j !== G.tour) return 'Ce n’est pas ton tour';
    const i = m.i, r = retournes(G, j, i);
    if (!r.length) return 'Il faut encadrer au moins un pion adverse';
    G.b[i] = j; r.forEach(k => G.b[k] = j); G.dernier = i; G.retournes = r; G.nbCoups++;
    G.evts.push({ k: 'pose', j, i, n: r.length });
    // au suivant ; s'il ne peut pas jouer il passe ; si personne ne peut, c'est fini
    const adv = 3 - j;
    if (coupsPossibles(G, adv).length) { G.tour = adv; G.evts.push({ k: 'tour', j: adv }); return; }
    if (coupsPossibles(G, j).length) { G.evts.push({ k: 'passe', j: adv }); G.evts.push({ k: 'tour', j }); return; }
    const a = compte(G, 1), b = compte(G, 2);
    G.phase = 'fin'; G.gagnant = a === b ? 3 : (a > b) !== G.anti ? 1 : 2;
    G.evts.push({ k: 'fin', g: G.gagnant });
  }

  /* ----- L'ordinateur : recherche alpha-bêta ----- */
  // la valeur des cases : les coins sont précieux, les cases à côté des coins dangereuses
  function poids(N) {
    const w = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const bordR = r === 0 || r === N - 1, bordC = c === 0 || c === N - 1, presR = r === 1 || r === N - 2, presC = c === 1 || c === N - 2;
      let v = 1;
      if (bordR && bordC) v = 100;
      else if ((bordR && presC) || (presR && bordC)) v = -25;
      else if (presR && presC) v = -40;
      else if (bordR || bordC) v = 10;
      else if (presR || presC) v = -2;
      w.push(v);
    }
    return w;
  }
  const W = {};
  function evaluer(G, j) {
    const w = W[G.N] || (W[G.N] = poids(G.N)), vides = G.b.filter(v => !v).length;
    let s = 0, disques = 0;
    for (let i = 0; i < G.b.length; i++) { const v = G.b[i]; if (!v) continue; const k = v === j ? 1 : -1; s += k * w[i]; disques += k; }
    const mob = coupsPossibles(G, j).length - coupsPossibles(G, 3 - j).length;
    // en fin de partie, seul le nombre de pions compte
    if (vides < 12) return G.anti ? -disques * 10 - s * .3 : disques * 10 + s * .5;
    return G.anti ? -s * .6 + mob * 3 - disques * 2 : s + mob * 8;
  }
  function copie(G) { return { N: G.N, b: G.b.slice(), anti: G.anti }; }
  function poser(G, j, i) { const r = retournes(G, j, i); G.b[i] = j; r.forEach(k => G.b[k] = j); }
  function alphabeta(G, j, prof, alpha, beta, C) {
    C.n++;
    const coups = coupsPossibles(G, j);
    if (!coups.length) {
      if (!coupsPossibles(G, 3 - j).length) { const d = compte(G, j) - compte(G, 3 - j); return (G.anti ? -d : d) * 1000; }
      return -alphabeta(G, 3 - j, prof, -beta, -alpha, C);
    }
    if (prof === 0 || C.n > C.max) return evaluer(G, j);
    for (const i of coups) {
      const H = copie(G); poser(H, j, i);
      const v = -alphabeta(H, 3 - j, prof - 1, -beta, -alpha, C);
      if (v >= beta) return beta; if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function ordinateur(G, niveau) {
    const j = G.tour, coups = coupsPossibles(G, j); if (!coups.length) return null;
    if (niveau === 'facile' && Math.random() < .3) return { i: coups[Math.floor(Math.random() * coups.length)] };
    const prof = niveau === 'facile' ? 1 : niveau === 'moyen' ? 3 : (G.N <= 6 ? 7 : G.N >= 10 ? 4 : 5), C = { n: 0, max: niveau === 'difficile' ? 60000 : 20000 };
    let best = null;
    for (const i of coups.sort(() => Math.random() - .5)) {
      const H = copie(G); poser(H, j, i);
      const v = -alphabeta(H, 3 - j, prof - 1, -Infinity, best ? -best.v : Infinity, C) + (niveau === 'facile' ? Math.random() * 20 : 0);
      if (!best || v > best.v) best = { i, v };
    }
    return { i: best.i };
  }
  const api = { creer, jouer, ordinateur, coupsPossibles, retournes, compte };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
