/* =====================================================================
   ÉCHECS — les règles complètes et l'ordinateur
   L'échiquier : 64 cases, numérotées de 0 (a8, en haut à gauche) à 63 (h1).
   Les pièces : P pion, N cavalier, B fou, R tour, Q dame, K roi.
   En MAJUSCULE les blancs (joueur 1), en minuscule les noirs (joueur 2).
   ===================================================================== */
(function () {
  const blanc = p => p && p === p.toUpperCase(), noir = p => p && p === p.toLowerCase();
  const camp = p => !p ? 0 : blanc(p) ? 1 : 2;
  const ligne = i => i >> 3, col = i => i & 7;
  const nomCase = i => 'abcdefgh'[col(i)] + (8 - ligne(i));
  const CAV = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const ROI = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const FOU = [[-1, -1], [-1, 1], [1, -1], [1, 1]], TOUR = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

  // la rangée du fond : classique, ou tirée au sort (échecs 960, règles de Fischer)
  function rangee960() {
    const r = Array(8).fill(null), libres = () => r.map((x, i) => x ? -1 : i).filter(i => i >= 0), hasard = t => t[Math.floor(Math.random() * t.length)];
    r[hasard([0, 2, 4, 6])] = 'b'; r[hasard([1, 3, 5, 7])] = 'b';
    r[hasard(libres())] = 'q'; r[hasard(libres())] = 'n'; r[hasard(libres())] = 'n';
    const l = libres(); r[l[0]] = 'r'; r[l[1]] = 'k'; r[l[2]] = 'r';
    return r;
  }
  function creer(opt, premier) {
    const fond = opt.variante === 'fischer' ? rangee960() : ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    const b = Array(64).fill('');
    for (let c = 0; c < 8; c++) { b[c] = fond[c]; b[8 + c] = 'p'; b[48 + c] = 'P'; b[56 + c] = fond[c].toUpperCase(); }
    const tours = fond.map((p, c) => p === 'r' ? c : -1).filter(c => c >= 0), roiC = fond.indexOf('k');
    const minutes = +opt.pendule || 0;
    // aux échecs, ce sont toujours les blancs qui commencent : le « premier » choisit qui a les blancs
    const qui = premier === 2 ? 2 : 1;
    const G = { variante: opt.variante || 'classique', b, tour: qui, roque: { 1: { petit: true, grand: true }, 2: { petit: true, grand: true } }, toursC: { grand: tours[0], petit: tours[1] }, roiC,
      ep: -1, demi: 0, coupN: 1, phase: 'jouer', gagnant: 0, raison: '', dernier: null, evts: [], notation: [], vus: {}, pris: { 1: [], 2: [] },
      blancs: qui, pendule: minutes ? { temps: { 1: minutes * 60000, 2: minutes * 60000 }, depuis: 0, bonus: (+opt.increment || 0) * 1000 } : null };
    G.vus[cle(G)] = 1;
    return G;
  }
  // « joueur » (celui qui a les blancs ou les noirs) ↔ « couleur » (1 blancs, 2 noirs)
  const couleurDe = (G, j) => G.blancs === 1 ? j : 3 - j, joueurDe = (G, c) => G.blancs === 1 ? c : 3 - c;

  /* ----- Une case est-elle attaquée par la couleur « par » ? ----- */
  function attaquee(b, i, par) {
    const r = ligne(i), c = col(i);
    const est = (rr, cc, types) => { if (rr < 0 || rr > 7 || cc < 0 || cc > 7) return false; const p = b[rr * 8 + cc]; return p && camp(p) === par && types.includes(p.toLowerCase()); };
    const dp = par === 1 ? 1 : -1; // un pion blanc attaque vers le haut
    if (est(r + dp, c - 1, 'p') || est(r + dp, c + 1, 'p')) return true;
    if (CAV.some(([a, d]) => est(r + a, c + d, 'n'))) return true;
    if (ROI.some(([a, d]) => est(r + a, c + d, 'k'))) return true;
    for (const [dirs, types] of [[FOU, 'bq'], [TOUR, 'rq']]) for (const [a, d] of dirs) {
      let rr = r + a, cc = c + d;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const p = b[rr * 8 + cc]; if (p) { if (camp(p) === par && types.includes(p.toLowerCase())) return true; break; } rr += a; cc += d; }
    }
    return false;
  }
  const roiDe = (b, coul) => b.indexOf(coul === 1 ? 'K' : 'k');
  const enEchec = (b, coul) => attaquee(b, roiDe(b, coul), 3 - coul);

  /* ----- Les coups possibles pour une couleur ----- */
  function pseudo(G, coul) {
    const b = G.b, res = [];
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p || camp(p) !== coul) continue;
      const t = p.toLowerCase(), r = ligne(i), c = col(i);
      const ajouter = (a, extra) => res.push(Object.assign({ de: i, a }, extra || {}));
      if (t === 'p') {
        const d = coul === 1 ? -1 : 1, depart = coul === 1 ? 6 : 1, fin = coul === 1 ? 0 : 7;
        const promos = a => ligne(a) === fin ? ['q', 'r', 'b', 'n'].forEach(pr => ajouter(a, { promo: pr })) : ajouter(a);
        const un = i + d * 8;
        if (r + d >= 0 && r + d < 8 && !b[un]) { promos(un); if (r === depart && !b[un + d * 8]) ajouter(un + d * 8, { double: true }); }
        for (const dc of [-1, 1]) {
          const cc = c + dc; if (cc < 0 || cc > 7 || r + d < 0 || r + d > 7) continue;
          const a = (r + d) * 8 + cc;
          if (b[a] && camp(b[a]) !== coul) promos(a);
          else if (a === G.ep) ajouter(a, { ep: true });
        }
      } else if (t === 'n' || t === 'k') {
        for (const [a, d] of t === 'n' ? CAV : ROI) { const rr = r + a, cc = c + d; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue; const q = rr * 8 + cc; if (!b[q] || camp(b[q]) !== coul) ajouter(q); }
      } else {
        const dirs = t === 'b' ? FOU : t === 'r' ? TOUR : FOU.concat(TOUR);
        for (const [a, d] of dirs) { let rr = r + a, cc = c + d; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const q = rr * 8 + cc; if (b[q]) { if (camp(b[q]) !== coul) ajouter(q); break; } ajouter(q); rr += a; cc += d; } }
      }
    }
    // le roque (classique ou 960) : le roi va en g ou c, la tour en f ou d
    const rang = coul === 1 ? 7 : 0, roi = rang * 8 + G.roiC;
    if (b[roi] === (coul === 1 ? 'K' : 'k') && !enEchec(b, coul)) for (const cote of ['petit', 'grand']) {
      if (!G.roque[coul][cote]) continue;
      const tc = G.toursC[cote], tour = rang * 8 + tc; if (b[tour] !== (coul === 1 ? 'R' : 'r')) continue;
      const roiF = rang * 8 + (cote === 'petit' ? 6 : 2), tourF = rang * 8 + (cote === 'petit' ? 5 : 3);
      const span = (x, y) => { const a = Math.min(x, y), z = Math.max(x, y); return Array.from({ length: z - a + 1 }, (_, k) => a + k); };
      const doitEtreLibre = new Set(span(roi, roiF).concat(span(tour, tourF))); doitEtreLibre.delete(roi); doitEtreLibre.delete(tour);
      if ([...doitEtreLibre].some(q => b[q])) continue;
      if (span(roi, roiF).some(q => attaquee(b, q, 3 - coul))) continue;
      res.push({ de: roi, a: roiF, roque: cote, tour, tourF });
    }
    return res;
  }
  function appliquer(G, m) {
    const b = G.b.slice(), p = b[m.de], coul = camp(p);
    let pris = b[m.a];
    if (m.roque) { b[m.de] = ''; b[m.tour] = ''; b[m.a] = p; b[m.tourF] = coul === 1 ? 'R' : 'r'; pris = ''; }
    else {
      b[m.a] = m.promo ? (coul === 1 ? m.promo.toUpperCase() : m.promo) : p; b[m.de] = '';
      if (m.ep) { const q = m.a + (coul === 1 ? 8 : -8); pris = b[q]; b[q] = ''; }
    }
    return { b, pris };
  }
  function legaux(G, coul) {
    coul = coul || couleurDe(G, G.tour);
    return pseudo(G, coul).filter(m => !enEchec(appliquer(G, m).b, coul));
  }
  function cle(G) { return G.b.map(p => p || '.').join('') + couleurDe(G, G.tour) + JSON.stringify(G.roque) + G.ep; }

  /* ----- La notation française : R roi, D dame, T tour, F fou, C cavalier ----- */
  const LETTRE = { k: 'R', q: 'D', r: 'T', b: 'F', n: 'C', p: '' };
  function notation(G, m, liste) {
    if (m.roque) return m.roque === 'petit' ? 'O-O' : 'O-O-O';
    const p = G.b[m.de], t = p.toLowerCase(), prise = G.b[m.a] || m.ep;
    let s = LETTRE[t];
    if (t !== 'p') {
      const autres = liste.filter(x => x.a === m.a && x.de !== m.de && G.b[x.de] === p);
      if (autres.length) s += autres.some(x => col(x.de) === col(m.de)) ? (autres.some(x => ligne(x.de) === ligne(m.de)) ? nomCase(m.de) : nomCase(m.de)[1]) : nomCase(m.de)[0];
    } else if (prise) s += nomCase(m.de)[0];
    s += (prise ? 'x' : '') + nomCase(m.a) + (m.promo ? '=' + LETTRE[m.promo] : '');
    return s;
  }

  /* ----- Jouer un coup ----- */
  function jouer(G, j, m) {
    if (G.phase === 'fin') return 'La partie est finie';
    if (j !== G.tour) return 'Ce n’est pas ton tour';
    const coul = couleurDe(G, j), liste = legaux(G, coul);
    const ok = liste.find(x => x.de === m.de && x.a === m.a && (x.promo || '') === (m.promo || (x.promo ? 'q' : '')));
    if (!ok) return 'Coup impossible';
    if (G.pendule) { const now = Date.now(); if (G.pendule.depuis) { G.pendule.temps[coul] -= now - G.pendule.depuis; if (G.pendule.temps[coul] <= 0) { G.pendule.temps[coul] = 0; return finir(G, joueurDe(G, 3 - coul), 'au temps'); } G.pendule.temps[coul] += G.pendule.bonus; } G.pendule.depuis = now; }
    let san = notation(G, ok, liste);
    const { b, pris } = appliquer(G, ok), p = G.b[ok.de];
    // ce qui change après le coup : droits de roque, prise en passant, compteur des 50 coups
    const t = p.toLowerCase();
    if (t === 'k') { G.roque[coul].petit = false; G.roque[coul].grand = false; }
    const rang = coul === 1 ? 7 : 0, autreRang = coul === 1 ? 0 : 7;
    if (t === 'r' && ligne(ok.de) === rang) { if (col(ok.de) === G.toursC.petit) G.roque[coul].petit = false; if (col(ok.de) === G.toursC.grand) G.roque[coul].grand = false; }
    if (pris && ligne(ok.a) === autreRang && pris.toLowerCase() === 'r') { if (col(ok.a) === G.toursC.petit) G.roque[3 - coul].petit = false; if (col(ok.a) === G.toursC.grand) G.roque[3 - coul].grand = false; }
    G.ep = ok.double ? (ok.de + ok.a) / 2 : -1;
    G.demi = t === 'p' || pris ? 0 : G.demi + 1;
    if (pris) G.pris[coul].push(pris);
    G.b = b; G.dernier = { de: ok.de, a: ok.a }; G.tour = 3 - j; if (coul === 2) G.coupN++;
    const adv = 3 - coul, coupsAdv = legaux(G, adv), echec = enEchec(G.b, adv);
    if (echec) san += coupsAdv.length ? '+' : '#';
    G.notation.push(san);
    G.evts.push({ k: ok.roque ? 'roque' : pris ? 'prise' : 'coup', echec, promo: !!ok.promo });
    const k = cle(G); G.vus[k] = (G.vus[k] || 0) + 1;
    if (!coupsAdv.length) return echec ? finir(G, j, 'échec et mat') : finir(G, 3, 'pat');
    if (G.demi >= 100) return finir(G, 3, 'règle des 50 coups');
    if (G.vus[k] >= 3) return finir(G, 3, 'triple répétition');
    if (materielInsuffisant(G.b)) return finir(G, 3, 'matériel insuffisant');
    G.evts.push({ k: 'tour', j: G.tour });
  }
  function finir(G, g, raison) { G.phase = 'fin'; G.gagnant = g; G.raison = raison; G.evts.push({ k: 'fin', g, raison }); }
  function materielInsuffisant(b) {
    const restes = b.filter(p => p && p.toLowerCase() !== 'k').map(p => p.toLowerCase());
    return !restes.length || (restes.length === 1 && 'nb'.includes(restes[0]));
  }
  // la pendule : appelée régulièrement par l'hôte
  function verifierTemps(G) {
    if (!G.pendule || G.phase === 'fin' || !G.pendule.depuis) return false;
    const coul = couleurDe(G, G.tour);
    if (G.pendule.temps[coul] - (Date.now() - G.pendule.depuis) <= 0) { G.pendule.temps[coul] = 0; finir(G, 3 - G.tour, 'au temps'); return true; }
    return false;
  }

  /* =====================================================================
     L'ORDINATEUR : recherche « alpha-bêta » + tables de position des pièces
     ===================================================================== */
  const PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20]
  };
  function evaluer(b, coul) {
    let s = 0, matB = 0, matN = 0;
    for (let i = 0; i < 64; i++) { const p = b[i]; if (!p) continue; const t = p.toLowerCase(), w = blanc(p), v = VAL[t] + (t === 'k' ? 0 : PST[t][w ? i : (7 - ligne(i)) * 8 + col(i)]); s += w ? v : -v; if (t !== 'k' && t !== 'p') { if (w) matB += VAL[t]; else matN += VAL[t]; } }
    // le roi : à l'abri en début de partie, au centre en fin de partie
    const kB = b.indexOf('K'), kN = b.indexOf('k'), fin = matB + matN < 2600;
    const centre = i => Math.max(3 - ligne(i), ligne(i) - 4) + Math.max(3 - col(i), col(i) - 4); // 0 au centre, 6 dans un coin
    if (fin) s += (centre(kN) - centre(kB)) * 10;
    else s += PST.k[kB] - PST.k[(7 - ligne(kN)) * 8 + col(kN)];
    // pour mater : quand un camp a beaucoup plus de matériel, il repousse le roi adverse au bord et rapproche le sien
    const dist = Math.abs(ligne(kB) - ligne(kN)) + Math.abs(col(kB) - col(kN));
    if (fin && s > 250) s += centre(kN) * 25 + (14 - dist) * 8;
    if (fin && s < -250) s -= centre(kB) * 25 + (14 - dist) * 8;
    return coul === 1 ? s : -s;
  }
  // une petite copie de la partie, pour essayer des coups sans toucher à la vraie
  function etatLeger(G, b, coulTour, ep, roque) { return { b, ep, roque, toursC: G.toursC, roiC: G.roiC, tour: 1, blancs: 1, _c: coulTour }; }
  function coupsDe(E, coul) { return pseudo(E, coul).filter(m => !enEchec(appliquer(E, m).b, coul)); }
  function apres(E, m, coul) {
    const { b } = appliquer(E, m), roque = { 1: Object.assign({}, E.roque[1]), 2: Object.assign({}, E.roque[2]) };
    const t = E.b[m.de].toLowerCase(); if (t === 'k') roque[coul] = { petit: false, grand: false };
    return etatLeger(E, b, 3 - coul, m.double ? (m.de + m.a) / 2 : -1, roque);
  }
  const valeurPrise = (E, m) => (E.b[m.a] ? VAL[E.b[m.a].toLowerCase()] * 10 - VAL[E.b[m.de].toLowerCase()] : 0) + (m.promo ? 800 : 0);
  function quiescence(E, coul, alpha, beta, C) {
    C.n++; const tient = evaluer(E.b, coul);
    if (tient >= beta) return beta; if (tient > alpha) alpha = tient;
    if (C.n > C.max) return alpha;
    const ms = coupsDe(E, coul).filter(m => E.b[m.a] || m.promo).sort((a, b) => valeurPrise(E, b) - valeurPrise(E, a));
    for (const m of ms) { const v = -quiescence(apres(E, m, coul), 3 - coul, -beta, -alpha, C); if (v >= beta) return beta; if (v > alpha) alpha = v; }
    return alpha;
  }
  function negamax(E, prof, coul, alpha, beta, C) {
    C.n++;
    const ms = coupsDe(E, coul);
    if (!ms.length) return enEchec(E.b, coul) ? -100000 - prof : 0;
    if (prof <= 0 || C.n > C.max) return quiescence(E, coul, alpha, beta, C);
    ms.sort((a, b) => valeurPrise(E, b) - valeurPrise(E, a));
    for (const m of ms) { const v = -negamax(apres(E, m, coul), prof - 1, 3 - coul, -beta, -alpha, C); if (v >= beta) return beta; if (v > alpha) alpha = v; }
    return alpha;
  }
  const PROF = { facile: 2, moyen: 3, difficile: 4 };
  // « approfondissement progressif » : on réfléchit 1 coup à l'avance, puis 2, puis 3…
  // Si le temps de réflexion est dépassé pendant un niveau, on garde le meilleur coup du niveau précédent
  // (sinon les derniers coups examinés seraient jugés trop vite et paraîtraient meilleurs qu'ils ne sont).
  function ordinateur(G, niveau) {
    const coul = couleurDe(G, G.tour), ms = legaux(G, coul); if (!ms.length) return null;
    if (niveau === 'facile' && Math.random() < .25) return ms[Math.floor(Math.random() * ms.length)];
    const E = etatLeger(G, G.b, coul, G.ep, G.roque), bruit = niveau === 'facile' ? 70 : niveau === 'moyen' ? 12 : 2;
    const C = { n: 0, max: niveau === 'difficile' ? 90000 : niveau === 'moyen' ? 30000 : 6000 };
    const caprice = new Map();
    let ordre = ms.sort((a, b) => valeurPrise(E, b) - valeurPrise(E, a) || Math.random() - .5), choisi = ordre[0];
    for (let prof = 0; prof < (PROF[niveau] || 3); prof++) {
      let best = null, coupe = false; const notes = new Map();
      for (const m of ordre) {
        // chaque coup reçoit un petit « caprice » au hasard (plus grand au niveau facile) pour varier les parties
        if (!caprice.has(m)) caprice.set(m, Math.random() * bruit);
        const seuil = best ? best.v - caprice.get(m) : -Infinity;
        const v = -negamax(apres(E, m, coul), prof, 3 - coul, -Infinity, -seuil, C) + caprice.get(m);
        if (C.n > C.max) { coupe = true; break; }
        notes.set(m, v); if (!best || v > best.v + 1e-9 && v - caprice.get(m) > seuil) best = { m, v };
      }
      if (coupe && prof > 0) break;
      if (best) choisi = best.m;
      if (coupe) break;
      ordre = ordre.slice().sort((a, b) => (notes.get(b) ?? -1e9) - (notes.get(a) ?? -1e9)); // le meilleur coup en premier au niveau suivant
      if (best && best.v > 90000) break; // un mat trouvé : inutile de chercher plus loin
    }
    return { de: choisi.de, a: choisi.a, promo: choisi.promo };
  }
  const api = { _t: () => ({ evaluer, etatLeger, apres, coupsDe, negamax, quiescence, valeurPrise }), creer, jouer, legaux, enEchec, couleurDe, joueurDe, verifierTemps, ordinateur, nomCase, camp };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
