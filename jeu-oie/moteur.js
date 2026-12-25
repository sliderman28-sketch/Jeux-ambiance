/* =====================================================================
   JEU DE L'OIE — les règles traditionnelles (63 cases)
   Chacun lance les dés et avance son pion. Les cases spéciales :
   l'Oie (on rejoue la même distance), le Pont, l'Hôtellerie, le Puits,
   le Labyrinthe, la Prison, la Mort… Il faut arriver pile sur la 63.
   ===================================================================== */
(function () {
  const OIES = [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59];
  const CASES = { 6: 'pont', 19: 'hotel', 31: 'puits', 42: 'labyrinthe', 52: 'prison', 58: 'mort', 63: 'jardin' };
  OIES.forEach(c => CASES[c] = 'oie');
  function creer(opt, joueurs) {
    const G = {
      regles: Object.assign({ des: 2, echange: true }, opt),
      joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, bot: !!p.bot })),
      pos: joueurs.map(() => 0), bloque: joueurs.map(() => null), premier: joueurs.map(() => true),
      tour: 0, phase: 'jeu', dernier: null, n: 0, journal: [], evts: []
    };
    noter(G, `La partie commence ! ${G.joueurs[0].nom} lance les dés en premier.`);
    G.evts.push({ k: 'tour', qui: 0 });
    return G;
  }
  function noter(G, t) { G.journal.unshift(t); G.journal = G.journal.slice(0, 60); }
  const de = () => 1 + Math.floor(Math.random() * 6);

  function action(G, id, a) {
    const k = G.joueurs.findIndex(j => j.id === id);
    if (k < 0) return 'Tu ne joues pas';
    if (G.phase !== 'jeu') return 'La partie est finie';
    if (a !== 'lancer') return 'Action inconnue';
    if (G.tour !== k) return 'Ce n’est pas ton tour';
    const nom = G.joueurs[k].nom, des = +G.regles.des === 1 ? [de()] : [de(), de()], s = des.reduce((a, b) => a + b, 0);
    const depart = G.pos[k], chemin = [depart], msgs = [];
    let p = depart, sens = 1;
    // on avance case par case (et on recule si on dépasse la 63)
    const avancer = n => { for (let i = 0; i < n; i++) { if (p === 63) sens = -1; p += sens; chemin.push(p); } };
    const sauter = (vers, m) => { p = vers; chemin.push(p); msgs.push(m); };
    if (G.premier[k] && des.length === 2 && s === 9) {
      // premier lancer : 6 et 3 mène à la case 26, 5 et 4 à la case 53
      G.premier[k] = false;
      if (des.includes(6)) { avancer(9); sauter(26, '6 et 3 au premier lancer : direction la case 26 !'); }
      else { avancer(9); sauter(53, '5 et 4 au premier lancer : direction la case 53 !'); }
    } else {
      G.premier[k] = false; avancer(s);
      // les cases spéciales, qui peuvent s'enchaîner
      for (let garde = 0; garde < 12; garde++) {
        const c = CASES[p];
        if (c === 'oie') { msgs.push(`🪿 Une oie en case ${p} : on avance encore de ${s} !`); avancer(s); continue; }
        if (c === 'pont') { sauter(12, '🌉 Le pont : on passe directement à la case 12.'); continue; }
        if (c === 'labyrinthe') { sauter(30, '🌀 Perdu dans le labyrinthe : retour à la case 30.'); continue; }
        if (c === 'mort') { sauter(0, '💀 La mort ! Retour au tout début…'); continue; }
        break;
      }
    }
    // on arrive sur une case occupée : l'autre pion prend notre ancienne place
    const autre = G.pos.findIndex((q, i) => i !== k && q === p && p !== 0 && p !== 63);
    if (autre >= 0 && G.regles.echange && !['puits', 'prison', 'hotel'].includes(CASES[p])) {
      G.pos[autre] = depart; msgs.push(`🔄 La place était prise : ${G.joueurs[autre].nom} part en case ${depart}.`);
    }
    G.pos[k] = p;
    const c = CASES[p];
    if (c === 'hotel') { G.bloque[k] = { t: 'hotel', tours: 2 }; msgs.push('🏨 L’hôtellerie : on se repose 2 tours.'); }
    if (c === 'puits' || c === 'prison') {
      // celui qui y était est libéré, le nouveau arrivant reste coincé
      G.joueurs.forEach((j, i) => { if (i !== k && G.pos[i] === p && G.bloque[i]) { G.bloque[i] = null; msgs.push(`🎉 ${j.nom} est délivré${c === 'puits' ? ' du puits' : ' de prison'} !`); } });
      G.bloque[k] = { t: c }; msgs.push(c === 'puits' ? '🕳️ Tombé dans le puits ! Il faut attendre qu’un autre joueur vienne te délivrer.' : '⛓️ En prison ! Il faut attendre qu’un autre joueur prenne ta place.');
    }
    G.n++;
    G.dernier = { n: G.n, qui: k, des, chemin, msgs };
    noter(G, `${nom} fait ${des.join(' + ')} et arrive en case ${p}.`); msgs.forEach(m => noter(G, '   ' + m));
    G.evts.push({ k: 'lancer', qui: k, des, s });
    if (p === 63) { G.phase = 'termine'; G.vainqueur = k; noter(G, `🏆 ${nom} arrive au jardin de l’oie et gagne !`); G.evts.push({ k: 'victoire', qui: k }); return; }
    suivant(G);
  }
  // au tour du suivant, en sautant ceux qui sont bloqués
  function suivant(G) {
    const n = G.joueurs.length;
    if (G.bloque.every(b => b && b.t !== 'hotel')) { // tout le monde est coincé : on libère tout le monde
      G.bloque = G.bloque.map(() => null); noter(G, 'Tout le monde est coincé : tout le monde est libéré !');
    }
    let t = G.tour;
    for (let i = 0; i < n * 4; i++) {
      t = (t + 1) % n; const b = G.bloque[t];
      if (!b) break;
      if (b.t === 'hotel') { b.tours--; if (b.tours <= 0) G.bloque[t] = null; noter(G, `${G.joueurs[t].nom} se repose à l’hôtellerie.`); G.evts.push({ k: 'saute', qui: t }); continue; }
    }
    G.tour = t; G.evts.push({ k: 'tour', qui: t });
  }
  function robot(G) { if (G.phase !== 'jeu') return false; const j = G.joueurs[G.tour]; if (!j || !j.bot) return false; return !action(G, j.id, 'lancer'); }
  function robotAttend(G) { const j = G.joueurs[G.tour]; if (!j || !j.bot || G.phase !== 'jeu') return 0; return 900 + (G.dernier ? G.dernier.chemin.length * 160 + G.dernier.msgs.length * 300 : 0); }
  const api = { CASES, creer, action, robot, robotAttend };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
