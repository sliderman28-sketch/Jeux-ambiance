/* =====================================================================
   STRIP POKER (version drôle, sans nudité) — poker fermé à 5 cartes contre des robots
   Chacun commence avec 6 accessoires (chapeau, lunettes, écharpe, chaussures, veste, t-shirt)
   et garde toujours son maillot de bain 🩳.
   Une main : on reçoit 5 cartes, on en échange jusqu'à 3 (4 si on garde un As),
   on peut DOUBLER l'enjeu (les autres suivent ou se couchent en perdant 1 accessoire),
   puis la plus FAIBLE main perd 1 accessoire (2 si l'enjeu est doublé), et la plus forte
   en récupère un. Celui qui doit perdre un accessoire alors qu'il est en maillot est éliminé.
   Pas de jetons en jeu ; gagner la partie rapporte un bonus de 300 jetons.
   ===================================================================== */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .sp-adv{display:grid;gap:8px}
    .sp-joueur{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:center;background:rgba(0,0,0,.22);border-radius:16px;padding:8px 10px;position:relative;transition:opacity .3s}
    .sp-joueur.elimine{opacity:.4}
    .sp-tete{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font-size:34px;background:radial-gradient(circle at 40% 35%,#3a4256,#151923);border:2px solid rgba(255,255,255,.15);grid-row:span 2;position:relative}
    .sp-tete .bulle{position:absolute;left:58px;top:-6px;white-space:nowrap;background:#fff;color:#111;font-size:11.5px;font-weight:800;border-radius:10px;padding:3px 8px;z-index:3;animation:tombe .25s}
    .sp-nom{font-weight:900;font-size:14px;display:flex;gap:6px;align-items:center}
    .sp-etat{font-size:11px;font-weight:900;background:var(--or);color:#2a1a00;border-radius:8px;padding:1px 7px}
    .sp-garde{display:flex;gap:3px;flex-wrap:wrap}
    .sp-garde span{font-size:19px;line-height:1;transition:all .4s}
    .sp-garde span.perdu{filter:grayscale(1);opacity:.2;transform:scale(.8)}
    .sp-garde span.vole{animation:vole .9s}
    @keyframes vole{0%{transform:none}40%{transform:translateY(-26px) rotate(-30deg) scale(1.5)}100%{transform:scale(.8);opacity:.2}}
    .sp-garde span.revient{animation:revient .7s}
    @keyframes revient{from{transform:translateY(-26px) scale(1.6)}}
    .sp-cartes-adv{display:flex;--lc:28px;grid-column:2}.sp-cartes-adv .carte + .carte{margin-left:-10px}
    .sp-main{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
    .sp-main button{display:grid;gap:4px;justify-items:center}
    .sp-main .carte{width:100%}
    .sp-main small{font-size:11px;font-weight:900;color:#ffd60a;min-height:14px;letter-spacing:.06em}
    .sp-enjeu{text-align:center;font-family:'Playfair Display',serif;font-size:18px;color:var(--or)}
    .sp-vestiaire{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;min-height:26px;font-size:20px}
  </style>`);
  const { eval5, nomMain } = JEUX.holdem.test;
  const HABITS = [['🎩', 'chapeau'], ['🕶️', 'lunettes'], ['🧣', 'écharpe'], ['👟', 'chaussures'], ['🧥', 'veste'], ['👕', 't-shirt']];
  const ADVERSAIRES = [
    { nom: 'Gégé', ico: '🧔', audace: .55, repliques: ['Oh non, pas mon {h} !', 'Bon… j’avais chaud de toute façon.', 'Tu bluffais, avoue !'] },
    { nom: 'Mamie Jo', ico: '👵', audace: .35, repliques: ['Mon {h} ! Il était tout neuf !', 'De mon temps, on jouait aux dames…', 'Rends-moi mon {h}, galopin !'] },
    { nom: 'Lulu', ico: '👩‍🦰', audace: .7, repliques: ['Pfff, ce {h} ne m’allait pas.', 'La prochaine est pour moi !', 'Même pas froid !'] },
    { nom: 'Robert', ico: '👨‍🦲', audace: .45, repliques: ['Mon {h} porte-bonheur…', 'Ça caille, là !', 'Je demande un recomptage !'] }
  ];
  let E = null;
  const enJeu = () => E.joueurs.filter(j => !j.elimine);
  const portes = j => j.habits.filter(Boolean).length;
  function nouvellePartie(nb) {
    const adv = ADVERSAIRES.slice().sort(() => Math.random() - .5).slice(0, nb);
    E = { joueurs: [{ nom: 'Toi', ico: '🙂', moi: true }, ...adv.map(a => Object.assign({}, a))], phase: 'debut', message: '', vestiaire: [], nMain: 0 };
    E.joueurs.forEach(j => { j.habits = HABITS.map(() => true); j.elimine = false; });
    nouvelleMain();
  }
  function nouvelleMain() {
    E.paquet = C.paquet(1); E.nMain++; E.enjeu = 1; E.doubleur = null; E.anims = {};
    E.joueurs.forEach(j => { Object.assign(j, { cartes: [], garde: [true, true, true, true, true], couche: false, etat: '', bulle: '', montre: false, change: null }); if (!j.elimine) for (let k = 0; k < 5; k++) j.cartes.push(E.paquet.pop()); });
    E.phase = 'echange'; E.message = 'Touche les cartes à échanger (3 au plus, 4 si tu gardes un As).';
    for (let k = 0; k < 5; k++) setTimeout(() => C.son.carte(), k * 90);
    dessiner();
  }
  /* Le choix des robots : quelles cartes garder ? */
  function choixRobot(c) {
    const compte = {}; c.forEach(x => compte[x.r] = (compte[x.r] || 0) + 1);
    const v = eval5(c), cat = Math.floor(v / Math.pow(15, 5));
    if (cat >= 4) return c.map(() => true); // quinte ou mieux : on garde tout
    if (cat >= 1) return c.map(x => compte[x.r] >= 2); // paires, brelan, carré : on garde les cartes en double
    const coul = {}; c.forEach(x => coul[x.s] = (coul[x.s] || 0) + 1);
    const s4 = Object.keys(coul).find(s => coul[s] >= 4); if (s4) return c.map(x => x.s === s4);
    const r = [...new Set(c.map(x => x.r))].sort((a, b) => a - b);
    for (let i = 0; i + 3 < r.length; i++) if (r[i + 3] - r[i] === 3) return c.map(x => x.r >= r[i] && x.r <= r[i + 3]);
    const hautes = c.slice().sort((a, b) => b.r - a.r);
    return c.map(x => x === hautes[0] || (x === hautes[1] && hautes[1].r >= 11));
  }
  function echanger(j) {
    const nb = j.garde.filter(g => !g).length;
    j.cartes = j.cartes.map((c, k) => j.garde[k] ? c : E.paquet.pop());
    j.change = nb; j.etat = nb ? `change ${nb}` : 'garde tout';
  }
  const force = j => eval5(j.cartes);
  async function apresEchange() {
    const moi = E.joueurs[0];
    echanger(moi);
    E.joueurs.slice(1).forEach(j => {
      if (j.elimine) return;
      j.garde = choixRobot(j.cartes);
      // même règle que toi : 3 cartes au plus, 4 s'il garde un As
      const ordre = j.cartes.map((c, k) => k).sort((a, b) => j.cartes[b].r - j.cartes[a].r);
      while (j.garde.filter(g => !g).length > (j.cartes.some((c, k) => j.garde[k] && c.r === 14) ? 4 : 3)) j.garde[ordre.find(k => !j.garde[k])] = true;
      echanger(j);
    });
    for (let k = 0; k < 5; k++) if (!moi.garde[k]) setTimeout(() => C.son.carte(), k * 90);
    E.phase = 'enjeu'; E.message = `Ta main : ${nomMain(force(moi))}. Tu doubles l’enjeu ?`;
    dessiner();
  }
  /* L'enjeu : on peut doubler ; les autres acceptent ou se couchent (et perdent 1 accessoire) */
  async function decisionEnjeu(jeDouble) {
    const moi = E.joueurs[0];
    E.phase = 'robots'; dessiner();
    if (jeDouble) { E.enjeu = 2; E.doubleur = moi; moi.etat = 'double !'; C.son.jeton(); }
    else {
      // un robot sûr de lui peut doubler à son tour
      for (const j of E.joueurs.slice(1)) {
        if (j.elimine) continue;
        const cat = Math.floor(force(j) / Math.pow(15, 5));
        if (cat >= 2 || (cat === 1 && Math.random() < j.audace * .4) || Math.random() < j.audace * .08) { E.enjeu = 2; E.doubleur = j; j.etat = 'double !'; j.bulle = 'Je double !'; C.son.jeton(); break; }
      }
    }
    dessiner(); await C.pause(700);
    if (E.doubleur && E.doubleur !== moi) { E.phase = 'repondre'; E.message = `${E.doubleur.nom} double l’enjeu ! Le perdant perdra 2 accessoires.`; return dessiner(); }
    await reponsesRobots();
  }
  async function reponsesRobots() {
    for (const j of E.joueurs.slice(1)) {
      if (j.elimine || j === E.doubleur || E.enjeu === 1) continue;
      const cat = Math.floor(force(j) / Math.pow(15, 5)), paire = cat === 1 ? Math.max(...j.cartes.filter(c => j.cartes.filter(x => x.r === c.r).length >= 2).map(c => c.r)) : 0;
      const tient = cat >= 2 || paire >= 9 || Math.random() < j.audace * .3;
      if (!tient) { j.couche = true; j.etat = 'se couche'; await perdre(j, 1, 'se couche'); dessiner(); await C.pause(600); }
      else { j.etat = 'accepte'; dessiner(); await C.pause(350); }
    }
    abattage();
  }
  /* Retirer des accessoires (ou éliminer celui qui est déjà en maillot) */
  async function perdre(j, n, raison) {
    for (let k = 0; k < n; k++) {
      const i = j.habits.lastIndexOf(true);
      if (i < 0) { j.elimine = true; j.bulle = j.moi ? '' : 'Je rentre en maillot !'; j.etat = 'éliminé'; break; }
      j.habits[i] = false; E.anims[j.nom + i] = 'vole';
      E.vestiaire.push(HABITS[i][0]);
      if (!j.moi && !j.bulle) j.bulle = j.repliques[Math.floor(Math.random() * j.repliques.length)].replace('{h}', HABITS[i][1]);
      C.bruitHabit();
    }
  }
  async function abattage() {
    const restants = enJeu().filter(j => !j.couche);
    restants.forEach(j => { j.montre = true; j.nomMain = nomMain(force(j)); });
    E.phase = 'abattage'; dessiner(); await C.pause(900);
    if (restants.length > 1) {
      const min = Math.min(...restants.map(force)), max = Math.max(...restants.map(force));
      const perdants = restants.filter(j => force(j) === min), gagnant = restants.filter(j => force(j) === max);
      if (min !== max) for (const p of perdants) await perdre(p, E.enjeu);
      // le meilleur récupère un accessoire (s'il lui en manque)
      if (gagnant.length === 1 && min !== max) { const g = gagnant[0], i = g.habits.indexOf(false); if (i >= 0) { g.habits[i] = true; E.anims[g.nom + i] = 'revient'; const v = E.vestiaire.indexOf(HABITS[i][0]); if (v >= 0) E.vestiaire.splice(v, 1); } }
      const moi = E.joueurs[0];
      E.message = min === max ? 'Égalité parfaite, personne ne perd rien !' : `${perdants.map(p => p.moi ? 'Tu perds' : p.nom + ' perd').join(', ')} ${E.enjeu > 1 ? 'deux accessoires' : 'un accessoire'} · ${gagnant[0].moi ? 'tu gagnes' : gagnant[0].nom + ' gagne'} avec ${gagnant[0].nomMain}`;
      if (perdants.includes(moi) && min !== max) C.annonce('Aïe !', moi.elimine ? 'Tu es éliminé…' : 'Tu perds ' + (E.enjeu > 1 ? '2 accessoires' : 'un accessoire'), 'perte');
      else if (gagnant[0].moi && min !== max) C.annonce('Bien joué !', gagnant[0].nomMain, 'gain');
    } else E.message = `${restants[0].moi ? 'Tout le monde s’est couché devant toi !' : restants[0].nom + ' reste seul en jeu.'}`;
    E.phase = 'fin';
    const moi = E.joueurs[0];
    if (moi.elimine) { E.phase = 'perdu'; E.message = 'Tu rentres chez toi en maillot de bain ! 🩳'; }
    else if (enJeu().length === 1) { E.phase = 'gagne'; E.message = 'Tous les autres sont rentrés en maillot. Tu gagnes la partie !'; C.gagner(300, 300); setTimeout(() => C.annonce('Victoire !', '+300 jetons de bonus', 'jackpot'), 600); }
    dessiner();
  }
  /* ----- L'écran ----- */
  function dessiner() {
    if (window.JEU_ACTIF !== 'strippoker') return;
    if (!E) return accueil();
    const moi = E.joueurs[0], ph = E.phase;
    const garde = j => `<div class="sp-garde">${HABITS.map(([h], i) => `<span class="${j.habits[i] ? '' : 'perdu'} ${E.anims[j.nom + i] || ''}">${h}</span>`).join('')}<span>🩳</span></div>`;
    const adv = E.joueurs.slice(1).map(j => `<div class="sp-joueur ${j.elimine ? 'elimine' : ''}"><div class="sp-tete">${j.ico}${j.bulle ? `<span class="bulle">${C.esc(j.bulle)}</span>` : ''}</div>
      <div class="sp-nom">${C.esc(j.nom)}${j.etat ? `<span class="sp-etat">${C.esc(j.etat)}</span>` : ''}${j.nomMain && j.montre ? `<span style="font-size:11px;opacity:.85">${j.nomMain}</span>` : ''}</div>${garde(j)}
      ${j.elimine ? '' : `<div class="sp-cartes-adv">${j.cartes.map(c => C.carte(j.montre ? c : null)).join('')}</div>`}</div>`).join('');
    const choisir = ph === 'echange';
    const main = moi.elimine ? '' : `<div class="sp-main">${moi.cartes.map((c, k) => `<button data-a="spGarder" data-k="${k}" ${choisir ? '' : 'disabled'}>${C.carte(c, (choisir && !moi.garde[k] ? 'terne' : ''))}<small>${choisir ? (moi.garde[k] ? 'GARDÉE' : 'ÉCHANGÉE') : ''}</small></button>`).join('')}</div>`;
    let boutons = '';
    if (ph === 'echange') { const nb = moi.garde.filter(g => !g).length; boutons = `<button class="btn" data-a="spEchanger">${nb ? 'Échanger ' + nb + ' carte' + (nb > 1 ? 's' : '') : 'Garder mes 5 cartes'}</button>`; }
    else if (ph === 'enjeu') boutons = `<div class="ligne"><button class="btn sombre" data-a="spContinuer">On continue</button><button class="btn rouge" data-a="spDoubler">🔥 Doubler l’enjeu</button></div>`;
    else if (ph === 'repondre') boutons = `<div class="ligne"><button class="btn sombre" data-a="spCoucher">Me coucher (−1)</button><button class="btn" data-a="spAccepter">J’accepte le défi</button></div>`;
    else if (ph === 'fin') boutons = `<button class="btn" data-a="spSuivante">Main suivante</button>`;
    else if (ph === 'perdu' || ph === 'gagne') boutons = `<button class="btn" data-a="spRejouer">Nouvelle partie</button><button class="btn sombre petit" data-a="spMenu">Changer d’adversaires</button>`;
    C.$('#app').innerHTML = C.entete('Strip poker', true) + `<div class="tapis rouge" style="padding:12px 10px">
        <p class="inscription">Main n°${E.nMain} · enjeu : ${E.enjeu > 1 ? '2 accessoires 🔥' : '1 accessoire'}</p>
        <div class="sp-adv">${adv}</div>
        <div class="sp-vestiaire" title="Le vestiaire">${E.vestiaire.length ? '🧺 ' + E.vestiaire.join('') : ''}</div></div>
      <div class="sp-joueur" style="background:rgba(255,255,255,.05)"><div class="sp-tete">${moi.ico}</div><div class="sp-nom">Toi ${moi.etat ? `<span class="sp-etat">${moi.etat}</span>` : ''}${!moi.elimine && moi.cartes.length ? `<span style="font-size:12px;opacity:.85">${nomMain(force(moi))}</span>` : ''}</div>${garde(moi)}</div>
      ${main}<p class="sp-enjeu" style="font-size:15px;margin:0">${C.esc(E.message)}</p>${boutons}`;
    E.anims = {};
    E.joueurs.forEach(j => { if (j.bulle && ph !== 'robots' && ph !== 'abattage') setTimeout(() => { j.bulle = ''; }, 2500); });
  }
  function accueil() {
    if (window.JEU_ACTIF !== 'strippoker') return;
    C.$('#app').innerHTML = C.entete('Strip poker', true) + `<div class="tapis rouge" style="text-align:center;padding:22px 14px">
      <div style="font-size:46px">🎩🕶️🧣👟🧥👕</div><h3 style="color:var(--or);font-size:24px">Le poker qui fait perdre ses accessoires</h3>
      <p class="note" style="opacity:.85">Poker fermé à 5 cartes. La main la plus faible perd un accessoire. Tout le monde garde son maillot de bain 🩳 : le premier qui doit l’enlever est éliminé !</p>
      <h4 style="margin:10px 0 0;letter-spacing:.1em;font-size:12px;opacity:.7">CONTRE</h4>
      <div class="ligne">${[1, 2, 3].map(n => `<button class="btn ${n === 2 ? '' : 'sombre'}" data-a="spPartie" data-n="${n}">${n} robot${n > 1 ? 's' : ''}</button>`).join('')}</div>
      <p class="note" style="margin-top:8px">Pas de jetons en jeu · une victoire rapporte 300 jetons de bonus.</p></div>`;
  }
  C.bruitHabit = () => { C.bip(520, .12, .08, 'sine'); C.bip(300, .25, .06, 'sine', .1); };
  JEUX.strippoker = {
    titre: 'Strip poker', ico: '🎩', sous: 'Version drôle : la plus faible main perd un accessoire', fond: 'linear-gradient(140deg,#be185d,#4a0626)',
    regles: `<p>On joue au <b>poker fermé à 5 cartes</b>. Tu reçois 5 cartes et tu peux en échanger jusqu’à 3 (ou 4 si tu gardes un As).</p>
      <p>Ensuite, chacun peut <b>doubler l’enjeu</b> : les autres acceptent, ou se couchent en perdant tout de suite un accessoire.</p>
      <p>À l’abattage, la <b>plus faible main perd un accessoire</b> (deux si l’enjeu est doublé), et la plus forte en <b>récupère un</b>. Tout le monde garde son maillot de bain : celui qui devrait l’enlever est <b>éliminé</b>. Le dernier encore habillé gagne !</p>`,
    ouvrir() { dessiner(); },
    actions: {
      spPartie: b => { E_nb = +b.dataset.n; nouvellePartie(E_nb); },
      spMenu: () => { E = null; accueil(); },
      spRejouer: () => nouvellePartie(E_nb),
      spGarder: b => {
        const moi = E.joueurs[0], k = +b.dataset.k;
        if (moi.garde[k]) {
          const echangees = moi.garde.filter(g => !g).length, as = moi.cartes.some((c, i) => moi.garde[i] && c.r === 14 && i !== k);
          if (echangees >= (as ? 4 : 3)) return C.alerte(as ? '4 cartes au plus (en gardant un As)' : '3 cartes au plus (4 si tu gardes un As)');
        }
        moi.garde[k] = !moi.garde[k]; C.son.carte(); dessiner();
      },
      spEchanger: () => apresEchange(),
      spContinuer: () => decisionEnjeu(false),
      spDoubler: () => decisionEnjeu(true),
      spAccepter: () => { E.joueurs[0].etat = 'accepte'; E.phase = 'robots'; reponsesRobots(); },
      spCoucher: async () => { const moi = E.joueurs[0]; moi.couche = true; moi.etat = 'couché'; await perdre(moi, 1); E.phase = 'robots'; dessiner(); await C.pause(500); reponsesRobots(); },
      spSuivante: () => nouvelleMain()
    }
  };
  let E_nb = 2;
})();
