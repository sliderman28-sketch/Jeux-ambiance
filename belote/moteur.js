/* =====================================================================
   BELOTE ET COINCHE — les règles et les robots
   4 joueurs, 2 équipes face à face : places 0 et 2 contre 1 et 3.
   Les cartes : 'V♠' = valet de pique… couleurs ♠ ♥ ♦ ♣, valeurs 7 8 9 10 V D R A.
   ===================================================================== */
(function () {
  const COUL = ['♠', '♥', '♦', '♣'], VAL = ['7', '8', '9', '10', 'V', 'D', 'R', 'A'];
  // les points et la force de chaque carte, à l'atout et hors atout
  const PTS_ATOUT = { V: 20, 9: 14, A: 11, 10: 10, R: 4, D: 3, 8: 0, 7: 0 }, PTS = { A: 11, 10: 10, R: 4, D: 3, V: 2, 9: 0, 8: 0, 7: 0 };
  const ORD_ATOUT = ['7', '8', 'D', 'R', '10', 'A', '9', 'V'], ORD = ['7', '8', '9', 'V', 'D', 'R', '10', 'A'];
  const ORD_SEQ = ['7', '8', '9', '10', 'V', 'D', 'R', 'A']; // l'ordre pour les suites (annonces)
  const val = c => c.slice(0, -1), coul = c => c.slice(-1);
  const points = (c, at) => coul(c) === at ? PTS_ATOUT[val(c)] : PTS[val(c)];
  const force = (c, at) => coul(c) === at ? 100 + ORD_ATOUT.indexOf(val(c)) : ORD.indexOf(val(c));
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const equipe = k => k % 2;
  const NOMS_ROBOTS = ['Atout', 'Rebelote', 'Capot', 'Coinchou'];

  /* ----- Créer une partie ----- */
  function creer(opt, joueurs) {
    joueurs = joueurs.slice(0, 4);
    let n = 0; while (joueurs.length < 4) joueurs.push({ id: 'robot' + n, nom: '🤖 ' + NOMS_ROBOTS[n++], bot: true });
    const G = {
      regles: Object.assign({ mode: 'belote', but: 1000, annonces: true }, opt),
      joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, bot: !!p.bot })),
      scores: [0, 0], donneur: 3, manche: 0, journal: [], evts: [], historique: []
    };
    nouvelleDonne(G); return G;
  }
  function noter(G, t) { G.journal.unshift(t); G.journal = G.journal.slice(0, 40); }
  function trier(main, at) { return main.sort((a, b) => COUL.indexOf(coul(a)) - COUL.indexOf(coul(b)) || (coul(a) === at ? ORD_ATOUT.indexOf(val(a)) - ORD_ATOUT.indexOf(val(b)) : ORD.indexOf(val(a)) - ORD.indexOf(val(b)))); }
  function nouvelleDonne(G) {
    G.manche++; G.donneur = (G.donneur + 1) % 4;
    const paquet = melanger([].concat(...COUL.map(c => VAL.map(v => v + c))));
    G.atout = null; G.preneur = -1; G.contrat = null; G.coinche = 0; G.pli = []; G.plis = [[], []]; G.dernierPli = null; G.belote = [false, false, false, false]; G.beloteAnnoncee = -1;
    G.annonces = null; G.fin = null; G.premier = (G.donneur + 1) % 4; G.tour = G.premier; G.passes = 0;
    if (G.regles.mode === 'coinche') {
      G.mains = [0, 1, 2, 3].map(k => paquet.slice(k * 8, k * 8 + 8)); G.talon = [];
      G.phase = 'encheres'; G.encheres = []; G.meilleure = null;
    } else {
      // belote classique : 5 cartes chacun, puis on retourne une carte
      G.mains = [0, 1, 2, 3].map(k => paquet.slice(k * 5, k * 5 + 5)); G.retournee = paquet[20]; G.talon = paquet.slice(21);
      G.phase = 'prise'; G.tourPrise = 1;
    }
    G.mains.forEach(m => trier(m, null));
    G.evts.push({ k: 'donne' });
    noter(G, `Donne n°${G.manche} : ${G.joueurs[G.donneur].nom} distribue.`);
  }

  /* ----- Les cartes qu'on a le droit de jouer ----- */
  function maitreDuPli(G) {
    if (!G.pli.length) return -1;
    let best = 0; const dem = coul(G.pli[0].c);
    G.pli.forEach((x, i) => { const b = G.pli[best].c; if ((coul(x.c) === G.atout && (coul(b) !== G.atout || force(x.c, G.atout) > force(b, G.atout))) || (coul(x.c) === dem && coul(b) !== G.atout && force(x.c, G.atout) > force(b, G.atout))) best = i; });
    return best;
  }
  function jouables(G, k) {
    const main = G.mains[k], at = G.atout;
    if (!G.pli.length) return main.slice();
    const dem = coul(G.pli[0].c), atouts = main.filter(c => coul(c) === at);
    const plusFortAtout = () => { const ap = G.pli.filter(x => coul(x.c) === at); return ap.length ? Math.max(...ap.map(x => force(x.c, at))) : -1; };
    if (dem === at) { // on joue atout : il faut monter si on peut
      if (!atouts.length) return main.slice();
      const m = plusFortAtout(), mieux = atouts.filter(c => force(c, at) > m);
      return mieux.length ? mieux : atouts;
    }
    const memeCouleur = main.filter(c => coul(c) === dem);
    if (memeCouleur.length) return memeCouleur;
    // on n'a pas la couleur : si le partenaire est maître, on peut se défausser librement
    const mi = maitreDuPli(G), partenaireMaitre = G.pli[mi].k === (k + 2) % 4;
    if (partenaireMaitre || !atouts.length) return main.slice();
    // sinon il faut couper, et surcouper si un adversaire a déjà coupé
    const m = plusFortAtout(), mieux = atouts.filter(c => force(c, at) > m);
    return m >= 0 ? (mieux.length ? mieux : (main.filter(c => coul(c) !== at).length ? main.slice() : atouts)) : atouts;
  }

  /* ----- Les annonces (tierce, cinquante, cent, carrés) ----- */
  function annoncesDe(main) {
    const r = [];
    ['V', '9', 'A', '10', 'R', 'D'].forEach(v => { if (COUL.every(c => main.includes(v + c))) r.push({ n: v === 'V' ? 'Carré de valets' : v === '9' ? 'Carré de 9' : 'Carré de ' + ({ A: 'as', 10: '10', R: 'rois', D: 'dames' }[v]), p: v === 'V' ? 200 : v === '9' ? 150 : 100, h: 10 + ORD_SEQ.indexOf(v) }); });
    COUL.forEach(c => {
      let suite = 0;
      for (let i = 0; i <= ORD_SEQ.length; i++) {
        if (i < ORD_SEQ.length && main.includes(ORD_SEQ[i] + c)) { suite++; continue; }
        if (suite >= 3) r.push({ n: suite >= 5 ? 'Cent' : suite === 4 ? 'Cinquante' : 'Tierce', p: suite >= 5 ? 100 : suite === 4 ? 50 : 20, h: i - 1, c });
        suite = 0;
      }
    });
    return r;
  }
  function calculerAnnonces(G) {
    if (!G.regles.annonces) return;
    const parJ = G.mains.map(m => annoncesDe(m));
    // seule l'équipe qui a la meilleure annonce marque les siennes
    let best = null;
    parJ.forEach((l, k) => l.forEach(a => { if (!best || a.p > best.p || (a.p === best.p && a.h > best.h)) best = { p: a.p, h: a.h, k }; }));
    if (!best) { G.annonces = { eq: -1, total: 0, liste: [] }; return; }
    const eq = equipe(best.k), liste = [];
    parJ.forEach((l, k) => { if (equipe(k) === eq) l.forEach(a => liste.push({ k, n: a.n, p: a.p })); });
    G.annonces = { eq, total: liste.reduce((s, a) => s + a.p, 0), liste };
    liste.forEach(a => noter(G, `${G.joueurs[a.k].nom} annonce : ${a.n} (${a.p})`));
    G.evts.push({ k: 'annonces', eq, liste });
  }

  /* ----- Les actions ----- */
  function action(G, id, a, d) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas dans cette partie';
    d = d || {};
    if (a === 'suivante') { if (G.phase !== 'finDonne') return 'La donne n’est pas finie'; nouvelleDonne(G); return; }
    if (G.tour !== k) return 'Ce n’est pas ton tour';
    if (G.phase === 'prise') {
      if (a === 'passer') {
        G.evts.push({ k: 'parole', qui: k, t: 'Je passe' });
        G.tour = (G.tour + 1) % 4;
        if (G.tour === G.premier) {
          if (G.tourPrise === 1) G.tourPrise = 2;
          else { noter(G, 'Tout le monde a passé : on redistribue.'); G.evts.push({ k: 'redonne' }); G.donneur = (G.donneur + 3) % 4; G.manche--; nouvelleDonne(G); }
        }
        return;
      }
      if (a === 'prendre') {
        const at = G.tourPrise === 1 ? coul(G.retournee) : d.c;
        if (!COUL.includes(at)) return 'Choisis une couleur';
        if (G.tourPrise === 2 && at === coul(G.retournee)) return 'Au deuxième tour, il faut choisir une autre couleur';
        G.atout = at; G.preneur = k;
        // le preneur reçoit la carte retournée + 2 cartes, les autres 3 cartes
        G.mains[k].push(G.retournee);
        let t = 0; for (let i = 1; i <= 4; i++) { const p = (G.donneur + i) % 4; const n = p === k ? 2 : 3; G.mains[p].push(...G.talon.slice(t, t + n)); t += n; }
        G.contrat = { v: 82, c: at };
        noter(G, `${G.joueurs[k].nom} prend à ${at} !`); G.evts.push({ k: 'prise', qui: k, c: at });
        commencerJeu(G); return;
      }
      return 'Prends ou passe';
    }
    if (G.phase === 'encheres') {
      if (a === 'passer') {
        G.encheres.push({ k, t: 'passe' }); G.evts.push({ k: 'parole', qui: k, t: 'Je passe' }); G.passes++;
        if (!G.meilleure && G.passes >= 4) { noter(G, 'Personne n’a parlé : on redistribue.'); G.evts.push({ k: 'redonne' }); G.donneur = (G.donneur + 3) % 4; G.manche--; nouvelleDonne(G); return; }
        if (G.meilleure && G.passes >= 3) return finEncheres(G);
        G.tour = (G.tour + 1) % 4; return;
      }
      if (a === 'annoncer') {
        const v = +d.v, c = d.c;
        if (!COUL.includes(c)) return 'Choisis une couleur d’atout';
        if (!((v >= 80 && v <= 160 && v % 10 === 0) || v === 250)) return 'Contrat impossible';
        if (G.meilleure && v <= G.meilleure.v) return 'Il faut annoncer plus que ' + G.meilleure.v;
        if (G.coinche) return 'Le contrat est coinché';
        G.meilleure = { v, c, k }; G.passes = 0; G.encheres.push({ k, v, c });
        G.evts.push({ k: 'parole', qui: k, t: (v === 250 ? 'Capot' : v) + ' ' + c });
        G.tour = (G.tour + 1) % 4; return;
      }
      if (a === 'coincher') {
        if (!G.meilleure || equipe(G.meilleure.k) === equipe(k)) return 'On ne coinche que l’autre équipe';
        if (G.coinche) return 'Déjà coinché';
        G.coinche = 1; G.evts.push({ k: 'parole', qui: k, t: 'Coinche !' }); noter(G, `${G.joueurs[k].nom} coinche !`);
        // l'équipe coinchée peut surcoincher : on passe au preneur
        G.tour = G.meilleure.k; G.attenteSurcoinche = true; return;
      }
      if (a === 'surcoincher' || (a === 'passerSurcoinche')) {
        if (!G.attenteSurcoinche) return 'Pas maintenant';
        if (a === 'surcoincher') { G.coinche = 2; G.evts.push({ k: 'parole', qui: k, t: 'Surcoinche !' }); noter(G, `${G.joueurs[k].nom} surcoinche !`); }
        G.attenteSurcoinche = false; return finEncheres(G);
      }
      return 'Annonce, passe ou coinche';
    }
    if (G.phase === 'jeu') {
      if (a === 'belote') return; // l'annonce de la belote se fait toute seule
      if (a !== 'jouer') return 'Joue une carte';
      const c = d.c; if (!G.mains[k].includes(c)) return 'Tu n’as pas cette carte';
      if (!jouables(G, k).includes(c)) {
        const dem = G.pli.length ? coul(G.pli[0].c) : null;
        return dem && G.mains[k].some(x => coul(x) === dem) ? `Tu dois jouer ${dem}` : 'Tu dois couper (et monter à l’atout si tu peux)';
      }
      G.mains[k].splice(G.mains[k].indexOf(c), 1); G.pli.push({ k, c });
      // belote… rebelote : la dame et le roi d'atout dans la même main
      if (coul(c) === G.atout && (val(c) === 'R' || val(c) === 'D') && G.belote[k] !== 'non') {
        const autre = (val(c) === 'R' ? 'D' : 'R') + G.atout;
        if (G.belote[k] === 'belote') { G.belote[k] = 'rebelote'; G.evts.push({ k: 'parole', qui: k, t: 'Rebelote !' }); }
        else if (G.mains[k].includes(autre)) { G.belote[k] = 'belote'; G.beloteAnnoncee = k; G.evts.push({ k: 'parole', qui: k, t: 'Belote !' }); }
      }
      G.evts.push({ k: 'carte', qui: k, c });
      if (G.pli.length < 4) { G.tour = (G.tour + 1) % 4; return; }
      // le pli est complet
      const g = G.pli[maitreDuPli(G)].k, pts = G.pli.reduce((s, x) => s + points(x.c, G.atout), 0);
      G.plis[equipe(g)].push(G.pli.map(x => x.c)); G.dernierPli = { cartes: G.pli.slice(), gagnant: g, pts };
      G.evts.push({ k: 'pli', qui: g }); G.pli = []; G.tour = g;
      if (G.mains.every(m => !m.length)) finDonne(G, g);
      return;
    }
    return 'Pas maintenant';
  }
  function finEncheres(G) {
    const m = G.meilleure; G.atout = m.c; G.preneur = m.k; G.contrat = m;
    noter(G, `Contrat : ${G.joueurs[m.k].nom}, ${m.v === 250 ? 'capot' : m.v} à ${m.c}${G.coinche === 2 ? ' surcoinché' : G.coinche ? ' coinché' : ''}.`);
    G.evts.push({ k: 'contrat', qui: m.k, v: m.v, c: m.c });
    commencerJeu(G);
  }
  function commencerJeu(G) {
    G.mains.forEach(m => trier(m, G.atout));
    G.phase = 'jeu'; G.tour = G.premier; G.pli = [];
    G.belote = [0, 1, 2, 3].map(k => G.mains[k].includes('R' + G.atout) && G.mains[k].includes('D' + G.atout) ? false : 'non');
    calculerAnnonces(G);
  }

  /* ----- Compter les points de la donne ----- */
  function finDonne(G, dernier) {
    const pe = equipe(G.preneur), pts = [0, 1].map(e => G.plis[e].reduce((s, p) => s + p.reduce((t, c) => t + points(c, G.atout), 0), 0));
    pts[equipe(dernier)] += 10; // dix de der
    const capot = [0, 1].find(e => G.plis[e].length === 8);
    const belote = [0, 1].map(e => G.belote.some((b, k) => b === 'rebelote' && equipe(k) === e) ? 20 : 0);
    const ann = [0, 1].map(e => G.annonces && G.annonces.eq === e ? G.annonces.total : 0);
    const marque = [0, 0], lignes = [[], []];
    if (G.regles.mode === 'coinche') {
      const C = G.contrat, mult = G.coinche === 2 ? 4 : G.coinche ? 2 : 1;
      const fait = C.v === 250 ? capot === pe : pts[pe] + belote[pe] + ann[pe] >= C.v;
      if (fait) {
        marque[pe] = (C.v === 250 ? 250 : C.v) * mult + (C.v === 250 ? 0 : pts[pe]); marque[1 - pe] = mult > 1 ? 0 : pts[1 - pe];
        lignes[pe].push(['Contrat réussi' + (mult > 1 ? ' ×' + mult : ''), marque[pe]]);
        if (marque[1 - pe]) lignes[1 - pe].push(['Points des plis', marque[1 - pe]]);
      } else {
        marque[1 - pe] = (160 + (C.v === 250 ? 250 : C.v)) * mult;
        lignes[1 - pe].push(['Contrat chuté' + (mult > 1 ? ' ×' + mult : ''), marque[1 - pe]]);
      }
      G.fin = { fait, capot };
    } else {
      const total = [pts[0] + belote[0] + ann[0], pts[1] + belote[1] + ann[1]];
      if (capot !== undefined) { marque[capot] = 250; lignes[capot].push(['Capot ! (tous les plis)', 250]); }
      else if (total[pe] > total[1 - pe]) { marque[0] = pts[0]; marque[1] = pts[1]; lignes[0].push(['Points des plis', pts[0]]); lignes[1].push(['Points des plis', pts[1]]); }
      else { marque[1 - pe] = 162; lignes[1 - pe].push(['Le preneur est dedans : 162', 162]); }
      G.fin = { fait: capot === pe || (capot === undefined && total[pe] > total[1 - pe]), capot };
    }
    [0, 1].forEach(e => { if (belote[e]) { marque[e] += belote[e]; lignes[e].push(['Belote-rebelote', 20]); } if (ann[e] && !(G.regles.mode === 'belote' && !G.fin.fait && e === pe)) { marque[e] += ann[e]; lignes[e].push(['Annonces', ann[e]]); } });
    G.scores[0] += marque[0]; G.scores[1] += marque[1];
    G.fin.pts = pts; G.fin.marque = marque; G.fin.lignes = lignes;
    G.historique.push(marque.slice());
    noter(G, G.fin.fait ? `Contrat réussi par ${G.joueurs[G.preneur].nom} !` : `${G.joueurs[G.preneur].nom} est dedans !`);
    const finie = G.scores.some(s => s >= G.regles.but);
    G.phase = finie ? 'termine' : 'finDonne';
    if (finie) G.vainqueur = G.scores[0] >= G.scores[1] ? 0 : 1;
    G.evts.push({ k: 'finDonne', fait: G.fin.fait });
  }

  /* =====================================================================
     LES ROBOTS
     ===================================================================== */
  // la force d'une main si tel atout est choisi
  function forceMain(main, at) {
    let f = 0;
    main.forEach(c => { if (coul(c) === at) f += { V: 3.2, 9: 2.4, A: 1.4, 10: 1.1, R: .8, D: .7, 8: .5, 7: .5 }[val(c)]; else if (val(c) === 'A') f += 1.1; else if (val(c) === '10' && main.includes('A' + coul(c))) f += .6; });
    return f;
  }
  function robot(G) {
    const k = G.tour, j = G.joueurs[k]; if (!j || !j.bot) return false;
    const main = G.mains[k], id = j.id;
    if (G.phase === 'prise') {
      if (G.tourPrise === 1) { const at = coul(G.retournee); return !action(G, id, forceMain(main.concat([G.retournee]), at) >= 5.2 ? 'prendre' : 'passer'); }
      let best = null; COUL.filter(c => c !== coul(G.retournee)).forEach(c => { const f = forceMain(main, c); if (!best || f > best.f) best = { c, f }; });
      return !action(G, id, best.f >= 4.8 ? 'prendre' : 'passer', { c: best.c });
    }
    if (G.phase === 'encheres') {
      if (G.attenteSurcoinche) return !action(G, id, 'passerSurcoinche');
      let best = null; COUL.forEach(c => { const f = forceMain(main, c); if (!best || f > best.f) best = { c, f }; });
      const vise = Math.min(160, Math.floor((80 + (best.f - 5) * 18) / 10) * 10);
      const m = G.meilleure;
      // coincher l'adversaire quand on a un gros jeu dans son atout
      if (m && equipe(m.k) !== equipe(k) && !G.coinche && forceMain(main, m.c) >= 4.5 && m.v >= 100) return !action(G, id, 'coincher');
      if (best.f >= 5 && vise >= 80 && (!m || (vise > m.v && equipe(m.k) !== equipe(k)) || (m && equipe(m.k) === equipe(k) && vise >= m.v + 20 && best.c === m.c)))
        return !action(G, id, 'annoncer', { v: m ? Math.max(m.v + 10, Math.min(vise, m.v + 10)) : Math.max(80, Math.min(vise, 100)), c: m && equipe(m.k) === equipe(k) ? m.c : best.c });
      return !action(G, id, 'passer');
    }
    if (G.phase === 'jeu') return !action(G, id, 'jouer', { c: choisirCarte(G, k) });
    return false;
  }
  function choisirCarte(G, k) {
    const at = G.atout, ok = jouables(G, k), par = (x, y) => points(x, at) - points(y, at) || force(x, at) - force(y, at);
    // les cartes déjà tombées (pour savoir qui est maître)
    const tombees = [].concat(...G.plis[0], ...G.plis[1], G.pli.map(x => x.c));
    const maitre = c => { const plusFortes = VAL.map(v => v + coul(c)).filter(x => force(x, at) > force(c, at)); return plusFortes.every(x => tombees.includes(x) || G.mains[k].includes(x)); };
    if (!G.pli.length) {
      // on entame : l'atout si on a pris et qu'on a le valet ; sinon un as ou une carte maîtresse ; sinon une petite
      if (equipe(G.preneur) === equipe(k) && ok.some(c => coul(c) === at)) { const m = ok.filter(c => coul(c) === at && maitre(c)); if (m.length && G.mains.some((mm, p) => equipe(p) !== equipe(k) && mm.some(c => coul(c) === at))) return m[0]; }
      const maitresses = ok.filter(c => coul(c) !== at && maitre(c));
      if (maitresses.length) return maitresses.sort(par).pop();
      return ok.filter(c => coul(c) !== at).sort(par)[0] || ok.sort(par)[0];
    }
    const mi = maitreDuPli(G), gagnant = G.pli[mi].k, partenaire = gagnant === (k + 2) % 4;
    const gagne = c => { const sauv = G.pli; G.pli = sauv.concat([{ k, c }]); const r = G.pli[maitreDuPli(G)].k === k; G.pli = sauv; return r; };
    const dernier = G.pli.length === 3;
    if (partenaire && (dernier || maitre(G.pli[mi].c))) return ok.slice().sort(par).pop();  // on charge des points chez le partenaire
    const gagnantes = ok.filter(gagne);
    if (gagnantes.length) return gagnantes.sort((x, y) => force(x, at) - force(y, at))[dernier ? 0 : gagnantes.length - 1];
    return ok.slice().sort(par)[0];
  }
  function robotAttend(G) {
    if (['finDonne', 'termine'].includes(G.phase)) return 0;
    const j = G.joueurs[G.tour]; if (!j || !j.bot) return 0;
    return G.phase === 'jeu' ? (G.pli.length === 0 && G.dernierPli ? 1500 : 800) : 1000;
  }

  /* Ce que tout le monde voit, et ce que chacun voit en privé */
  function public_(G) {
    const P = Object.assign({}, G); delete P.mains; delete P.talon;
    P.nbCartes = G.mains.map(m => m.length);
    return P;
  }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return null; return { k, main: G.mains[k].slice(), jouables: G.phase === 'jeu' && G.tour === k ? jouables(G, k) : [] }; }

  const api = { COUL, VAL, val, coul, points, creer, action, robot, robotAttend, jouables, maitreDuPli, annoncesDe, public: public_, prive, equipe };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
