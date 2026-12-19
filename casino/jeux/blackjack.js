/* =====================================================================
   BLACKJACK — contre le croupier
   Règles : sabot de 6 jeux, le croupier reste sur 17 (même « souple »), le blackjack paie 3 contre 2,
   doubler sur les 2 premières cartes, séparer une paire (jusqu'à 4 mains, les As ne reçoivent
   qu'une carte), assurance quand le croupier montre un As (paie 2 contre 1).
   ===================================================================== */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .bj-mains{display:flex;justify-content:center;gap:14px;flex-wrap:wrap}
    .bj-main{display:grid;justify-items:center;gap:6px;padding:6px;border-radius:14px;transition:background .2s}
    .bj-main.active{background:rgba(233,196,106,.16);box-shadow:0 0 0 2px rgba(233,196,106,.6)}
    .bj-resultat{font-size:12px;font-weight:900;padding:2px 8px;border-radius:99px;background:rgba(0,0,0,.5)}
    .bj-resultat.g{background:#1e8a4f}.bj-resultat.p{background:#7a1a22}
    .bj-cercle{width:96px;height:96px;border-radius:50%;border:2px dashed rgba(233,196,106,.6);display:grid;place-items:center;margin:0 auto;position:relative}
    .bj-cercle span{font-size:12px;opacity:.7;text-align:center;line-height:1.2}
    .bj-cercle .pile{transform:scale(1.15)}
  </style>`);
  let E = null;
  const valeurCarte = c => c.r >= 11 && c.r <= 13 ? 10 : c.r === 14 ? 11 : c.r;
  /* Le total d'une main, en comptant l'As pour 1 si besoin. souple = un As compte encore pour 11 */
  function total(cartes) {
    let t = 0, as = 0;
    for (const c of cartes) { if (c.cachee) continue; t += valeurCarte(c); if (c.r === 14) as++; }
    while (t > 21 && as) { t -= 10; as--; }
    return { t, souple: as > 0 };
  }
  const estBJ = m => m.cartes.length === 2 && total(m.cartes).t === 21 && !m.separee;
  function piocher() { if (E.sabot.length < 60) { E.sabot = C.paquet(6); C.alerte('🔀 Nouveau sabot mélangé'); } return E.sabot.pop(); }
  function nouvelEtat() { return { sabot: C.paquet(6), phase: 'mise', mise: 0, derniere: 0, mains: [], croupier: [], cur: 0, message: '' }; }

  function dessiner() {
    if (window.JEU_ACTIF !== 'blackjack') return; // on n'affiche rien si on a changé de jeu
    const enJeu = E.phase !== 'mise';
    const tc = total(E.croupier), cache = E.croupier.some(c => c.cachee);
    const lc = E.mains.length > 2 ? '44px' : E.mains.length > 1 ? '52px' : '64px';
    let html = C.entete('Blackjack', true) + `<div class="tapis">
      <p class="inscription">Le blackjack paie 3 contre 2 · Le croupier reste sur 17</p>
      <div class="zone"><h4>Croupier ${E.croupier.length ? `<span class="total ${tc.t > 21 ? 'bust' : ''}">${cache ? tc.t + ' + ?' : tc.t}</span>` : ''}</h4>
        <div class="main" style="--lc:64px">${E.croupier.map((c, k) => C.carte(c, c.vientDeTourner ? 'retourne' : '', 0)).join('')}</div></div>
      <div style="height:6px"></div>`;
    if (!enJeu) {
      html += `<div class="zone"><div class="bj-cercle" data-a="miser" role="button" aria-label="Miser">${E.mise ? C.pile(E.mise) : '<span>Touche ici<br>pour miser</span>'}</div></div>`;
    } else {
      html += `<div class="bj-mains" style="--lc:${lc}">${E.mains.map((m, k) => {
        const t = total(m.cartes), cls = t.t > 21 ? 'bust' : estBJ(m) ? 'bj' : '';
        return `<div class="bj-main ${E.phase === 'jeu' && k === E.cur && E.mains.length > 1 ? 'active' : ''}"><div class="main">${m.cartes.map(c => C.carte(c)).join('')}</div>
          <span class="total ${cls}">${estBJ(m) ? 'Blackjack !' : (t.souple && t.t < 21 ? (t.t - 10) + ' / ' + t.t : t.t)}</span>
          ${C.pile(m.mise)}${m.resultat ? `<span class="bj-resultat ${m.gain > m.mise ? 'g' : m.gain < m.mise ? 'p' : ''}" style="margin-top:14px">${m.resultat}</span>` : '<span style="height:16px"></span>'}</div>`;
      }).join('')}</div>`;
    }
    html += `</div>`;
    // les boutons selon le moment
    if (E.phase === 'mise') html += C.selecteur() + `<div class="ligne"><button class="btn sombre petit" data-a="effacer" ${E.mise ? '' : 'disabled'}>Effacer</button><button class="btn sombre petit" data-a="remise" ${E.derniere && !E.mise ? '' : 'disabled'}>↻ Remise ${E.derniere ? C.fmt(E.derniere) : ''}</button></div>
      <button class="btn" data-a="distribuer" ${E.mise ? '' : 'disabled'}>Distribuer</button>`;
    else if (E.phase === 'assurance') html += `<p class="inscription" style="font-size:15px">Le croupier montre un As. Prendre l’assurance (${C.fmt(E.mains[0].mise / 2)}) ?</p><div class="ligne"><button class="btn sombre" data-a="assuranceNon">Non merci</button><button class="btn" data-a="assuranceOui">Assurance</button></div>`;
    else if (E.phase === 'jeu') {
      const m = E.mains[E.cur], t = total(m.cartes);
      const peutDoubler = m.cartes.length === 2 && C.jetons() >= m.mise && !(m.separee && m.cartes[0].r === 14);
      const peutSeparer = m.cartes.length === 2 && valeurCarte(m.cartes[0]) === valeurCarte(m.cartes[1]) && E.mains.length < 4 && C.jetons() >= m.mise;
      html += `<div class="ligne"><button class="btn vert" data-a="tirer" ${t.t >= 21 ? 'disabled' : ''}>Carte</button><button class="btn rouge" data-a="rester">Rester</button></div>
        <div class="ligne"><button class="btn sombre petit" data-a="doubler" ${peutDoubler ? '' : 'disabled'}>Doubler ×2</button><button class="btn sombre petit" data-a="separer" ${peutSeparer ? '' : 'disabled'}>Séparer</button></div>`;
    } else if (E.phase === 'fin') html += `<div class="ligne"><button class="btn sombre" data-a="nouvelleMise">Changer la mise</button><button class="btn" data-a="rejouer">Rejouer ${C.fmt(E.derniere)}</button></div>`;
    else html += `<p class="inscription" style="font-size:15px">Le croupier joue…</p>`;
    C.$('#app').innerHTML = html;
    E.croupier.forEach(c => { delete c.vientDeTourner; });
  }
  const occupe = () => E.phase === 'croupier' || E.anime;

  async function distribuer() {
    if (!E.mise || !C.payer(E.mise)) return;
    E.derniere = E.mise;
    E.mains = [{ cartes: [], mise: E.mise }]; E.croupier = []; E.cur = 0; E.mise = 0; E.phase = 'distribution'; E.anime = true;
    const m = E.mains[0];
    for (const [qui, cachee] of [['j'], ['c'], ['j'], ['c', true]]) {
      const c = piocher(); if (cachee) c.cachee = true;
      (qui === 'j' ? m.cartes : E.croupier).push(c); C.son.carte(); dessiner(); await C.pause(380);
    }
    E.anime = false;
    if (E.croupier[0].r === 14 && C.jetons() >= m.mise / 2) { E.phase = 'assurance'; return dessiner(); }
    verifierBlackjacks();
  }
  /* Le croupier regarde sa carte cachée s'il montre un As ou un 10 */
  function verifierBlackjacks() {
    const m = E.mains[0], visible = E.croupier[0], cachee = E.croupier[1];
    const bjCroupier = valeurCarte(visible) + valeurCarte(cachee) === 21;
    if (E.assurance) {
      if (bjCroupier) { C.gagner(E.assurance * 3, E.assurance * 2); C.alerte('L’assurance paie 2 contre 1 !'); }
      E.assurance = 0;
    }
    if (bjCroupier || estBJ(m)) {
      cachee.cachee = false; cachee.vientDeTourner = true;
      return terminer();
    }
    E.phase = 'jeu'; dessiner();
  }
  function passerMain() {
    if (E.cur < E.mains.length - 1) { E.cur++; const m = E.mains[E.cur]; if (m.cartes.length < 2) { m.cartes.push(piocher()); C.son.carte(); } if (m.cartes[0].r === 14 && m.separee) return passerMain(); if (total(m.cartes).t === 21) return passerMain(); dessiner(); }
    else jeuCroupier();
  }
  async function jeuCroupier() {
    E.phase = 'croupier'; E.cur = -1;
    const cachee = E.croupier[1]; cachee.cachee = false; cachee.vientDeTourner = true; C.son.carte(); dessiner(); await C.pause(700);
    const reste = E.mains.some(m => total(m.cartes).t <= 21);
    if (reste) while (total(E.croupier).t < 17) { E.croupier.push(piocher()); C.son.carte(); dessiner(); await C.pause(650); }
    terminer();
  }
  /* Comparer chaque main avec le croupier et payer */
  function terminer() {
    const tc = total(E.croupier).t, bjC = E.croupier.length === 2 && tc === 21;
    let gains = 0, mises = 0;
    for (const m of E.mains) {
      const t = total(m.cartes).t; mises += m.mise;
      if (estBJ(m) && !bjC) { m.gain = m.mise * 2.5; m.resultat = 'Blackjack ! +' + C.fmt(m.mise * 1.5); }
      else if (t > 21) { m.gain = 0; m.resultat = 'Sauté'; }
      else if (bjC && !estBJ(m)) { m.gain = 0; m.resultat = 'Blackjack du croupier'; }
      else if (tc > 21 || t > tc) { m.gain = m.mise * 2; m.resultat = 'Gagné +' + C.fmt(m.mise); }
      else if (t === tc) { m.gain = m.mise; m.resultat = 'Égalité'; }
      else { m.gain = 0; m.resultat = 'Perdu'; }
      gains += m.gain;
    }
    if (gains) C.gagner(gains, gains - mises);
    E.phase = 'fin'; dessiner();
    const bilan = gains - mises;
    if (E.mains.some(estBJ) && bilan > 0) C.annonce('Blackjack !', '+' + C.fmt(bilan), 'jackpot');
    else if (bilan > 0) C.annonce('Gagné !', '+' + C.fmt(bilan), 'gain');
    else if (bilan === 0) C.annonce('Égalité', 'Mise rendue');
    else C.annonce(tc > 21 ? 'Perdu…' : 'Le croupier gagne', '−' + C.fmt(-bilan), 'perte');
    setTimeout(() => window.verifierFauche(), 2000);
  }

  JEUX.blackjack = {
    titre: 'Blackjack', ico: '🂡', sous: 'Approche-toi de 21 sans dépasser, et bats le croupier !', fond: 'linear-gradient(140deg,#0f5132,#062818)',
    regles: `<p>Le but : faire un total plus proche de 21 que le croupier, sans dépasser. Les figures valent 10, l’As 1 ou 11.</p>
      <p><b>Carte</b> : recevoir une carte de plus. <b>Rester</b> : garder sa main. <b>Doubler</b> : doubler la mise et recevoir une seule carte. <b>Séparer</b> : faire deux mains avec une paire.</p>
      <p>Le croupier tire jusqu’à 17 puis s’arrête. Un <b>blackjack</b> (As + 10, V, D ou R) paie 3 contre 2. Quand le croupier montre un As, l’<b>assurance</b> (moitié de la mise) paie 2 contre 1 s’il a blackjack.</p>`,
    ouvrir() { E = E || nouvelEtat(); dessiner(); }, // une main en cours reprend là où elle en était
    quitter() { if (E && E.phase === 'mise' && E.mise) { C.gagner(E.mise, 0); E.mise = 0; } },
    actions: {
      miser: () => { if (E.phase !== 'mise') return; const v = C.valeur(); if (E.mise + v > C.jetons()) return C.alerte('Pas assez de jetons'); E.mise += v; C.son.jeton(); dessiner(); },
      effacer: () => { E.mise = 0; C.son.jeton(); dessiner(); },
      remise: () => { if (E.derniere <= C.jetons()) { E.mise = E.derniere; C.son.jeton(); dessiner(); } else C.alerte('Pas assez de jetons'); },
      distribuer: () => { if (!occupe()) distribuer(); },
      rejouer: () => { if (E.derniere > C.jetons()) { E.phase = 'mise'; E.mise = 0; dessiner(); return C.alerte('Pas assez de jetons pour cette mise'); } E.mise = E.derniere; distribuer(); },
      nouvelleMise: () => { E.phase = 'mise'; E.mise = 0; E.mains = []; E.croupier = []; dessiner(); },
      assuranceOui: () => { const m = E.mains[0]; if (C.payer(m.mise / 2)) E.assurance = m.mise / 2; verifierBlackjacks(); },
      assuranceNon: () => verifierBlackjacks(),
      tirer: () => {
        if (E.phase !== 'jeu') return; const m = E.mains[E.cur];
        m.cartes.push(piocher()); C.son.carte();
        const t = total(m.cartes).t;
        if (t > 21) { C.vibrer(60); dessiner(); setTimeout(passerMain, 650); }
        else if (t === 21) { dessiner(); setTimeout(passerMain, 500); }
        else dessiner();
      },
      rester: () => { if (E.phase === 'jeu') passerMain(); },
      doubler: () => {
        if (E.phase !== 'jeu') return; const m = E.mains[E.cur];
        if (m.cartes.length !== 2 || !C.payer(m.mise)) return;
        m.mise *= 2; m.cartes.push(piocher()); C.son.jeton(); C.son.carte(); dessiner(); setTimeout(passerMain, 700);
      },
      separer: () => {
        if (E.phase !== 'jeu') return; const m = E.mains[E.cur];
        if (!C.payer(m.mise)) return;
        const deux = { cartes: [m.cartes.pop()], mise: m.mise, separee: true }; m.separee = true;
        E.mains.splice(E.cur + 1, 0, deux);
        m.cartes.push(piocher()); C.son.carte();
        if (m.cartes[0].r === 14 || total(m.cartes).t === 21) { dessiner(); return setTimeout(passerMain, 500); } // les As séparés : une seule carte
        dessiner();
      }
    }
  };
})();
