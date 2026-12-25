/* =====================================================================
   EMPIRE IMMO — le moteur du jeu (les règles, sans rien à l'écran)
   Toute la partie tient dans un objet G (qu'on peut envoyer aux autres téléphones).
   Le créateur de la partie (l'« hôte ») appelle action(G, id, quoi, détails) pour chaque
   demande d'un joueur, et robot(G) pour faire jouer les robots.
   Les prix, loyers et cartes sont propres à ce jeu.
   ===================================================================== */
(function (racine) {
  /* ===== 1. Le plateau ===== */
  // Les 40 cases dans l'ordre : T = terrain (n° de quartier), G = gare, C = compagnie, ...
  const SCHEMA = ['depart', 'T0', 'tresor', 'T0', 'taxe0', 'G', 'T1', 'chance', 'T1', 'T1', 'prison', 'T2', 'C', 'T2', 'T2', 'G', 'T3', 'tresor', 'T3', 'T3',
    'parc', 'T4', 'chance', 'T4', 'T4', 'G', 'T5', 'T5', 'C', 'T5', 'allerPrison', 'T6', 'T6', 'tresor', 'T6', 'G', 'chance', 'T7', 'taxe1', 'T7'];
  const PRIX = [[50, 70], [90, 90, 110], [130, 140, 150], [170, 180, 200], [220, 230, 240], [260, 270, 290], [300, 310, 330], [360, 400]];
  const COUT_MAISON = [50, 50, 100, 100, 150, 150, 200, 200];
  const COULEURS = ['#8d5a3b', '#8ecae6', '#d63384', '#f77f00', '#e63946', '#f4c430', '#2a9d5c', '#1d4ed8'];
  const TAXES = [200, 100];
  const arrondi5 = n => Math.max(2, Math.round(n / 5) * 5);
  const cache = {};
  function plateau(ed) {
    if (cache[ed]) return cache[ed];
    const E = EDITIONS_REF()[ed]; let t = 0, g = 0, c = 0, rang = {};
    const cases = SCHEMA.map((s, i) => {
      if (s[0] === 'T') {
        const q = +s[1]; rang[q] = (rang[q] || 0); const prix = PRIX[q][rang[q]++], base = Math.max(2, Math.round(prix / 12));
        return { i, type: 'terrain', nom: E.terrains[t++], groupe: q, couleur: COULEURS[q], prix, maison: COUT_MAISON[q], loyers: [base, arrondi5(base * 5), arrondi5(base * 14), arrondi5(base * 36), arrondi5(base * 48), arrondi5(base * 60)] };
      }
      if (s === 'G') return { i, type: 'gare', nom: E.gares[g++], groupe: 'G', prix: 200 };
      if (s === 'C') return { i, type: 'compagnie', nom: E.compagnies[c++], groupe: 'C', prix: 150 };
      if (s.startsWith('taxe')) return { i, type: 'taxe', nom: E.taxes[+s[4]], montant: TAXES[+s[4]] };
      return { i, type: s, nom: { depart: 'Départ', tresor: 'Trésor', chance: 'Chance', prison: 'Prison', parc: 'Parc gratuit', allerPrison: 'Allez en prison' }[s] };
    });
    return (cache[ed] = cases);
  }
  const EDITIONS_REF = () => racine.EDITIONS;
  const achetable = c => c.type === 'terrain' || c.type === 'gare' || c.type === 'compagnie';
  const casesDuGroupe = (cases, g) => cases.filter(c => c.groupe === g);

  /* ===== 2. Les cartes ===== */
  // Effets : {v: avancer vers case}, {r: reculer}, {proche: 'G'|'C'}, {argent}, {chacun}, {deChacun}, {rep: [maison, hôtel]}, {prison}, {sortie}
  const CHANCE = [
    ['Le vent est avec vous ! Avancez jusqu’à la case Départ.', { v: 0 }], ['Rendez-vous à {24}. Si vous passez par Départ, touchez votre salaire.', { v: 24 }],
    ['Petite balade : allez à {11}.', { v: 11 }], ['Prenez le prochain train : avancez jusqu’à la gare la plus proche. Si elle a un propriétaire, payez-lui le double.', { proche: 'G' }],
    ['Correspondance ! Avancez jusqu’à la gare la plus proche. Si elle a un propriétaire, payez-lui le double.', { proche: 'G' }], ['Coupure de courant : avancez jusqu’à la compagnie la plus proche. Si elle a un propriétaire, payez 10 fois les dés.', { proche: 'C' }],
    ['Vous avez oublié vos clés : reculez de 3 cases.', { r: 3 }], ['Vous êtes pris la main dans le pot de confiture : allez en prison !', { prison: true }],
    ['Bon de sortie de prison. Gardez cette carte jusqu’à ce que vous en ayez besoin.', { sortie: true }], ['Votre placement rapporte : recevez 50.', { argent: 50 }],
    ['Vous rouliez trop vite : amende de 15.', { argent: -15 }], ['Rafraîchissez vos façades : payez 25 par maison et 100 par hôtel.', { rep: [25, 100] }],
    ['On vous élit trésorier du club : payez 50 à chaque joueur.', { chacun: 50 }], ['Votre prêt immobilier est accordé : recevez 150.', { argent: 150 }],
    ['Grand luxe : rendez-vous à {39}.', { v: 39 }], ['Départ en voyage : allez à {5}. Si vous passez par Départ, touchez votre salaire.', { v: 5 }]
  ];
  const TRESOR = [
    ['Avancez jusqu’à la case Départ.', { v: 0 }], ['La banque s’est trompée en votre faveur : recevez 200.', { argent: 200 }],
    ['Frais de vétérinaire pour votre chat : payez 50.', { argent: -50 }], ['Vide-grenier réussi : recevez 50.', { argent: 50 }],
    ['Bon de sortie de prison. Gardez cette carte jusqu’à ce que vous en ayez besoin.', { sortie: true }], ['Vous avez oublié de payer vos amendes : allez en prison !', { prison: true }],
    ['C’est votre anniversaire : chaque joueur vous offre 10.', { deChacun: 10 }], ['Remboursement d’impôts : recevez 20.', { argent: 20 }],
    ['Votre assurance habitation : payez 100.', { argent: -100 }], ['Séjour à l’hôpital : payez 100.', { argent: -100 }],
    ['Classe verte des enfants : payez 50.', { argent: -50 }], ['Un oncle d’Amérique vous lègue 100.', { argent: 100 }],
    ['Vous gagnez le concours de pâtisserie : recevez 10.', { argent: 10 }], ['Intérêts de votre livret : recevez 25.', { argent: 25 }],
    ['Travaux de voirie : payez 40 par maison et 115 par hôtel.', { rep: [40, 115] }], ['Vous gagnez à la tombola : recevez 100.', { argent: 100 }]
  ];
  const melange = (n, alea) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function texteCarte(G, paquet, k) { const t = (paquet === 'chance' ? CHANCE : TRESOR)[k][0]; return t.replace(/\{(\d+)\}/g, (_, n) => plateau(G.edition)[+n].nom); }

  /* ===== 3. Créer une partie ===== */
  const PIONS = ['🚗', '🎩', '🐶', '⛵', '🚀', '🦖', '🐱', '👟'];
  const REGLES_DEFAUT = { mode: 'classique', depart: 1500, encheres: true, parc: false, doubleDepart: false, toursMax: 0 };
  function creer(edition, regles, joueurs, alea = Math.random) {
    const R = Object.assign({}, REGLES_DEFAUT, regles);
    if (EDITIONS_REF()[edition].junior) R.mode = 'junior';
    if (R.mode === 'junior') { R.depart = Math.min(R.depart, 1000); }
    if (R.mode === 'rapide' && !R.toursMax) R.toursMax = 20;
    const G = {
      edition, regles: R, alea: null,
      joueurs: joueurs.map((j, k) => ({ id: j.id, nom: j.nom, bot: !!j.bot, pion: j.pion || PIONS[k % PIONS.length], argent: R.depart, pos: 0, prison: 0, sorties: 0, faillite: false, doubles: 0 })),
      proprio: {}, tour: 0, phase: 'lancer', des: [1, 1], nLancer: 0, rejoue: false, cagnotte: 0, manche: 1,
      pioches: { chance: melange(16, alea), tresor: melange(16, alea) }, maisonsDispo: 32, hotelsDispo: 12,
      journal: [], evts: [], echange: null, enchere: null, dette: null, gagnant: null, nAction: 0
    };
    // partie rapide : chacun reçoit 2 terrains au hasard pour démarrer
    if (R.mode === 'rapide') {
      const libres = melange(40, alea).filter(i => plateau(edition)[i].type === 'terrain');
      G.joueurs.forEach((j, k) => { for (let n = 0; n < 2; n++) { const c = libres.pop(); G.proprio[c] = { j: k, maisons: 0, hypo: false }; } });
    }
    noter(G, `La partie commence ! ${G.joueurs[0].nom} joue en premier.`);
    return G;
  }
  const noter = (G, t) => { G.journal.unshift(t); G.journal = G.journal.slice(0, 40); };
  const evt = (G, k, o) => G.evts.push(Object.assign({ k }, o || {}));
  const nom = (G, i) => G.joueurs[i].nom;
  const M = G => G.regles.mode;
  const fmt = (G, n) => n + ' ' + EDITIONS_REF()[G.edition].monnaie;

  /* ===== 4. Calculs ===== */
  const proprietes = (G, i) => Object.entries(G.proprio).filter(([, p]) => p.j === i).map(([c]) => +c);
  function groupeComplet(G, i, groupe) { const cs = casesDuGroupe(plateau(G.edition), groupe); return cs.every(c => G.proprio[c.i] && G.proprio[c.i].j === i); }
  function loyer(G, c, des) {
    const p = G.proprio[c.i]; if (!p || p.hypo) return 0;
    if (c.type === 'terrain') {
      if (p.maisons > 0) return c.loyers[p.maisons];
      const complet = groupeComplet(G, p.j, c.groupe);
      return c.loyers[0] * (complet ? 2 : 1) * (M(G) === 'junior' && complet ? 1 : 1);
    }
    const n = casesDuGroupe(plateau(G.edition), c.groupe).filter(x => G.proprio[x.i] && G.proprio[x.i].j === p.j).length;
    if (c.type === 'gare') return 25 * Math.pow(2, n - 1);
    return (des[0] + des[1]) * (n === 2 ? 10 : 4);
  }
  function valeurNette(G, i) {
    const cases = plateau(G.edition);
    return G.joueurs[i].argent + proprietes(G, i).reduce((s, k) => { const c = cases[k], p = G.proprio[k]; return s + (p.hypo ? c.prix / 2 : c.prix) + (p.maisons || 0) * (c.maison || 0); }, 0);
  }
  const vivants = G => G.joueurs.map((j, k) => k).filter(k => !G.joueurs[k].faillite);

  /* ===== 5. Payer, recevoir, dettes ===== */
  /* Payer « montant » ; creancier = n° de joueur, ou -1 pour la banque, -2 pour la cagnotte du Parc */
  function payer(G, i, montant, creancier) {
    const j = G.joueurs[i];
    if (j.argent >= montant) { j.argent -= montant; crediter(G, creancier, montant); return true; }
    // pas assez : il doit vendre ou hypothéquer, ou faire faillite
    G.dette = { qui: i, montant, creancier, phaseApres: G.phase === 'dette' ? G.dette.phaseApres : null };
    G.phase = 'dette';
    noter(G, `${nom(G, i)} doit ${fmt(G, montant)} mais n’a que ${fmt(G, j.argent)} : il faut vendre ou hypothéquer.`);
    return false;
  }
  function crediter(G, creancier, montant) {
    if (creancier >= 0) G.joueurs[creancier].argent += montant;
    else if (creancier === -2) { if (G.regles.parc) G.cagnotte += montant; }
  }
  function payerDette(G) {
    const d = G.dette, j = G.joueurs[d.qui];
    if (j.argent < d.montant) return false;
    j.argent -= d.montant; crediter(G, d.creancier, d.montant);
    G.dette = null; G.phase = 'apres';
    noter(G, `${j.nom} a payé sa dette.`);
    finirResolution(G);
    return true;
  }
  /* Faillite : tout va au créancier (ou retourne à la banque) */
  function faillite(G, i) {
    const j = G.joueurs[i], d = G.dette, cr = d && d.qui === i ? d.creancier : -1, cases = plateau(G.edition);
    for (const k of proprietes(G, i)) {
      const p = G.proprio[k];
      if (p.maisons) { const v = p.maisons * cases[k].maison / 2; if (p.maisons === 5) G.hotelsDispo++; else G.maisonsDispo += p.maisons; p.maisons = 0; if (cr >= 0) G.joueurs[cr].argent += v; }
      if (cr >= 0) p.j = cr; else delete G.proprio[k];
    }
    if (cr >= 0) { G.joueurs[cr].argent += j.argent; G.joueurs[cr].sorties += j.sorties; }
    j.argent = 0; j.sorties = 0; j.faillite = true;
    noter(G, `💥 ${j.nom} fait faillite${cr >= 0 ? ' au profit de ' + nom(G, cr) : ''} !`); evt(G, 'faillite', { qui: i });
    G.dette = null;
    if (G.echange && (G.echange.de === i || G.echange.a === i)) G.echange = null;
    if (vivants(G).length <= 1) return terminer(G);
    if (G.tour === i) { G.rejoue = false; return passerAuSuivant(G); }
    G.phase = 'apres'; finirResolution(G);
  }
  function terminer(G) {
    const v = vivants(G), classement = G.joueurs.map((j, k) => k).sort((a, b) => (G.joueurs[b].faillite ? -1 : valeurNette(G, b)) - (G.joueurs[a].faillite ? -1 : valeurNette(G, a)));
    G.gagnant = v.length === 1 ? v[0] : classement[0]; G.classement = classement; G.phase = 'termine';
    noter(G, `🏆 ${nom(G, G.gagnant)} remporte la partie !`); evt(G, 'termine', { qui: G.gagnant });
  }

  /* ===== 6. Le tour de jeu ===== */
  function lancerDes(G, alea) {
    const i = G.tour, j = G.joueurs[i], d = [1 + Math.floor(alea() * 6), 1 + Math.floor(alea() * 6)], double = d[0] === d[1];
    G.des = d; G.nLancer++; evt(G, 'des', { qui: i, d });
    if (j.prison) {
      if (double) { j.prison = 0; noter(G, `${j.nom} fait un double (${d[0]}+${d[1]}) et sort de prison !`); G.rejoue = false; return avancer(G, i, d[0] + d[1]); }
      j.prison++;
      if (j.prison > 3) { // 3e essai raté : il paie et sort
        noter(G, `${j.nom} rate son 3e essai et paie 50 pour sortir.`); j.prison = 0; G.rejoue = false;
        G.phase = 'apres'; G.aAvancer = d[0] + d[1];
        if (!payer(G, i, 50, -2)) return; G.aAvancer = 0; return avancer(G, i, d[0] + d[1]);
      }
      noter(G, `${j.nom} ne fait pas de double et reste en prison.`); G.phase = 'fin'; return;
    }
    if (double) { j.doubles++; if (j.doubles === 3) { noter(G, `${j.nom} fait 3 doubles de suite : en prison !`); return allerEnPrison(G, i); } }
    G.rejoue = double;
    noter(G, `${j.nom} lance ${d[0]} + ${d[1]}${double ? ' (double !)' : ''}.`);
    avancer(G, i, d[0] + d[1]);
  }
  function avancer(G, i, n) { const j = G.joueurs[i]; deplacer(G, i, (j.pos + n) % 40, true); }
  function deplacer(G, i, vers, passeParDepart, opts = {}) {
    const j = G.joueurs[i], de = j.pos;
    if (passeParDepart && vers < de || (passeParDepart && vers === 0 && de !== 0)) {
      const gain = vers === 0 && G.regles.doubleDepart ? 400 : 200;
      j.argent += gain; noter(G, `${j.nom} passe par Départ : +${fmt(G, gain)}.`); evt(G, 'depart', { qui: i, gain });
    }
    j.pos = vers; evt(G, 'deplace', { qui: i, de, a: vers });
    arriver(G, i, opts);
  }
  function arriver(G, i, opts) {
    const c = plateau(G.edition)[G.joueurs[i].pos], j = G.joueurs[i];
    G.phase = 'apres';
    if (achetable(c)) {
      const p = G.proprio[c.i];
      if (!p) { G.phase = 'achat'; return; }
      if (p.j === i || p.hypo || G.joueurs[p.j].faillite) return finirResolution(G);
      let l = opts.compagnie10 ? (G.des[0] + G.des[1]) * 10 : loyer(G, c, G.des);
      if (opts.double) l *= 2;
      if (M(G) === 'junior' && c.type === 'terrain') l = l; // pas de maisons en junior
      noter(G, `${j.nom} paie ${fmt(G, l)} de loyer à ${nom(G, p.j)} (${c.nom}).`); evt(G, 'loyer', { qui: i, a: p.j, montant: l, c: c.i });
      if (payer(G, i, l, p.j)) finirResolution(G);
      return;
    }
    if (c.type === 'taxe') { noter(G, `${j.nom} paie ${c.nom} : ${fmt(G, c.montant)}.`); evt(G, 'taxe', { qui: i }); if (payer(G, i, c.montant, -2)) finirResolution(G); return; }
    if (c.type === 'chance' || c.type === 'tresor') return piocher(G, i, c.type);
    if (c.type === 'allerPrison') return allerEnPrison(G, i);
    if (c.type === 'parc' && G.regles.parc && G.cagnotte) { j.argent += G.cagnotte; noter(G, `${j.nom} ramasse la cagnotte du Parc : ${fmt(G, G.cagnotte)} !`); evt(G, 'parc', { qui: i, montant: G.cagnotte }); G.cagnotte = 0; }
    finirResolution(G);
  }
  function allerEnPrison(G, i) {
    const j = G.joueurs[i]; j.pos = 10; j.prison = 1; j.doubles = 0; G.rejoue = false;
    evt(G, 'prison', { qui: i }); noter(G, `🚔 ${j.nom} va en prison.`);
    G.phase = 'fin';
  }
  function piocher(G, i, paquet) {
    const k = G.pioches[paquet].shift(), [, e] = (paquet === 'chance' ? CHANCE : TRESOR)[k], j = G.joueurs[i];
    const texte = texteCarte(G, paquet, k);
    if (!e.sortie) G.pioches[paquet].push(k); // la carte retourne sous le paquet (sauf la sortie de prison, gardée)
    evt(G, 'carte', { qui: i, paquet, texte }); noter(G, `${paquet === 'chance' ? '❓' : '🧰'} ${j.nom} : « ${texte} »`);
    G.derniereCarte = { paquet, texte, qui: i, n: G.nLancer };
    if (e.v !== undefined) return deplacer(G, i, e.v, true);
    if (e.r) { j.pos = (j.pos + 40 - e.r) % 40; evt(G, 'deplace', { qui: i, de: (j.pos + e.r) % 40, a: j.pos, saut: true }); return arriver(G, i, {}); }
    if (e.proche) { let p = j.pos; do p = (p + 1) % 40; while (plateau(G.edition)[p].groupe !== e.proche); return deplacer(G, i, p, true, e.proche === 'G' ? { double: true } : { compagnie10: true }); }
    if (e.prison) return allerEnPrison(G, i);
    if (e.sortie) { j.sorties++; G.sortiesDe = G.sortiesDe || {}; (G.sortiesDe[i] = G.sortiesDe[i] || []).push([paquet, k]); return finirResolution(G); }
    if (e.argent > 0) { j.argent += e.argent; return finirResolution(G); }
    if (e.argent < 0) { if (payer(G, i, -e.argent, -2)) finirResolution(G); return; }
    if (e.rep) { let m = 0, h = 0; proprietes(G, i).forEach(k2 => { const n = G.proprio[k2].maisons || 0; if (n === 5) h++; else m += n; }); const t = m * e.rep[0] + h * e.rep[1]; if (!t) return finirResolution(G); if (payer(G, i, t, -2)) finirResolution(G); return; }
    if (e.chacun) { const autres = vivants(G).filter(k2 => k2 !== i), t = e.chacun * autres.length; if (j.argent >= t) { autres.forEach(k2 => { G.joueurs[k2].argent += e.chacun; }); j.argent -= t; return finirResolution(G); } if (payer(G, i, t, -1)) finirResolution(G); return; }
    if (e.deChacun) { vivants(G).filter(k2 => k2 !== i).forEach(k2 => { const v = Math.min(e.deChacun, G.joueurs[k2].argent); G.joueurs[k2].argent -= v; j.argent += v; }); return finirResolution(G); }
    finirResolution(G);
  }
  /* Après une case : on rejoue si double, sinon on peut gérer puis finir son tour */
  function finirResolution(G) {
    if (G.phase === 'dette' || G.phase === 'achat' || G.phase === 'enchere' || G.phase === 'termine') return;
    if (G.aAvancer) { const n = G.aAvancer; G.aAvancer = 0; return avancer(G, G.tour, n); }
    const j = G.joueurs[G.tour];
    G.phase = G.rejoue && !j.prison && !j.faillite ? 'lancer' : 'fin';
  }
  function passerAuSuivant(G) {
    const n = G.joueurs.length; let t = G.tour;
    do { t = (t + 1) % n; } while (G.joueurs[t].faillite);
    if (t <= G.tour) G.manche++; // on a fait le tour de la table
    if (G.regles.toursMax && G.manche > G.regles.toursMax) return terminer(G);
    G.tour = t; G.rejoue = false; G.joueurs[t].doubles = 0; G.phase = 'lancer'; G.nAction++;
    evt(G, 'tour', { qui: t });
  }

  /* ===== 7. Acheter et enchères ===== */
  function acheter(G, i) {
    const c = plateau(G.edition)[G.joueurs[i].pos], j = G.joueurs[i];
    if (j.argent < c.prix) return 'Pas assez d’argent';
    j.argent -= c.prix; G.proprio[c.i] = { j: i, maisons: 0, hypo: false };
    noter(G, `🏠 ${j.nom} achète ${c.nom} pour ${fmt(G, c.prix)}.`); evt(G, 'achat', { qui: i, c: c.i });
    G.phase = 'apres'; finirResolution(G);
  }
  function refuser(G, i) {
    const c = plateau(G.edition)[G.joueurs[i].pos];
    if (G.regles.encheres && vivants(G).length > 1) {
      G.enchere = { c: c.i, offres: {}, finA: Date.now() + 25000 };
      G.phase = 'enchere'; noter(G, `🔨 ${c.nom} est mis aux enchères !`); evt(G, 'enchere', { c: c.i });
      return;
    }
    G.phase = 'apres'; finirResolution(G);
  }
  /* Une offre secrète par joueur ; la plus haute gagne (au prix proposé) */
  function offrir(G, i, montant) {
    if (!G.enchere || G.joueurs[i].faillite) return 'Pas d’enchère';
    montant = Math.max(0, Math.min(Math.floor(montant), G.joueurs[i].argent));
    G.enchere.offres[i] = montant;
    if (vivants(G).every(k => G.enchere.offres[k] !== undefined)) cloreEnchere(G);
  }
  function cloreEnchere(G) {
    const e = G.enchere; if (!e) return;
    const c = plateau(G.edition)[e.c];
    let meilleur = -1, max = 0;
    for (const [k, v] of Object.entries(e.offres)) if (v > max || (v === max && v > 0 && +k === G.tour)) { max = v; meilleur = +k; }
    G.enchere = null; G.phase = 'apres';
    if (meilleur >= 0 && max > 0 && G.joueurs[meilleur].argent >= max) {
      G.joueurs[meilleur].argent -= max; G.proprio[e.c] = { j: meilleur, maisons: 0, hypo: false };
      noter(G, `🔨 ${nom(G, meilleur)} remporte ${c.nom} pour ${fmt(G, max)}.`); evt(G, 'adjuge', { qui: meilleur, c: e.c, montant: max });
    } else noter(G, `Personne n’a voulu de ${c.nom}.`);
    finirResolution(G);
  }

  /* ===== 8. Construire, vendre, hypothéquer ===== */
  function peutConstruire(G, i, k) {
    if (M(G) === 'junior') return 'Pas de maisons en version junior';
    const cs = plateau(G.edition), c = cs[k], p = G.proprio[k];
    if (!p || p.j !== i || c.type !== 'terrain') return 'Ce n’est pas ton terrain';
    if (!groupeComplet(G, i, c.groupe)) return 'Il faut tout le quartier';
    const grp = casesDuGroupe(cs, c.groupe);
    if (grp.some(x => G.proprio[x.i].hypo)) return 'Un terrain du quartier est hypothéqué';
    if (p.maisons >= 5) return 'Il y a déjà un hôtel';
    if (p.maisons > Math.min(...grp.map(x => G.proprio[x.i].maisons))) return 'Construis d’abord sur les autres terrains du quartier';
    if (p.maisons === 4 ? !G.hotelsDispo : !G.maisonsDispo) return 'La banque n’a plus de ' + (p.maisons === 4 ? 'hôtels' : 'maisons');
    if (G.joueurs[i].argent < c.maison) return 'Pas assez d’argent';
    return '';
  }
  function construire(G, i, k) {
    const err = peutConstruire(G, i, k); if (err) return err;
    const c = plateau(G.edition)[k], p = G.proprio[k];
    G.joueurs[i].argent -= c.maison; p.maisons++;
    if (p.maisons === 5) { G.hotelsDispo--; G.maisonsDispo += 4; } else G.maisonsDispo--;
    noter(G, `🏗️ ${nom(G, i)} construit ${p.maisons === 5 ? 'un hôtel' : 'une maison'} sur ${c.nom}.`); evt(G, 'construit', { qui: i, c: k });
  }
  function vendreMaison(G, i, k) {
    const cs = plateau(G.edition), c = cs[k], p = G.proprio[k];
    if (!p || p.j !== i || !p.maisons) return 'Rien à vendre ici';
    const grp = casesDuGroupe(cs, c.groupe);
    if (p.maisons < Math.max(...grp.map(x => G.proprio[x.i].maisons))) return 'Vends d’abord sur les terrains les plus construits';
    if (p.maisons === 5) { if (G.maisonsDispo < 4) return 'La banque n’a pas assez de maisons pour défaire l’hôtel'; G.hotelsDispo++; G.maisonsDispo -= 4; } else G.maisonsDispo++;
    p.maisons--; G.joueurs[i].argent += c.maison / 2;
    noter(G, `${nom(G, i)} revend une construction sur ${c.nom} (+${fmt(G, c.maison / 2)}).`);
  }
  function hypothequer(G, i, k) {
    const cs = plateau(G.edition), c = cs[k], p = G.proprio[k];
    if (!p || p.j !== i || p.hypo) return 'Impossible';
    if (c.type === 'terrain' && casesDuGroupe(cs, c.groupe).some(x => G.proprio[x.i] && G.proprio[x.i].maisons)) return 'Vends d’abord les maisons du quartier';
    p.hypo = true; G.joueurs[i].argent += c.prix / 2; noter(G, `${nom(G, i)} hypothèque ${c.nom} (+${fmt(G, c.prix / 2)}).`);
  }
  function lever(G, i, k) {
    const c = plateau(G.edition)[k], p = G.proprio[k], cout = Math.ceil(c.prix / 2 * 1.1);
    if (!p || p.j !== i || !p.hypo) return 'Impossible';
    if (G.joueurs[i].argent < cout) return 'Pas assez d’argent';
    G.joueurs[i].argent -= cout; p.hypo = false; noter(G, `${nom(G, i)} lève l’hypothèque de ${c.nom} (−${fmt(G, cout)}).`);
  }

  /* ===== 9. Les échanges entre joueurs ===== */
  /* proposition : { a: n° du joueur, donne: {cases:[], argent, sorties}, recoit: {cases:[], argent, sorties} } */
  function proposer(G, i, d) {
    if (G.echange) return 'Un échange est déjà en cours';
    const a = +d.a; if (!(a >= 0 && a < G.joueurs.length) || a === i || G.joueurs[a].faillite) return 'Joueur inconnu';
    const net = o => ({ cases: (o.cases || []).map(Number).filter(k => G.proprio[k]), argent: Math.max(0, Math.floor(+o.argent || 0)), sorties: Math.max(0, Math.floor(+o.sorties || 0)) });
    const donne = net(d.donne || {}), recoit = net(d.recoit || {});
    const valide = (qui, o) => o.cases.every(k => G.proprio[k].j === qui && !G.proprio[k].maisons) && o.argent <= G.joueurs[qui].argent && o.sorties <= G.joueurs[qui].sorties;
    if (!valide(i, donne) || !valide(a, recoit)) return 'Échange impossible (biens bâtis ou argent manquant)';
    if (!donne.cases.length && !recoit.cases.length && !donne.sorties && !recoit.sorties) return 'Il faut échanger au moins un bien';
    G.echange = { de: i, a, donne, recoit, n: (G.nEchange = (G.nEchange || 0) + 1), finA: Date.now() + 45000 };
    noter(G, `🤝 ${nom(G, i)} propose un échange à ${nom(G, a)}.`); evt(G, 'proposition', { de: i, a });
  }
  function repondre(G, i, ok) {
    const e = G.echange; if (!e || e.a !== i) return 'Pas d’échange pour toi';
    G.echange = null;
    if (!ok) { noter(G, `${nom(G, i)} refuse l’échange.`); evt(G, 'refus', { de: e.de, a: i }); return; }
    const transferer = (de, vers, o) => { o.cases.forEach(k => { if (G.proprio[k] && G.proprio[k].j === de) G.proprio[k].j = vers; }); const v = Math.min(o.argent, G.joueurs[de].argent); G.joueurs[de].argent -= v; G.joueurs[vers].argent += v; const s = Math.min(o.sorties, G.joueurs[de].sorties); G.joueurs[de].sorties -= s; G.joueurs[vers].sorties += s; };
    transferer(e.de, e.a, e.donne); transferer(e.a, e.de, e.recoit);
    noter(G, `🤝 ${nom(G, i)} accepte l’échange avec ${nom(G, e.de)} !`); evt(G, 'accord', { de: e.de, a: i });
  }

  /* ===== 10. Le point d'entrée : une action d'un joueur ===== */
  function action(G, id, a, d = {}, alea = Math.random) {
    const i = G.joueurs.findIndex(j => j.id === id); if (i < 0) return 'Joueur inconnu';
    const j = G.joueurs[i]; if (j.faillite || G.phase === 'termine') return 'La partie est finie pour toi';
    G.evts = G.evts || [];
    const monTour = G.tour === i, err = r => r || '';
    switch (a) {
      case 'lancer': if (!monTour || G.phase !== 'lancer') return 'Ce n’est pas le moment'; lancerDes(G, alea); return '';
      case 'payerPrison': if (!monTour || G.phase !== 'lancer' || !j.prison) return 'Impossible'; if (j.argent < 50) return 'Pas assez d’argent'; j.argent -= 50; crediter(G, -2, 50); j.prison = 0; noter(G, `${j.nom} paie 50 et sort de prison.`); return '';
      case 'carteSortie': if (!monTour || G.phase !== 'lancer' || !j.prison || !j.sorties) return 'Impossible'; j.sorties--; j.prison = 0; { const s = G.sortiesDe && G.sortiesDe[i] && G.sortiesDe[i].pop(); if (s) G.pioches[s[0]].push(s[1]); } noter(G, `${j.nom} utilise son bon de sortie de prison.`); return '';
      case 'acheter': if (!monTour || G.phase !== 'achat') return 'Impossible'; return err(acheter(G, i));
      case 'refuser': if (!monTour || G.phase !== 'achat') return 'Impossible'; refuser(G, i); return '';
      case 'offre': if (G.phase !== 'enchere') return 'Pas d’enchère'; return err(offrir(G, i, +d.montant || 0));
      case 'finTour': if (!monTour || G.phase !== 'fin') return 'Impossible'; passerAuSuivant(G); return '';
      case 'construire': case 'vendre': case 'hypotheque': case 'lever': {
        const gerer = (monTour && (G.phase === 'lancer' || G.phase === 'fin')) || (G.phase === 'dette' && G.dette.qui === i);
        if (!gerer) return 'Tu peux gérer tes biens pendant ton tour';
        return err({ construire, vendre: vendreMaison, hypotheque: hypothequer, lever }[a](G, i, +d.c));
      }
      case 'payerDette': if (G.phase !== 'dette' || G.dette.qui !== i) return 'Impossible'; return payerDette(G) ? '' : 'Il te manque encore de l’argent';
      case 'faillite': if (G.phase !== 'dette' || G.dette.qui !== i) return 'Impossible'; faillite(G, i); return '';
      case 'proposer': if (G.phase === 'enchere' || G.phase === 'termine') return 'Pas maintenant'; return err(proposer(G, i, d));
      case 'repondre': return err(repondre(G, i, !!d.ok));
      case 'annulerEchange': if (G.echange && G.echange.de === i) { G.echange = null; noter(G, `${j.nom} retire sa proposition.`); } return '';
    }
    return 'Action inconnue';
  }
  /* Les enchères qui traînent (un joueur qui ne répond pas) : l'hôte appelle ceci chaque seconde */
  function horloge(G) {
    if (G.phase === 'enchere' && G.enchere && Date.now() > G.enchere.finA) cloreEnchere(G);
    // une proposition d'échange sans réponse est retirée au bout de 45 secondes
    if (G.echange && Date.now() > G.echange.finA) { noter(G, `${nom(G, G.echange.a)} n’a pas répondu : l’échange est annulé.`); G.echange = null; }
  }

  /* ===== 11. Les robots ===== */
  const RESERVE = 150;
  function valeurPour(G, i, k, apres) { // ce que vaut un terrain pour le joueur i (plus s'il complète un quartier)
    const c = plateau(G.edition)[k]; let v = c.prix;
    const grp = casesDuGroupe(plateau(G.edition), c.groupe);
    const possede = grp.filter(x => (apres && apres[x.i] !== undefined ? apres[x.i] : G.proprio[x.i] && G.proprio[x.i].j) === i).length;
    if (possede === grp.length) v *= 2.2; else if (possede === grp.length - 1) v *= 1.3;
    return v;
  }
  /* Le robot i fait UNE chose s'il a quelque chose à faire ; renvoie vrai s'il a agi */
  function robot(G, alea = Math.random) {
    // 1) répondre à un échange qui lui est proposé
    if (G.echange && G.joueurs[G.echange.a].bot) { const e = G.echange; action(G, G.joueurs[e.a].id, 'repondre', { ok: jugerEchange(G, e) }); return true; }
    // 2) les enchères : chaque robot fait son offre
    if (G.phase === 'enchere') {
      const k = vivants(G).find(x => G.joueurs[x].bot && G.enchere.offres[x] === undefined);
      if (k === undefined) return false;
      const c = plateau(G.edition)[G.enchere.c], j = G.joueurs[k];
      const v = valeurPour(G, k, c.i) * (.55 + alea() * .45), max = j.argent - RESERVE;
      action(G, j.id, 'offre', { montant: Math.max(0, Math.min(Math.floor(v / 5) * 5, max)) }); return true;
    }
    // 3) un robot endetté se renfloue
    if (G.phase === 'dette' && G.joueurs[G.dette.qui].bot) { seRenflouer(G, G.dette.qui); return true; }
    const i = G.tour, j = G.joueurs[i]; if (!j.bot || G.phase === 'termine') return false;
    if (G.echange && G.echange.de === i) return false; // il attend une réponse
    if (G.phase === 'achat') {
      const c = plateau(G.edition)[j.pos], complete = valeurPour(G, i, c.i, { [c.i]: i }) > c.prix * 2;
      action(G, j.id, j.argent - c.prix >= RESERVE || (complete && j.argent >= c.prix) ? 'acheter' : 'refuser'); return true;
    }
    if (G.phase === 'lancer') {
      if (gerer(G, i)) return true;
      if (alea() < .12 && proposerUnEchange(G, i, alea)) return true;
      if (j.prison && j.sorties) { action(G, j.id, 'carteSortie'); return true; }
      if (j.prison && j.argent > 400 && Object.keys(G.proprio).length < 20) { action(G, j.id, 'payerPrison'); return true; }
      action(G, j.id, 'lancer', {}, alea); return true;
    }
    if (G.phase === 'fin') { if (gerer(G, i)) return true; action(G, j.id, 'finTour'); return true; }
    return false;
  }
  /* Construire et lever les hypothèques quand il a de l'argent d'avance */
  function gerer(G, i) {
    const j = G.joueurs[i], cs = plateau(G.edition);
    const hypo = proprietes(G, i).filter(k => G.proprio[k].hypo).sort((a, b) => cs[a].prix - cs[b].prix);
    if (hypo.length && j.argent - Math.ceil(cs[hypo[0]].prix * .55) > 500) { action(G, j.id, 'lever', { c: hypo[0] }); return true; }
    const constructibles = proprietes(G, i).filter(k => !peutConstruire(G, i, k)).sort((a, b) => G.proprio[a].maisons - G.proprio[b].maisons || cs[b].prix - cs[a].prix);
    for (const k of constructibles) if (j.argent - cs[k].maison >= 250) { action(G, j.id, 'construire', { c: k }); return true; }
    return false;
  }
  /* Vendre des maisons puis hypothéquer jusqu'à pouvoir payer ; sinon faillite */
  function seRenflouer(G, i) {
    const j = G.joueurs[i], cs = plateau(G.edition);
    if (j.argent >= G.dette.montant) return action(G, j.id, 'payerDette');
    const bati = proprietes(G, i).filter(k => G.proprio[k].maisons).sort((a, b) => G.proprio[b].maisons - G.proprio[a].maisons);
    for (const k of bati) if (!vendreMaison(G, i, k)) return;
    const libres = proprietes(G, i).filter(k => !G.proprio[k].hypo && !G.proprio[k].maisons).sort((a, b) => valeurPour(G, i, a) - valeurPour(G, i, b));
    for (const k of libres) if (!hypothequer(G, i, k)) return;
    action(G, j.id, 'faillite');
  }
  /* Le robot accepte-t-il ? Il compare ce qu'il gagne et ce qu'il perd */
  function jugerEchange(G, e) {
    const i = e.a, apres = {}; Object.entries(G.proprio).forEach(([k, p]) => { apres[k] = p.j; });
    e.donne.cases.forEach(k => { apres[k] = i; }); e.recoit.cases.forEach(k => { apres[k] = e.de; });
    const gain = e.donne.cases.reduce((s, k) => s + valeurPour(G, i, k, apres), 0) + e.donne.argent + e.donne.sorties * 50;
    const perte = e.recoit.cases.reduce((s, k) => s + valeurPour(G, i, k), 0) + e.recoit.argent + e.recoit.sorties * 50;
    // attention si l'autre complète un quartier grâce à l'échange
    const danger = e.recoit.cases.reduce((s, k) => s + (valeurPour(G, e.de, k, apres) > plateau(G.edition)[k].prix * 2 ? plateau(G.edition)[k].prix * .8 : 0), 0);
    return gain >= perte + danger;
  }
  /* Proposer un échange pour finir un quartier : d'abord un troc « gagnant-gagnant »
     (un terrain qui finit le quartier de l'autre), sinon une offre en argent */
  function proposerUnEchange(G, i, alea) {
    const cs = plateau(G.edition), j = G.joueurs[i];
    const manquants = g => { const grp = casesDuGroupe(cs, g); return grp.filter(c => !(G.proprio[c.i] && G.proprio[c.i].j === i)); };
    for (const g of [0, 1, 2, 3, 4, 5, 6, 7].sort(() => alea() - .5)) {
      const m = manquants(g); if (m.length !== 1) continue;
      const manque = m[0], p = G.proprio[manque.i];
      if (!p || p.maisons || G.joueurs[p.j].faillite) continue;
      const autre = p.j;
      // un de mes terrains qui aiderait l'autre à finir SON quartier ?
      const troc = proprietes(G, i).filter(k => cs[k].type === 'terrain' && cs[k].groupe !== g && !G.proprio[k].maisons)
        .find(k => casesDuGroupe(cs, cs[k].groupe).filter(c => c.i !== k).every(c => G.proprio[c.i] && G.proprio[c.i].j === autre));
      if (troc !== undefined) {
        const ecart = Math.max(0, manque.prix - cs[troc].prix);
        if (j.argent - ecart >= RESERVE) return !action(G, j.id, 'proposer', { a: autre, donne: { cases: [troc], argent: ecart }, recoit: { cases: [manque.i] } });
      }
      const offre = Math.floor(manque.prix * (2 + alea() * .8) / 10) * 10;
      if (j.argent - offre < RESERVE) continue;
      return !action(G, j.id, 'proposer', { a: autre, donne: { argent: offre }, recoit: { cases: [manque.i] } });
    }
    return false;
  }

  racine.MOTEUR = { plateau, creer, action, robot, horloge, loyer, valeurNette, proprietes, groupeComplet, peutConstruire, texteCarte, PIONS, COULEURS, fmt, achetable, vivants };
})(typeof window !== 'undefined' ? window : globalThis);
