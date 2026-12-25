/* =====================================================================
   RAMI — les règles du jeu (Rami 51 à la française) et les robots
   2 jeux de 52 cartes + 4 jokers. Chacun reçoit 13 cartes.
   À son tour : on pioche (ou on prend la carte de la défausse), on pose
   des combinaisons, puis on jette une carte. Le premier qui n'a plus de
   cartes gagne la manche ; les autres comptent les points de leur main.
   Une carte s'écrit « 7♥1 » (valeur, couleur, n° du jeu) ; un joker « J1 ».
   ===================================================================== */
(function () {
  const COUL = ['♠', '♥', '♦', '♣'], VAL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'];
  const NOMS_ROBOTS = ['Mamie Rose', 'Tonton Jo', 'Lulu', 'Papy Marcel', 'Cousine Léa'];
  const estJoker = c => c[0] === 'J';
  const val = c => estJoker(c) ? 'JK' : c.slice(0, -2);
  const coul = c => estJoker(c) ? '' : c.slice(-2, -1);
  const num = c => VAL.indexOf(val(c)) + 1;                 // A = 1 … R = 13
  // les points d'une carte posée (selon la place qu'elle occupe : r = 1 pour l'As bas, 14 pour l'As haut)
  const ptsRole = r => r === 1 ? 1 : r === 14 ? 11 : r >= 11 ? 10 : r;
  // les points de pénalité d'une carte restée en main
  const penalite = c => estJoker(c) ? 25 : num(c) === 1 ? 11 : Math.min(10, num(c));

  /* ----- Est-ce une combinaison valable ? -----
     Renvoie { type: 'suite' ou 'serie', cartes (dans l'ordre), roles, pts } ou null. */
  function analyser(cartes, maxJ) {
    if (cartes.length < 3) return null;
    const jokers = cartes.filter(estJoker), normales = cartes.filter(c => !estJoker(c));
    if (normales.length < 2 || jokers.length > maxJ) return null;
    // une série (brelan ou carré) : même valeur, couleurs toutes différentes
    const v0 = num(normales[0]);
    if (normales.every(c => num(c) === v0)) {
      const couls = new Set(normales.map(coul));
      if (couls.size === normales.length && cartes.length <= 4) {
        const p = v0 === 1 ? 11 : Math.min(10, v0);
        return { type: 'serie', cartes: normales.concat(jokers), roles: cartes.map(() => v0), pts: p * cartes.length };
      }
    }
    // une suite : même couleur, valeurs qui se suivent (l'As peut être avant le 2 ou après le Roi)
    const s0 = coul(normales[0]);
    if (!normales.every(c => coul(c) === s0)) return null;
    const asIdx = normales.map((c, i) => num(c) === 1 ? i : -1).filter(i => i >= 0);
    let meilleur = null;
    for (let m = 0; m < 1 << asIdx.length; m++) {
      const valeurs = normales.map((c, i) => { const a = asIdx.indexOf(i); return a >= 0 ? ((m >> a) & 1 ? 14 : 1) : num(c); });
      if (new Set(valeurs).size !== valeurs.length) continue;
      let lo = Math.min(...valeurs), hi = Math.max(...valeurs);
      const trous = hi - lo + 1 - valeurs.length;
      if (trous > jokers.length) continue;
      let reste = jokers.length - trous;
      while (reste > 0 && hi < 14) { hi++; reste--; }
      while (reste > 0 && lo > 1) { lo--; reste--; }
      if (reste > 0) continue;
      const ordre = [], roles = []; let j = 0;
      for (let r = lo; r <= hi; r++) { const i = valeurs.indexOf(r); ordre.push(i >= 0 ? normales[i] : jokers[j++]); roles.push(r); }
      const pts = roles.reduce((s, r) => s + ptsRole(r), 0);
      if (!meilleur || pts > meilleur.pts) meilleur = { type: 'suite', cartes: ordre, roles, pts };
    }
    return meilleur;
  }
  const maxJ = G => G.regles.jokers === 'libre' ? 4 : 1;
  // la carte (valeur + couleur) que remplace un joker dans une combinaison
  function roleDuJoker(combo, i) {
    if (combo.type === 'suite') { const s = coul(combo.cartes.find(c => !estJoker(c))), r = combo.roles[i]; return { v: VAL[(r === 14 ? 1 : r) - 1], s }; }
    const pris = combo.cartes.filter(c => !estJoker(c)).map(coul);
    return { v: VAL[combo.roles[0] - 1], s: COUL.filter(s => !pris.includes(s)) };
  }

  /* ----- Une nouvelle partie, une nouvelle donne ----- */
  function creer(opt, joueurs) {
    const G = {
      regles: Object.assign({ ouverture: 51, jokers: 'un', fin: 'points', limite: 300, manches: 5 }, opt),
      joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, bot: !!p.bot })),
      scores: joueurs.map(() => 0), donneur: joueurs.length - 1, manche: 0, journal: [], evts: [], prochainId: 1
    };
    nouvelleDonne(G); return G;
  }
  function melanger(t) { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }
  function nouvelleDonne(G) {
    const n = G.joueurs.length, p = [];
    for (const d of ['1', '2']) for (const s of COUL) for (const v of VAL) p.push(v + s + d);
    for (let j = 1; j <= 4; j++) p.push('J' + j);
    melanger(p);
    G.manche++; G.donneur = (G.donneur + 1) % n;
    G.mains = G.joueurs.map(() => p.splice(0, 13));
    G.defausse = [p.pop()]; G.pioche = p;
    G.tables = []; G.ouvert = G.joueurs.map(() => false);
    G.tour = (G.donneur + 1) % n; G.etape = 'piocher'; G.prisDefausse = null; G.ouvertCeTour = false;
    G.phase = 'jeu'; G.fin = null;
    noter(G, `Manche ${G.manche} : ${G.joueurs[G.tour].nom} commence.`);
    G.evts.push({ k: 'donne' });
  }
  function noter(G, t) { G.journal.unshift(t); G.journal = G.journal.slice(0, 50); }
  const provisoires = (G, k) => G.tables.filter(t => t.prov && t.k === k);
  const ptsProvisoires = (G, k) => provisoires(G, k).reduce((s, t) => s + t.pts, 0);
  const seuil = G => +G.regles.ouverture || 0;

  /* ----- Les actions des joueurs ----- */
  function action(G, id, a, d) {
    d = d || {};
    if (a === 'suivante') { if (G.phase !== 'finManche') return 'La manche n’est pas finie'; nouvelleDonne(G); return; }
    const k = G.joueurs.findIndex(j => j.id === id);
    if (k < 0) return 'Tu ne joues pas';
    if (G.phase !== 'jeu') return 'La manche est finie';
    if (G.tour !== k) return 'Ce n’est pas ton tour';
    const main = G.mains[k], nom = G.joueurs[k].nom;
    const aLaMain = cs => { const reste = main.slice(); for (const c of cs) { const i = reste.indexOf(c); if (i < 0) return false; reste.splice(i, 1); } return true; };
    const retirer = cs => cs.forEach(c => main.splice(main.indexOf(c), 1));

    if (a === 'piocher' || a === 'prendre') {
      if (G.etape !== 'piocher') return 'Tu as déjà pioché';
      if (a === 'prendre') {
        if (!G.defausse.length) return 'La défausse est vide';
        const c = G.defausse.pop(); main.push(c); G.prisDefausse = c;
        G.evts.push({ k: 'prend', qui: k, c }); noter(G, `${nom} prend ${nomCarte(c)} dans la défausse.`);
      } else {
        if (!G.pioche.length) { // la pioche est vide : on remélange la défausse (sauf la carte du dessus)
          const dessus = G.defausse.pop(); G.pioche = melanger(G.defausse); G.defausse = dessus ? [dessus] : [];
          noter(G, 'La pioche est vide : on remélange la défausse.');
          if (!G.pioche.length) return finirManche(G, -1);
        }
        main.push(G.pioche.pop()); G.evts.push({ k: 'pioche', qui: k });
      }
      G.etape = 'jouer'; return;
    }
    if (G.etape !== 'jouer') return 'Pioche d’abord une carte';

    if (a === 'reposer') {
      if (!G.prisDefausse || !main.includes(G.prisDefausse) || provisoires(G, k).length) return 'Impossible maintenant';
      retirer([G.prisDefausse]); G.defausse.push(G.prisDefausse); G.prisDefausse = null; G.etape = 'piocher'; return;
    }
    if (a === 'poser') {
      const cs = d.cartes || [];
      if (!aLaMain(cs)) return 'Tu n’as pas ces cartes';
      const r = analyser(cs, maxJ(G));
      if (!r) return cs.length < 3 ? 'Il faut au moins 3 cartes' : 'Ce n’est pas une combinaison : une suite de la même couleur, ou des cartes de même valeur et de couleurs différentes' + (maxJ(G) === 1 ? ' (1 joker maximum)' : '');
      retirer(cs);
      const combo = Object.assign({ id: G.prochainId++, k, prov: !G.ouvert[k] }, r);
      G.tables.push(combo);
      G.evts.push({ k: 'pose', qui: k, id: combo.id });
      if (!G.ouvert[k]) {
        const total = ptsProvisoires(G, k);
        if (total >= seuil(G)) {
          G.ouvert[k] = true; G.ouvertCeTour = true; provisoires(G, k).forEach(t => t.prov = false);
          noter(G, `${nom} ouvre avec ${total} points !`); G.evts.push({ k: 'ouvre', qui: k, pts: total });
        }
      } else noter(G, `${nom} pose ${r.type === 'suite' ? 'une suite' : 'une série'}.`);
      return verifierMainVide(G, k);
    }
    if (a === 'ajouter') {
      if (!G.ouvert[k]) return `Tu dois d’abord ouvrir (${seuil(G)} points de combinaisons)`;
      const combo = G.tables.find(t => t.id === d.combo), cs = d.cartes || [];
      if (!combo || combo.prov) return 'Combinaison introuvable';
      if (!cs.length || !aLaMain(cs)) return 'Choisis d’abord des cartes';
      // une seule carte qui prend la place d'un joker : on récupère le joker
      if (cs.length === 1 && !estJoker(cs[0])) {
        const c = cs[0];
        for (let i = 0; i < combo.cartes.length; i++) {
          if (!estJoker(combo.cartes[i])) continue;
          const role = roleDuJoker(combo, i);
          const ok = combo.type === 'suite' ? role.v === val(c) && role.s === coul(c) : role.v === val(c) && role.s.includes(coul(c));
          if (!ok) continue;
          const nouvelles = combo.cartes.slice(); const joker = nouvelles[i]; nouvelles[i] = c;
          const r = analyser(nouvelles, maxJ(G)); if (!r) continue;
          retirer([c]); main.push(joker); Object.assign(combo, r);
          noter(G, `${nom} remplace un joker par ${nomCarte(c)} et récupère le joker !`); G.evts.push({ k: 'joker', qui: k, id: combo.id });
          return verifierMainVide(G, k);
        }
      }
      const r = analyser(combo.cartes.concat(cs), maxJ(G));
      if (!r) return 'Ces cartes ne vont pas avec cette combinaison';
      retirer(cs); Object.assign(combo, r);
      G.evts.push({ k: 'ajoute', qui: k, id: combo.id });
      return verifierMainVide(G, k);
    }
    if (a === 'annulerPoses') {
      const p = provisoires(G, k); if (!p.length) return 'Rien à reprendre';
      p.forEach(t => main.push(...t.cartes)); G.tables = G.tables.filter(t => !p.includes(t)); return;
    }
    if (a === 'defausser') {
      const c = d.c;
      if (!main.includes(c)) return 'Tu n’as pas cette carte';
      if (provisoires(G, k).length) return `Ouverture insuffisante : ${ptsProvisoires(G, k)} points sur ${seuil(G)}. Pose d’autres combinaisons ou reprends tes cartes.`;
      if (G.prisDefausse && main.includes(G.prisDefausse)) return c === G.prisDefausse ? 'Tu ne peux pas rejeter la carte que tu viens de prendre' : 'Tu dois poser la carte prise dans la défausse (ou la reposer)';
      retirer([c]); G.defausse.push(c); G.evts.push({ k: 'defausse', qui: k, c });
      if (!main.length) return finirManche(G, k);
      G.tour = (k + 1) % G.joueurs.length; G.etape = 'piocher'; G.prisDefausse = null; G.ouvertCeTour = false;
      G.evts.push({ k: 'tour', qui: G.tour });
      return;
    }
    return 'Action inconnue';
  }
  function verifierMainVide(G, k) { if (!G.mains[k].length && !provisoires(G, k).length) return finirManche(G, k); }
  const nomCarte = c => estJoker(c) ? 'un joker' : val(c) + coul(c);

  /* ----- La fin d'une manche : chacun compte les cartes qui lui restent ----- */
  function finirManche(G, g) {
    const ramiSec = g >= 0 && G.ouvertCeTour;
    const detail = G.joueurs.map((j, k) => {
      if (k === g) return { k, pts: 0, main: [] };
      let pts = G.mains[k].reduce((s, c) => s + penalite(c), 0);
      if (ramiSec) pts *= 2;
      return { k, pts, main: G.mains[k].slice() };
    });
    detail.forEach(x => G.scores[x.k] += x.pts);
    G.fin = { gagnant: g, ramiSec, detail };
    noter(G, g >= 0 ? `${G.joueurs[g].nom} n’a plus de cartes${ramiSec ? ' : RAMI SEC, points doublés !' : ' !'}` : 'Plus de cartes à piocher : manche terminée.');
    const R = G.regles, fini = R.fin === 'manches' ? G.manche >= +R.manches : G.scores.some(s => s >= +R.limite);
    G.phase = fini ? 'termine' : 'finManche';
    if (fini) { const mini = Math.min(...G.scores); G.vainqueur = G.scores.indexOf(mini); noter(G, `${G.joueurs[G.vainqueur].nom} gagne la partie !`); }
    G.evts.push({ k: 'finManche', g, ramiSec });
  }

  /* =====================================================================
     LES ROBOTS
     ===================================================================== */
  // toutes les combinaisons qu'on peut faire avec une main, puis le meilleur choix
  function candidats(main, mj) {
    const res = [], normales = main.filter(c => !estJoker(c)), jokers = main.filter(estJoker);
    const essayer = cs => { const r = analyser(cs, mj); if (r) res.push({ cartes: cs, pts: r.pts }); };
    // séries
    for (let v = 1; v <= 13; v++) {
      const parCoul = {}; normales.forEach(c => { if (num(c) === v && !parCoul[coul(c)]) parCoul[coul(c)] = c; });
      const l = Object.values(parCoul);
      const sous = []; for (let m = 1; m < 1 << l.length; m++) sous.push(l.filter((_, i) => (m >> i) & 1));
      sous.forEach(s => { if (s.length >= 3) essayer(s); if (jokers.length && s.length >= 2 && s.length <= 3) essayer(s.concat(jokers[0])); });
    }
    // suites (l'As compte aussi après le Roi)
    for (const s of COUL) {
      const parVal = {}; normales.forEach(c => { if (coul(c) === s && !parVal[num(c)]) parVal[num(c)] = c; });
      if (parVal[1]) parVal[14] = parVal[1];
      for (let lo = 1; lo <= 12; lo++) for (let hi = lo + 2; hi <= Math.min(14, lo + 9); hi++) {
        const present = [], manque = [];
        for (let r = lo; r <= hi; r++) (parVal[r] ? present : manque).push(r);
        if (lo === 1 && hi === 14) continue;
        if (manque.length === 0) essayer(present.map(r => parVal[r]));
        else if (manque.length === 1 && jokers.length && present.length >= 2) essayer(present.map(r => parVal[r]).concat(jokers[0]));
      }
    }
    return res;
  }
  function meilleurPlan(main, mj) {
    const cand = candidats(main, mj).sort((a, b) => b.pts - a.pts);
    let best = { combos: [], pts: 0 }, noeuds = 0;
    (function chercher(i, utilises, choisis, pts) {
      if (++noeuds > 15000) return;
      if (pts > best.pts) best = { combos: choisis.slice(), pts };
      for (let j = i; j < cand.length; j++) {
        const c = cand[j];
        if (c.cartes.some(x => utilises.has(x))) continue;
        c.cartes.forEach(x => utilises.add(x)); choisis.push(c);
        chercher(j + 1, utilises, choisis, pts + c.pts);
        choisis.pop(); c.cartes.forEach(x => utilises.delete(x));
      }
    })(0, new Set(), [], 0);
    return best;
  }
  // une carte de la main peut-elle aller sur une combinaison de la table ?
  function placeSurTable(G, c) {
    for (const t of G.tables) {
      if (t.prov) continue;
      if (!estJoker(c)) for (let i = 0; i < t.cartes.length; i++) if (estJoker(t.cartes[i])) {
        const role = roleDuJoker(t, i);
        if (t.type === 'suite' ? role.v === val(c) && role.s === coul(c) : role.v === val(c) && role.s.includes(coul(c))) return t.id;
      }
      if (analyser(t.cartes.concat([c]), maxJ(G))) return t.id;
    }
    return null;
  }
  // l'intérêt de garder une carte (paires, cartes voisines de la même couleur)
  function utilite(main, c) {
    if (estJoker(c)) return 99;
    let u = 0;
    main.forEach(x => { if (x === c || estJoker(x)) return; if (num(x) === num(c) && coul(x) !== coul(c)) u += 2; if (coul(x) === coul(c)) { const e = Math.abs(num(x) - num(c)); if (e === 1 || e === 12) u += 2; else if (e === 2 || e === 11) u += 1.2; } });
    return u;
  }
  function robot(G) {
    if (G.phase !== 'jeu') return false;
    const k = G.tour, j = G.joueurs[k]; if (!j || !j.bot) return false;
    const main = G.mains[k], id = j.id, mj = maxJ(G);
    const fait = (a, d) => !action(G, id, a, d);
    if (G.etape === 'piocher') {
      const d = G.defausse[G.defausse.length - 1];
      if (d) {
        const avec = main.concat([d]), plan = meilleurPlan(avec, mj), utilise = plan.combos.some(c => c.cartes.includes(d));
        if (G.ouvert[k] ? (utilise || placeSurTable(G, d) !== null) : (utilise && plan.pts >= seuil(G))) return fait('prendre');
      }
      return fait('piocher');
    }
    // on pose ce qu'on peut
    const plan = meilleurPlan(main, mj);
    if (!G.ouvert[k]) {
      if (plan.combos.length && plan.pts + ptsProvisoires(G, k) >= seuil(G)) return fait('poser', { cartes: plan.combos[0].cartes });
      if (provisoires(G, k).length) return fait('annulerPoses');
      if (G.prisDefausse && main.includes(G.prisDefausse)) return fait('reposer');
    } else {
      // on garde parfois une combinaison en main pour finir d'un coup… mais on pose dès qu'on a peu de cartes ou beaucoup de points
      if (plan.combos.length) return fait('poser', { cartes: plan.combos[0].cartes });
      for (const c of main) { const t = placeSurTable(G, c); if (t !== null) return fait('ajouter', { combo: t, cartes: [c] }); }
      if (G.prisDefausse && main.includes(G.prisDefausse)) return fait('reposer');
    }
    if (!main.length) return false;
    // on jette la carte la moins utile (et la plus chère en points)
    const choix = main.filter(c => !estJoker(c) && c !== G.prisDefausse);
    const liste = choix.length ? choix : main.slice();
    liste.sort((a, b) => utilite(main, a) - utilite(main, b) || penalite(b) - penalite(a));
    return fait('defausser', { c: liste[0] });
  }
  function robotAttend(G) {
    if (G.phase !== 'jeu') return 0;
    const j = G.joueurs[G.tour]; if (!j || !j.bot) return 0;
    return G.etape === 'piocher' ? 900 : 650;
  }

  /* ----- Ce que tout le monde voit, et ce que chacun voit en privé ----- */
  function public_(G) {
    const P = Object.assign({}, G); delete P.mains; delete P.pioche;
    P.nbCartes = G.mains.map(m => m.length); P.nbPioche = G.pioche.length;
    P.defausse = G.defausse.slice(-1); P.nbDefausse = G.defausse.length;
    P.ptsProv = G.joueurs.map((_, k) => ptsProvisoires(G, k));
    return P;
  }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return null; return { k, main: G.mains[k].slice() }; }

  const api = { COUL, VAL, NOMS_ROBOTS, estJoker, val, coul, num, penalite, analyser, meilleurPlan, creer, action, robot, robotAttend, public: public_, prive, ptsProvisoires };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
