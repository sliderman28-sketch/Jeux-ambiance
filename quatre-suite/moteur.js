/* =====================================================================
   QUATRE À LA SUITE — les règles et l'ordinateur
   La grille : des colonnes où l'on fait tomber des jetons. Le premier
   qui aligne 4 jetons (ou 5 dans la variante « 5 à la suite »)
   à l'horizontale, à la verticale ou en diagonale gagne.
   Les cases sont numérotées ligne par ligne en partant du BAS :
   case = ligne × nombre de colonnes + colonne. 0 = vide, 1 et 2 = joueurs, 3 = mur.
   ===================================================================== */
(function () {
  const VARIANTES = {
    classique: { nom: 'Classique', L: 7, H: 6, N: 4 },
    popout: { nom: 'Pop Out', L: 7, H: 6, N: 4, pop: true },
    cinq: { nom: '5 à la suite', L: 9, H: 7, N: 5 },
    grande: { nom: 'Grande grille', L: 8, H: 7, N: 4 },
    magique: { nom: 'Jetons magiques', L: 7, H: 6, N: 4, pouvoirs: true }
  };
  const POUVOIRS = { enclume: { n: 'Enclume', e: '🔨', d: 'Écrase tous les jetons de la colonne' }, bombe: { n: 'Bombe', e: '💣', d: 'Fait exploser un jeton adverse' }, mur: { n: 'Mur', e: '🧱', d: 'Un jeton gris à personne, et tu rejoues' }, double: { n: 'Double', e: '✌️', d: 'Pose deux jetons d’affilée' } };

  function creer(variante, premier) {
    const V = VARIANTES[variante] || VARIANTES.classique;
    return { variante, L: V.L, H: V.H, N: V.N, pop: !!V.pop, pouvoirs: !!V.pouvoirs, grille: Array(V.L * V.H).fill(0), tour: premier || 1, phase: 'jouer', gagnant: 0, ligne: [], dernier: null, nCoups: 0,
      reserve: V.pouvoirs ? { 1: { enclume: 1, bombe: 1, mur: 1, double: 1 }, 2: { enclume: 1, bombe: 1, mur: 1, double: 1 } } : null, double: 0, evts: [] };
  }
  const hauteur = (G, c) => { for (let r = 0; r < G.H; r++) if (!G.grille[r * G.L + c]) return r; return G.H; };
  // les jetons tombent : on retire les trous dans chaque colonne
  function tasser(G, c) {
    const col = []; for (let r = 0; r < G.H; r++) { const v = G.grille[r * G.L + c]; if (v) col.push(v); }
    for (let r = 0; r < G.H; r++) G.grille[r * G.L + c] = col[r] || 0;
  }

  /* ----- Chercher un alignement : renvoie les cases gagnantes, ou [] ----- */
  const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
  function alignement(G, j) {
    const { L, H, N, grille } = G;
    for (let r = 0; r < H; r++) for (let c = 0; c < L; c++) {
      if (grille[r * L + c] !== j) continue;
      for (const [dc, dr] of DIRS) {
        const cases = [r * L + c]; let rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr < H && cc >= 0 && cc < L && grille[rr * L + cc] === j) { cases.push(rr * L + cc); rr += dr; cc += dc; }
        if (cases.length >= N) { // on ne compte que depuis le début de la ligne
          const pr = r - dr, pc = c - dc;
          if (!(pr >= 0 && pr < H && pc >= 0 && pc < L && grille[pr * L + pc] === j)) return cases;
        }
      }
    }
    return [];
  }
  const pleine = G => G.grille.every(v => v);

  /* ----- Les coups possibles ----- */
  function coups(G, j) {
    const r = [];
    for (let c = 0; c < G.L; c++) if (hauteur(G, c) < G.H) r.push({ t: 'pose', c });
    if (G.pop) for (let c = 0; c < G.L; c++) if (G.grille[c] === j) r.push({ t: 'retire', c });
    return r;
  }

  /* ----- Jouer un coup ----- */
  function jouer(G, j, m) {
    if (G.phase === 'fin') return 'La manche est finie';
    if (j !== G.tour) return 'Ce n’est pas ton tour';
    if (G.phase === 'bombe') {
      if (m.t !== 'cible') return 'Touche un jeton adverse à faire exploser';
      const v = G.grille[m.i]; if (!v || v === j || v === 3) return 'Choisis un jeton de l’adversaire';
      G.grille[m.i] = 0; tasser(G, m.i % G.L); G.evts.push({ k: 'boum', i: m.i }); G.phase = 'jouer'; G.dernier = { t: 'bombe', i: m.i };
      return apres(G, j, false);
    }
    if (m.t === 'bombe') { if (!G.pouvoirs || !G.reserve[j].bombe) return 'Tu n’as plus de bombe'; if (!G.grille.some(v => v && v !== j && v !== 3)) return 'Aucun jeton adverse à faire exploser'; G.reserve[j].bombe--; G.phase = 'bombe'; G.evts.push({ k: 'bombe', j }); return; }
    const c = m.c; if (!(c >= 0 && c < G.L)) return 'Colonne inconnue';
    if (m.t === 'pose' || m.t === 'enclume' || m.t === 'mur' || m.t === 'double') {
      if (m.t !== 'pose') { if (!G.pouvoirs || !G.reserve[j][m.t]) return 'Tu n’as plus ce jeton magique'; }
      if (m.t === 'enclume') {
        G.reserve[j].enclume--; for (let r = 0; r < G.H; r++) G.grille[r * G.L + c] = 0;
        G.grille[c] = j; G.dernier = { t: 'enclume', c, r: 0 }; G.evts.push({ k: 'enclume', c, j }); return apres(G, j, false);
      }
      const h = hauteur(G, c); if (h >= G.H) return 'Cette colonne est pleine';
      if (m.t === 'mur') { G.reserve[j].mur--; G.grille[h * G.L + c] = 3; G.dernier = { t: 'mur', c, r: h }; G.evts.push({ k: 'pose', c, r: h, j: 3 }); return apres(G, j, true); }
      if (m.t === 'double') { G.reserve[j].double--; G.double = 1; }
      G.grille[h * G.L + c] = j; G.dernier = { t: 'pose', c, r: h }; G.evts.push({ k: 'pose', c, r: h, j });
      const encore = G.double > 0 && m.t === 'double'; // le jeton « double » : on rejoue tout de suite
      if (m.t === 'pose' && G.double) G.double = 0;
      return apres(G, j, encore);
    }
    if (m.t === 'retire') {
      if (!G.pop) return 'On ne peut pas retirer de jeton dans cette variante';
      if (G.grille[c] !== j) return 'Tu ne peux retirer qu’un de tes jetons, tout en bas';
      G.grille[c] = 0; tasser(G, c); G.dernier = { t: 'retire', c }; G.evts.push({ k: 'retire', c, j });
      return apres(G, j, false);
    }
    return 'Coup inconnu';
  }
  function apres(G, j, rejoue) {
    G.nCoups++;
    const a = 3 - j, lj = alignement(G, j), la = alignement(G, a);
    // si le coup fait gagner les deux joueurs (en retirant un jeton par exemple), c'est celui qui a joué qui gagne
    if (lj.length) { fin(G, j, lj); return; }
    if (la.length) { fin(G, a, la); return; }
    if (pleine(G) && !(G.pop && coups(G, a).length)) { fin(G, 3, []); return; }
    if (!rejoue) G.tour = a;
    if (!coups(G, G.tour).length && !(G.pouvoirs)) { fin(G, 3, []); return; }
    G.evts.push({ k: 'tour', j: G.tour });
  }
  function fin(G, g, ligne) { G.phase = 'fin'; G.gagnant = g; G.ligne = ligne; G.evts.push({ k: 'fin', g }); }

  /* =====================================================================
     L'ORDINATEUR : il essaie les coups à l'avance (méthode « minimax »)
     et note chaque position : les alignements presque faits valent des points.
     ===================================================================== */
  function noter(G, j) {
    const { L, H, N, grille } = G, a = 3 - j; let s = 0;
    // un bonus pour la colonne du milieu
    const mid = (L - 1) / 2;
    for (let r = 0; r < H; r++) for (let c = 0; c < L; c++) { const v = grille[r * L + c]; if (v === j) s += 3 - Math.abs(c - mid) * .6; else if (v === a) s -= 3 - Math.abs(c - mid) * .6; }
    for (let r = 0; r < H; r++) for (let c = 0; c < L; c++) for (const [dc, dr] of DIRS) {
      const er = r + dr * (N - 1), ec = c + dc * (N - 1); if (er < 0 || er >= H || ec < 0 || ec >= L) continue;
      let mi = 0, ad = 0;
      for (let k = 0; k < N; k++) { const v = grille[(r + dr * k) * L + c + dc * k]; if (v === j) mi++; else if (v === a) ad++; else if (v === 3) { mi = -99; break; } }
      if (mi < 0) continue;
      if (mi && !ad) s += mi === N - 1 ? 50 : mi === N - 2 ? 8 : 1;
      else if (ad && !mi) s -= ad === N - 1 ? 60 : ad === N - 2 ? 9 : 1;
    }
    return s;
  }
  function copie(G) { return { L: G.L, H: G.H, N: G.N, pop: G.pop, pouvoirs: false, grille: G.grille.slice(), tour: G.tour, phase: 'jouer', gagnant: 0, ligne: [], nCoups: G.nCoups, double: 0, evts: [] }; }
  function chercher(G, prof, alpha, beta, j, compteur) {
    compteur.n++;
    if (G.phase === 'fin') return G.gagnant === j ? 100000 + prof : G.gagnant === 3 ? 0 : -100000 - prof;
    if (prof === 0 || compteur.n > compteur.max) return noter(G, j);
    const ms = ordonner(G, coups(G, G.tour));
    if (!ms.length) return 0;
    const maxi = G.tour === j;
    let best = maxi ? -Infinity : Infinity;
    for (const m of ms) {
      const g = copie(G); jouer(g, G.tour, m);
      const v = chercher(g, prof - 1, alpha, beta, j, compteur);
      if (maxi) { if (v > best) best = v; if (best > alpha) alpha = best; } else { if (v < best) best = v; if (best < beta) beta = best; }
      if (alpha >= beta) break;
    }
    return best;
  }
  // on regarde d'abord les colonnes du milieu (ça accélère beaucoup la recherche)
  function ordonner(G, ms) { const mid = (G.L - 1) / 2; return ms.slice().sort((a, b) => (a.t === 'retire') - (b.t === 'retire') || Math.abs(a.c - mid) - Math.abs(b.c - mid)); }
  const PROF = { facile: 2, moyen: 4, difficile: 7 };
  function ordinateur(G, niveau) {
    const j = G.tour;
    if (G.phase === 'bombe') { // la bombe : on fait exploser le jeton adverse le mieux placé
      let best = null; G.grille.forEach((v, i) => { if (v && v !== j && v !== 3) { const g = copie(G); g.grille[i] = 0; tasser(g, i % G.L); const s = noter(g, j); if (!best || s > best.s) best = { i, s }; } });
      return { t: 'cible', i: best.i };
    }
    const ms = coups(G, j);
    // 1. gagner tout de suite ; 2. empêcher l'adversaire de gagner (sauf au niveau facile, parfois distrait)
    for (const m of ms) { const g = copie(G); jouer(g, j, m); if (g.phase === 'fin' && g.gagnant === j) return m; }
    if (niveau === 'facile' && Math.random() < .35) return ms[Math.floor(Math.random() * ms.length)];
    // les jetons magiques : l'enclume ou la bombe si l'adversaire menace de gagner
    if (G.pouvoirs && G.reserve[j]) {
      const menace = ms.find(m => { const g = copie(G); g.tour = 3 - j; jouer(g, 3 - j, m); return g.phase === 'fin' && g.gagnant === 3 - j; });
      if (menace && G.reserve[j].bombe && niveau !== 'facile' && Math.random() < .5) return { t: 'bombe' };
    }
    const prof = (G.L > 7 && niveau === 'difficile') ? 5 : (PROF[niveau] || 4), compteur = { n: 0, max: niveau === 'difficile' ? 900000 : 200000 };
    let best = null;
    for (const m of ordonner(G, ms)) {
      const g = copie(G); jouer(g, j, m);
      const v = chercher(g, prof - 1, -Infinity, Infinity, j, compteur) + (niveau === 'difficile' ? 0 : Math.random() * (niveau === 'facile' ? 40 : 6));
      if (!best || v > best.v) best = { m, v };
    }
    return best ? best.m : ms[0];
  }

  const api = { VARIANTES, POUVOIRS, creer, jouer, coups, hauteur, alignement, ordinateur };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
