/* =====================================================================
   TEXAS HOLD'EM — poker contre des robots (3 ou 5 adversaires)
   Chacun reçoit 2 cartes cachées, puis 5 cartes communes arrivent (flop 3, turn 1, river 1).
   4 tours d'enchères. La meilleure main de 5 cartes (parmi les 7) gagne le pot.
   On s'assoit avec une partie de ses jetons (la « cave ») et on la récupère en quittant la table.
   ===================================================================== */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .pk-table{position:relative;height:min(112vw,540px);border-radius:50%/34%;background:radial-gradient(110% 80% at 50% 40%,#17804f,#0f5132 50%,#0a3a24);box-shadow:inset 0 0 0 5px #6b4a1a,inset 0 0 0 10px #2a1a08,inset 0 10px 40px rgba(0,0,0,.45),0 18px 30px rgba(0,0,0,.55);margin:58px 14px 10px}
    .pk-centre{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;justify-items:center;gap:8px;width:86%}
    .pk-board{display:flex;gap:3px;--lc:min(10.5vw,46px);min-height:calc(var(--lc)*1.4)}
    .pk-board .vide{width:var(--lc);aspect-ratio:100/140;border-radius:7px;border:1.5px dashed rgba(255,255,255,.2)}
    .pk-pot{background:rgba(0,0,0,.5);border-radius:99px;padding:4px 14px;font-weight:900;color:var(--or);font-size:14px}
    .pk-siege{position:absolute;transform:translate(-50%,-50%);display:grid;justify-items:center;gap:2px;width:92px;text-align:center;transition:opacity .3s}
    .pk-siege.couche{opacity:.38}
    .pk-avatar{width:46px;height:46px;border-radius:50%;background:linear-gradient(160deg,#2a2f3d,#11141b);border:2px solid #555;display:grid;place-items:center;font-size:25px;position:relative}
    .pk-siege.actif .pk-avatar{border-color:var(--or);box-shadow:0 0 0 3px rgba(233,196,106,.35),0 0 18px rgba(233,196,106,.6);animation:respire 1s infinite}
    @keyframes respire{50%{box-shadow:0 0 0 6px rgba(233,196,106,.15),0 0 18px rgba(233,196,106,.6)}}
    .pk-nom{font-size:11.5px;font-weight:800;background:rgba(0,0,0,.6);border-radius:8px;padding:1px 7px;max-width:92px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .pk-stack{font-size:12px;color:var(--or);font-weight:900;position:relative;z-index:2;background:rgba(0,0,0,.6);border-radius:8px;padding:0 6px}
    .pk-action{position:absolute;top:-20px;font-size:11px;font-weight:900;background:#fff;color:#111;border-radius:8px;padding:2px 7px;white-space:nowrap;animation:tombe .25s}
    .pk-mise{position:absolute;font-size:11px;font-weight:900;display:flex;align-items:center;gap:3px;background:rgba(0,0,0,.55);border-radius:99px;padding:2px 7px 2px 2px;white-space:nowrap}
    .pk-mise .jeton{--t:18px}.pk-mise .jeton b{font-size:0}
    .pk-bouton{position:absolute;width:20px;height:20px;border-radius:50%;background:#fff;color:#111;font-size:11px;font-weight:900;display:grid;place-items:center;box-shadow:0 2px 4px rgba(0,0,0,.5)}
    .pk-cartes{display:flex;--lc:30px}.pk-cartes .carte + .carte{margin-left:-12px}
    .pk-moi{--lc:min(17vw,70px)}.pk-moi .carte + .carte{margin-left:-14px}
    .pk-mainnom{font-size:12px;font-weight:900;color:#2a1a00;background:var(--or);border-radius:8px;padding:1px 8px;white-space:nowrap}
    .pk-controles{display:grid;gap:8px}
    .pk-relance{display:grid;gap:8px;background:rgba(255,255,255,.05);border-radius:16px;padding:10px;border:1px solid rgba(255,255,255,.08)}
    .pk-relance input{width:100%;accent-color:#e9c46a}
    .pk-relance .montant{text-align:center;font-family:'Playfair Display',serif;font-size:26px;color:var(--or)}
    .pk-journal{font-size:12.5px;opacity:.75;text-align:center;min-height:18px;margin:0}
  </style>`);
  /* ----- La force d'une main ----- */
  const NOMS_MAINS = ['Carte haute', 'Paire', 'Deux paires', 'Brelan', 'Quinte', 'Couleur', 'Full', 'Carré', 'Quinte flush'];
  function eval5(c) {
    const rangs = c.map(x => x.r).sort((a, b) => b - a), couleur = c.every(x => x.s === c[0].s);
    const compte = {}; rangs.forEach(r => compte[r] = (compte[r] || 0) + 1);
    const groupes = Object.entries(compte).map(([r, n]) => [n, +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    const uniques = [...new Set(rangs)];
    let haut = 0;
    if (uniques.length === 5) { if (uniques[0] - uniques[4] === 4) haut = uniques[0]; else if (uniques[0] === 14 && uniques[1] === 5) haut = 5; }
    let cat;
    if (haut && couleur) cat = 8; else if (groupes[0][0] === 4) cat = 7; else if (groupes[0][0] === 3 && groupes[1][0] === 2) cat = 6;
    else if (couleur) cat = 5; else if (haut) cat = 4; else if (groupes[0][0] === 3) cat = 3; else if (groupes[0][0] === 2 && groupes[1][0] === 2) cat = 2; else if (groupes[0][0] === 2) cat = 1; else cat = 0;
    const departage = haut ? [haut] : groupes.map(g => g[1]);
    return departage.reduce((s, r, i) => s + r * Math.pow(15, 4 - i), cat * Math.pow(15, 5));
  }
  /* La meilleure main de 5 cartes parmi 5 à 7 */
  function meilleure(cartes) {
    let best = -1, n = cartes.length;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const cinq = cartes.filter((_, k) => k !== a && k !== b);
      if (n === 7) { const v = eval5(cinq); if (v > best) best = v; }
    }
    if (n === 5) return eval5(cartes);
    if (n === 6) { for (let a = 0; a < 6; a++) { const v = eval5(cartes.filter((_, k) => k !== a)); if (v > best) best = v; } }
    return best;
  }
  const nomMain = v => NOMS_MAINS[Math.floor(v / Math.pow(15, 5))];
  /* Les chances de gagner, estimées en jouant la fin de la main des centaines de fois au hasard */
  function chances(mesCartes, board, nbAdv, essais = 160) {
    const connues = new Set([...mesCartes, ...board].map(c => c.r + c.s));
    const reste = []; for (let r = 2; r <= 14; r++) for (const s of ['p', 'c', 'k', 't']) if (!connues.has(r + s)) reste.push({ r, s });
    let score = 0;
    for (let e = 0; e < essais; e++) {
      for (let i = 0; i < 5 - board.length + nbAdv * 2; i++) { const j = i + Math.floor(Math.random() * (reste.length - i)); [reste[i], reste[j]] = [reste[j], reste[i]]; }
      let k = 0; const b = board.concat(reste.slice(0, 5 - board.length)); k = 5 - board.length;
      const moi = meilleure(mesCartes.concat(b)); let mieux = 0, egal = 0;
      for (let a = 0; a < nbAdv; a++) { const v = meilleure([reste[k++], reste[k++]].concat(b)); if (v > moi) { mieux = 1; break; } if (v === moi) egal++; }
      if (!mieux) score += 1 / (egal + 1);
    }
    return score / essais;
  }

  /* ----- La table ----- */
  const ROBOTS = [['Lucky Luc', '🤠', { agr: .55, bluff: .08, prud: .5 }], ['Madame Rose', '👵', { agr: .25, bluff: .02, prud: .75 }], ['Big Tony', '🕶️', { agr: .8, bluff: .14, prud: .3 }],
    ['Zoé la Pro', '🦊', { agr: .6, bluff: .07, prud: .55 }], ['Professeur', '🧐', { agr: .4, bluff: .04, prud: .65 }], ['Kiki', '🐙', { agr: .7, bluff: .12, prud: .35 }], ['Le Baron', '🎩', { agr: .5, bluff: .06, prud: .6 }], ['Nina', '🐱', { agr: .45, bluff: .1, prud: .5 }]];
  const POS = { 4: [[50, 92], [4, 48], [50, 2], [96, 48]], 6: [[50, 92], [3, 72], [5, 24], [50, 2], [95, 24], [97, 72]] };
  const POS_MISE = { 4: [[50, 74], [22, 48], [50, 27], [78, 48]], 6: [[50, 74], [22, 72], [24, 32], [50, 27], [76, 32], [78, 72]] };
  let T = null, minuterie = null;
  const actifs = () => T.sieges.filter(s => !s.couche && !s.absent);
  const peutParler = s => !s.couche && !s.tapis && !s.absent;
  const potTotal = () => T.sieges.reduce((a, s) => a + s.engage, 0);
  const suivantDe = (i, filtre) => { for (let k = 1; k <= T.sieges.length; k++) { const j = (i + k) % T.sieges.length; if (filtre(T.sieges[j])) return j; } return -1; };
  function nouveauRobot(exclus) {
    const libres = ROBOTS.filter(r => !exclus.includes(r[0])), [nom, ico, perso] = libres[Math.floor(Math.random() * libres.length)];
    return { nom, ico, perso, bot: true, jetons: T.cave, cartes: [], mise: 0, engage: 0 };
  }
  function asseoir(nbAdv, cave) {
    if (!C.payer(cave)) return C.alerte('Pas assez de jetons');
    T = { cave, petite: Math.max(5, Math.round(cave / 100)), sieges: [], bouton: 0, board: [], phase: 'attente', journal: 'Bienvenue à la table !', nMain: 0 };
    T.grosse = T.petite * 2;
    T.sieges.push({ nom: 'Toi', ico: '🙂', moi: true, jetons: cave, cartes: [], mise: 0, engage: 0 });
    for (let i = 0; i < nbAdv; i++) T.sieges.push(nouveauRobot(T.sieges.map(s => s.nom)));
    T.bouton = Math.floor(Math.random() * T.sieges.length);
    nouvelleMain();
  }
  function nouvelleMain() {
    clearTimeout(minuterie);
    const moi = T.sieges[0];
    // les robots ruinés sont remplacés
    T.sieges.forEach((s, i) => { if (s.bot && s.jetons <= 0) { T.sieges[i] = nouveauRobot(T.sieges.map(x => x.nom)); T.journal = T.sieges[i].nom + ' s’assoit à la table.'; } });
    if (moi.jetons <= 0) { T.phase = 'ruine'; return dessiner(); }
    T.sieges.forEach(s => Object.assign(s, { cartes: [], mise: 0, engage: 0, couche: false, tapis: false, aParle: false, action: '', montre: false, gagne: 0, nomMain: '' }));
    T.paquet = C.paquet(1); T.board = []; T.nMain++; T.gagnants = [];
    T.bouton = suivantDe(T.bouton, s => s.jetons > 0);
    const n = T.sieges.length;
    const pb = n === 2 ? T.bouton : suivantDe(T.bouton, s => s.jetons > 0), gb = suivantDe(pb, s => s.jetons > 0);
    miser(T.sieges[pb], Math.min(T.petite, T.sieges[pb].jetons)); T.sieges[pb].action = 'Petite blinde';
    miser(T.sieges[gb], Math.min(T.grosse, T.sieges[gb].jetons)); T.sieges[gb].action = 'Grosse blinde';
    for (let tour = 0; tour < 2; tour++) T.sieges.forEach(s => s.cartes.push(T.paquet.pop()));
    T.miseMax = T.grosse; T.relanceMin = T.grosse; T.phase = 'preflop';
    T.courant = suivantDe(gb, peutParler);
    C.son.carte(); setTimeout(() => C.son.carte(), 150);
    T.journal = `Main n°${T.nMain} · blindes ${T.petite}/${T.grosse}`;
    dessiner(); suite();
  }
  function miser(s, montant) { montant = Math.min(montant, s.jetons); s.jetons -= montant; s.mise += montant; s.engage += montant; if (s.jetons === 0) s.tapis = true; }
  /* Une action (pour toi ou un robot) */
  function agir(i, type, vers) {
    const s = T.sieges[i], aSuivre = T.miseMax - s.mise;
    if (type === 'coucher') { s.couche = true; s.action = 'Couché'; }
    else if (type === 'suivre') { if (aSuivre <= 0) s.action = 'Parole'; else { miser(s, aSuivre); s.action = s.tapis ? 'Tapis !' : 'Suit ' + C.fmt(s.mise); C.son.jeton(); } }
    else { // relancer jusqu'à « vers » (total misé sur ce tour)
      vers = Math.min(vers, s.mise + s.jetons);
      const ajout = vers - s.mise; miser(s, ajout); C.son.jeton();
      if (s.mise > T.miseMax) {
        if (s.mise - T.miseMax >= T.relanceMin) T.relanceMin = s.mise - T.miseMax;
        T.miseMax = s.mise; T.sieges.forEach(x => { if (x !== s) x.aParle = false; });
        s.action = s.tapis ? 'Tapis !' : (T.miseMax === s.mise && aSuivre === 0 && T.phase !== 'preflop' ? 'Mise ' : 'Relance ') + C.fmt(s.mise);
      } else s.action = s.tapis ? 'Tapis !' : 'Suit';
    }
    s.aParle = true;
    T.journal = `${s.nom} : ${s.action}`;
    suite(true);
  }
  /* Qui parle ensuite ? Fin du tour d'enchères ? */
  function suite(apresAction) {
    if (actifs().length === 1) return fin();
    const restent = T.sieges.filter(peutParler);
    const tourFini = restent.every(s => s.aParle && s.mise === T.miseMax) || (restent.length <= 1 && restent.every(s => s.mise >= T.miseMax));
    if (tourFini) return prochaineRue();
    if (apresAction) T.courant = suivantDe(T.courant, peutParler);
    dessiner();
    const s = T.sieges[T.courant];
    if (s.bot) minuterie = setTimeout(() => jouerRobot(T.courant), 700 + Math.random() * 900);
  }
  async function prochaineRue() {
    T.sieges.forEach(s => { s.mise = 0; s.aParle = false; if (!s.couche && !s.tapis) s.action = ''; });
    T.miseMax = 0; T.relanceMin = T.grosse;
    if (T.phase === 'river') return fin();
    const nb = T.phase === 'preflop' ? 3 : 1;
    T.phase = { preflop: 'flop', flop: 'turn', turn: 'river' }[T.phase];
    T.paquet.pop(); // on « brûle » une carte, comme au casino
    for (let k = 0; k < nb; k++) T.board.push(T.paquet.pop());
    C.son.carte(); T.nouvelles = nb;
    T.courant = suivantDe(T.bouton, peutParler);
    // plus personne ne peut miser (tapis) : on déroule les cartes jusqu'au bout
    if (T.sieges.filter(peutParler).length <= 1) { T.sieges.forEach(s => { if (!s.couche) s.montre = true; }); dessiner(); await C.pause(1300); return prochaineRue(); }
    dessiner(); T.nouvelles = 0;
    const s = T.sieges[T.courant];
    if (s.bot) minuterie = setTimeout(() => jouerRobot(T.courant), 900 + Math.random() * 800);
  }
  /* Abattage : on partage le ou les pots (pots séparés quand quelqu'un est à tapis) */
  function fin() {
    clearTimeout(minuterie);
    const enLice = actifs();
    T.phase = 'fin';
    if (enLice.length === 1) {
      const g = enLice[0], pot = potTotal(); g.jetons += pot; g.gagne = pot; T.gagnants = [g];
      T.journal = `${g.nom} remporte ${C.fmt(pot)} (les autres se sont couchés)`;
    } else {
      enLice.forEach(s => { s.montre = true; s.valeur = meilleure(s.cartes.concat(T.board)); s.nomMain = nomMain(s.valeur); });
      const niveaux = [...new Set(T.sieges.map(s => s.engage).filter(x => x > 0))].sort((a, b) => a - b);
      let prec = 0, dernierGagnants = enLice;
      for (const niv of niveaux) {
        const part = T.sieges.reduce((a, s) => a + Math.min(s.engage, niv) - Math.min(s.engage, prec), 0);
        const eligibles = enLice.filter(s => s.engage >= niv);
        const groupe = eligibles.length ? eligibles : dernierGagnants;
        const max = Math.max(...groupe.map(s => s.valeur)), gagnants = groupe.filter(s => s.valeur === max);
        const chacun = Math.floor(part / gagnants.length); let reste = part - chacun * gagnants.length;
        gagnants.forEach(g => { g.jetons += chacun + (reste > 0 ? 1 : 0); g.gagne += chacun + (reste-- > 0 ? 1 : 0); });
        dernierGagnants = gagnants; prec = niv;
      }
      T.gagnants = T.sieges.filter(s => s.gagne > 0);
      const meilleurs = T.gagnants.slice().sort((a, b) => b.gagne - a.gagne);
      T.journal = meilleurs.map(g => `${g.nom} gagne ${C.fmt(g.gagne)} (${g.nomMain})`).join(' · ');
    }
    const moi = T.sieges[0];
    dessiner();
    if (moi.gagne > 0) C.annonce(moi.gagne > moi.engage ? 'Tu gagnes le pot !' : 'Partage', '+' + C.fmt(moi.gagne) + (moi.nomMain ? ' · ' + moi.nomMain : ''), moi.gagne >= T.cave ? 'jackpot' : 'gain');
    else if (!moi.couche) C.annonce('Perdu', T.gagnants[0] ? T.gagnants[0].nom + (T.gagnants[0].nomMain ? ' · ' + T.gagnants[0].nomMain : '') : '', 'perte');
    minuterie = setTimeout(() => { if (T && T.phase === 'fin' && C.$('.pk-table')) nouvelleMain(); }, moi.couche ? 2600 : 4200);
  }
  /* ----- Le cerveau des robots ----- */
  function jouerRobot(i) {
    if (!T || T.courant !== i || T.phase === 'fin') return;
    const s = T.sieges[i], p = s.perso, aSuivre = T.miseMax - s.mise, pot = potTotal();
    const nbAdv = actifs().length - 1;
    let e = chances(s.cartes, T.board, Math.max(1, nbAdv), T.board.length ? 180 : 120);
    e = Math.min(1, e * (1 + (p.agr - .5) * .3));
    const coteDuPot = aSuivre / (pot + aSuivre || 1), hasard = Math.random();
    const taille = () => T.miseMax + Math.max(T.relanceMin, Math.round(pot * (.45 + Math.random() * .6 * p.agr + .2) / T.petite) * T.petite);
    const fort = 1 / (nbAdv + 1) + .35 * (1 - p.prud * .4);
    if (aSuivre <= 0) {
      if (e > fort || hasard < p.bluff) return agir(i, 'relancer', e > .85 && hasard < .3 ? s.mise + s.jetons : taille());
      return agir(i, 'suivre');
    }
    if (e > fort + .12 && hasard < .45 + p.agr * .4) return agir(i, 'relancer', e > .88 && hasard < .4 ? s.mise + s.jetons : taille());
    if (e > coteDuPot + .04 * p.prud || (aSuivre <= T.grosse && e > .18)) return agir(i, 'suivre');
    if (hasard < p.bluff * .5 && aSuivre < s.jetons * .3) return agir(i, 'relancer', taille());
    return agir(i, 'coucher');
  }

  /* ----- L'écran ----- */
  let relance = null;
  function dessiner() {
    if (window.JEU_ACTIF !== 'holdem') return; // on n'affiche rien si on a changé de jeu
    if (!T) return accueil();
    const n = T.sieges.length, pos = POS[n] || POS[6], posM = POS_MISE[n] || POS_MISE[6], moi = T.sieges[0], fin = T.phase === 'fin';
    const sieges = T.sieges.map((s, i) => {
      const [x, y] = pos[i], [mx, my] = posM[i], actif = i === T.courant && !fin && T.phase !== 'ruine';
      const cartes = s.moi ? '' : `<div class="pk-cartes">${s.cartes.map(c => C.carte(s.montre ? c : null, s.montre ? 'retourne' + (T.gagnants.includes(s) ? ' gagne' : '') : '')).join('')}</div>`;
      return `<div class="pk-siege ${s.couche ? 'couche' : ''} ${actif ? 'actif' : ''}" style="left:${x}%;top:${y}%">
        ${s.action ? `<span class="pk-action">${C.esc(s.action)}</span>` : ''}${s.moi ? '' : `<div class="pk-avatar">${s.ico}</div>`}
        ${s.moi ? '' : `<span class="pk-nom">${C.esc(s.nom)}</span><span class="pk-stack">${C.fmt(s.jetons)}</span>${cartes}`}
        ${s.nomMain && !s.moi ? `<span class="pk-mainnom">${s.nomMain}</span>` : ''}</div>
        ${s.mise ? `<span class="pk-mise" style="left:${mx}%;top:${my}%;transform:translate(-50%,-50%)">${C.jeton(s.mise)}${C.fmt(s.mise)}</span>` : ''}
        ${i === T.bouton ? `<span class="pk-bouton" style="left:calc(${mx}% + ${mx < 50 ? 26 : mx > 50 ? -26 : 34}px);top:calc(${my}% + ${my < 50 ? -6 : 14}px)">D</span>` : ''}`;
    }).join('');
    // les cartes du milieu : les nouvelles arrivent l'une après l'autre
    const debutNouv = T.board.length - (T.nouvelles || 0);
    const board = Array.from({ length: 5 }, (_, k) => T.board[k] ? C.carte(T.board[k], '', k >= debutNouv ? (k - debutNouv) * .15 : 0) : '<div class="vide"></div>').join('');
    const maForce = moi.cartes.length && T.board.length >= 3 ? nomMain(meilleure(moi.cartes.concat(T.board))) : '';
    let html = C.entete('Texas Hold’em', true) + `<div class="pk-table">${sieges}
      <div class="pk-centre"><div class="pk-board">${board}</div><span class="pk-pot">Pot : ${C.fmt(potTotal())}</span></div></div>
      <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-top:-6px">
        <div class="pk-moi main" style="${moi.couche ? 'opacity:.45' : ''}">${moi.cartes.map(c => C.carte(c, T.gagnants.includes(moi) ? 'gagne' : '')).join('')}</div>
        <div style="display:grid;gap:4px"><span class="pk-stack" style="font-size:20px">🪙 ${C.fmt(moi.jetons)}</span>${moi.cartes.length && T.board.length >= 3 && !moi.couche ? `<span class="pk-mainnom">${maForce}</span>` : ''}${moi.action ? `<span style="font-size:12px;opacity:.75">${C.esc(moi.action)}</span>` : ''}</div></div>
      <p class="pk-journal">${C.esc(T.journal)}</p><div class="pk-controles" id="pkControles">${controles()}</div>`;
    C.$('#app').innerHTML = html;
  }
  function controles() {
    const moi = T.sieges[0];
    if (T.phase === 'ruine') return `<p class="inscription" style="font-size:15px">Tu n’as plus de jetons à cette table.</p><button class="btn" data-a="pkRecave">Se recaver (${C.fmt(T.cave)})</button><button class="btn sombre" data-a="pkQuitter">Quitter la table</button>`;
    if (T.phase === 'fin') return `<div class="ligne"><button class="btn sombre" data-a="pkQuitter">Quitter la table</button><button class="btn" data-a="pkSuivante">Main suivante</button></div>`;
    if (T.courant !== 0 || moi.couche || moi.tapis) return `<p class="inscription" style="font-size:15px">${moi.couche ? 'Tu t’es couché, la main continue…' : moi.tapis ? 'Tu es à tapis !' : 'À ' + C.esc(T.sieges[T.courant].nom) + ' de parler…'}</p><button class="btn sombre petit" data-a="pkQuitter">Quitter la table</button>`;
    const aSuivre = T.miseMax - moi.mise, min = Math.min(T.miseMax + T.relanceMin, moi.mise + moi.jetons), max = moi.mise + moi.jetons;
    if (relance) {
      const pot = potTotal() + aSuivre;
      const presets = [['Min', min], ['½ pot', T.miseMax + Math.round(pot / 2)], ['Pot', T.miseMax + pot], ['Tapis', max]].filter(([, v]) => v >= min && v <= max);
      return `<div class="pk-relance"><div class="montant" id="pkMontant">${C.fmt(relance.vers)}</div>
        <input type="range" id="pkCurseur" min="${min}" max="${max}" step="${T.petite}" value="${relance.vers}">
        <div class="ligne">${presets.map(([l, v]) => `<button class="btn sombre petit" data-a="pkPreset" data-v="${v}">${l}</button>`).join('')}</div>
        <div class="ligne"><button class="btn sombre" data-a="pkAnnulerRelance">Annuler</button><button class="btn" data-a="pkValiderRelance">${relance.vers >= max ? 'Tapis !' : (T.miseMax ? 'Relancer à ' : 'Miser ') + C.fmt(relance.vers)}</button></div></div>`;
    }
    return `<div class="ligne"><button class="btn rouge" data-a="pkCoucher">Se coucher</button><button class="btn vert" data-a="pkSuivre">${aSuivre <= 0 ? 'Parole' : aSuivre >= moi.jetons ? 'Tapis ' + C.fmt(moi.jetons) : 'Suivre ' + C.fmt(aSuivre)}</button>
      <button class="btn" data-a="pkRelancer" ${moi.jetons > aSuivre ? '' : 'disabled'}>${T.miseMax ? 'Relancer' : 'Miser'}</button></div>`;
  }
  function accueil() {
    if (window.JEU_ACTIF !== 'holdem') return; // on n'affiche rien si on a changé de jeu
    const max = C.jetons(), caves = [500, 1000, 2000, 5000].filter(v => v <= max);
    C.$('#app').innerHTML = C.entete('Texas Hold’em', true) + `<div class="tapis" style="text-align:center;padding:22px 14px">
      <div style="font-size:54px">🃏♠️♥️</div><h3 style="color:var(--or);font-size:24px">Une table de poker t’attend</h3>
      <p class="note" style="opacity:.8">Tu t’assois avec une partie de tes jetons (la cave). Tu récupères ce qu’il te reste en quittant la table.</p>
      <h4 style="margin:6px 0 0;letter-spacing:.1em;font-size:12px;opacity:.7">ADVERSAIRES</h4>
      <div class="ligne"><button class="btn ${T_choix.adv === 3 ? '' : 'sombre'} petit" data-a="pkAdv" data-v="3">3 robots</button><button class="btn ${T_choix.adv === 5 ? '' : 'sombre'} petit" data-a="pkAdv" data-v="5">5 robots</button></div>
      <h4 style="margin:6px 0 0;letter-spacing:.1em;font-size:12px;opacity:.7">CAVE</h4>
      ${caves.length ? `<div class="ligne">${caves.map(v => `<button class="btn petit ${T_choix.cave === v ? '' : 'sombre'}" data-a="pkCave" data-v="${v}">${C.fmt(v)}</button>`).join('')}</div>
      <button class="btn vert" data-a="pkAsseoir">S’asseoir à la table</button>` : '<p>Il te faut au moins 500 jetons.</p>'}</div>`;
  }
  const T_choix = { adv: 5, cave: 1000 };
  JEUX.holdem = {
    titre: 'Texas Hold’em', ico: '♠️', sous: 'Le poker contre des robots malins', fond: 'linear-gradient(140deg,#1d4ed8,#0b1f5c)',
    regles: `<p>Tu reçois 2 cartes cachées. 5 cartes communes arrivent au milieu : 3 d’un coup (le flop), puis 1 (le turn), puis 1 (la river). Ta main = les 5 meilleures cartes parmi tes 2 et les 5 du milieu.</p>
      <p>À chaque tour, tu peux <b>te coucher</b> (abandonner), <b>suivre</b> (mettre autant que les autres), <b>parler</b> (ne rien ajouter si personne n’a misé) ou <b>relancer</b>. Le pot va à la meilleure main, ou au dernier qui n’a pas abandonné.</p>
      <table class="tableau">${NOMS_MAINS.slice().reverse().map((n, k) => `<tr><td>${n}</td><td>${['5 cartes qui se suivent, même couleur', '4 cartes pareilles', 'brelan + paire', '5 cartes de même couleur', '5 cartes qui se suivent', '3 cartes pareilles', '2 paires', '2 cartes pareilles', 'la plus haute carte'][k]}</td></tr>`).join('')}</table>`,
    ouvrir() {
      if (!T) { T_choix.cave = Math.min(T_choix.cave, [500, 1000, 2000, 5000].filter(v => v <= C.jetons()).pop() || 500); return accueil(); }
      dessiner(); // on revient à la table : si c'est à un robot de jouer, il reprend
      if (T.phase === 'fin') minuterie = setTimeout(nouvelleMain, 1500);
      else if (T.phase !== 'ruine' && T.sieges[T.courant] && T.sieges[T.courant].bot) minuterie = setTimeout(() => jouerRobot(T.courant), 800);
    },
    quitter() { clearTimeout(minuterie); },
    actions: {
      pkAdv: b => { T_choix.adv = +b.dataset.v; C.son.bouton(); accueil(); },
      pkCave: b => { T_choix.cave = +b.dataset.v; C.son.jeton(); accueil(); },
      pkAsseoir: () => asseoir(T_choix.adv, T_choix.cave),
      pkCoucher: () => { if (T.courant === 0) { relance = null; agir(0, 'coucher'); } },
      pkSuivre: () => { if (T.courant === 0) { relance = null; agir(0, 'suivre'); } },
      pkRelancer: () => { const moi = T.sieges[0]; relance = { vers: Math.min(T.miseMax + T.relanceMin, moi.mise + moi.jetons) }; dessiner(); brancherCurseur(); },
      pkPreset: b => { relance.vers = +b.dataset.v; dessiner(); brancherCurseur(); },
      pkAnnulerRelance: () => { relance = null; dessiner(); },
      pkValiderRelance: () => { const v = relance.vers; relance = null; agir(0, 'relancer', v); },
      pkSuivante: () => nouvelleMain(),
      pkRecave: () => { if (!C.payer(T.cave)) return C.alerte('Pas assez de jetons'); T.sieges[0].jetons = T.cave; nouvelleMain(); },
      pkQuitter: () => {
        clearTimeout(minuterie);
        const reste = T.sieges[0].jetons;
        if (reste > 0) C.gagner(reste, 0);
        const bilan = reste - T.cave; T = null; relance = null;
        C.annonce('Tu quittes la table', (bilan >= 0 ? '+' : '−') + C.fmt(Math.abs(bilan)) + ' sur ta cave', bilan > 0 ? 'gain' : '');
        accueil();
      }
    }
  };
  function brancherCurseur() {
    const c = C.$('#pkCurseur'); if (!c) return;
    c.addEventListener('input', () => { relance.vers = +c.value; C.$('#pkMontant').textContent = C.fmt(relance.vers); const b = C.$('[data-a=pkValiderRelance]'); const max = T.sieges[0].mise + T.sieges[0].jetons; b.textContent = relance.vers >= max ? 'Tapis !' : (T.miseMax ? 'Relancer à ' : 'Miser ') + C.fmt(relance.vers); });
  }
  JEUX.holdem.test = { eval5, meilleure, nomMain, chances }; // pour les tests
})();
