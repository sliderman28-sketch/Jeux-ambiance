/* =====================================================================
   BACCARAT (Punto Banco) — Joueur ou Banquier ?
   On parie sur la main qui sera la plus proche de 9. Les figures et le 10 valent 0, l'As 1,
   et on ne garde que le chiffre des unités (7 + 8 = 15 → 5).
   Paiements : Joueur 1 contre 1, Banquier 0,95 contre 1 (5 % de commission), Égalité 8 contre 1.
   Le tirage de la 3e carte suit les règles officielles (personne ne choisit).
   ===================================================================== */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .bc-mains{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .bc-main{display:grid;justify-items:center;gap:6px;padding:8px 4px;border-radius:16px;background:rgba(0,0,0,.18)}
    .bc-main h4{margin:0;font-size:13px;letter-spacing:.14em}
    .bc-main.gagne{box-shadow:0 0 0 2px var(--or),0 0 20px rgba(233,196,106,.4)}
    .bc-score{font-family:'Playfair Display',serif;font-size:30px;color:var(--or);line-height:1}
    .bc-cases{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
    .bc-case{border-radius:16px;border:2px solid rgba(233,196,106,.55);padding:10px 4px;display:grid;justify-items:center;gap:4px;min-height:104px;background:rgba(0,0,0,.15)}
    .bc-case b{font-family:'Playfair Display',serif;font-size:17px}.bc-case small{font-size:11px;opacity:.75}
    .bc-case.gagne{background:rgba(233,196,106,.25);animation:clignoteCase .5s 4}
    .bc-route{display:flex;gap:3px;flex-wrap:wrap;justify-content:center;min-height:18px}
    .bc-route i{width:16px;height:16px;border-radius:50%;font-size:9px;font-style:normal;display:grid;place-items:center;font-weight:900}
  </style>`);
  const val = c => c.r >= 10 && c.r <= 13 ? 0 : c.r === 14 ? 1 : c.r;
  const score = m => m.reduce((s, c) => s + val(c), 0) % 10;
  let E = null;
  const total = () => E.mises.joueur + E.mises.banquier + E.mises.egalite;
  function piocher() { if (E.sabot.length < 20) E.sabot = C.paquet(8); return E.sabot.pop(); }
  function dessiner() {
    if (window.JEU_ACTIF !== 'baccarat') return; // on n'affiche rien si on a changé de jeu
    const fin = E.phase === 'fin', g = E.gagnant;
    const main = (nom, cle, cartes) => `<div class="bc-main ${fin && g === cle ? 'gagne' : ''}"><h4>${nom}</h4><div class="main" style="--lc:50px">${cartes.map((c, k) => C.carte(c, k === 2 ? '' : '', 0).replace('class="carte', k === 2 ? 'style="transform:rotate(90deg);margin-left:6px" class="carte' : 'class="carte')).join('')}</div><span class="bc-score">${cartes.length ? score(cartes) : '–'}</span></div>`;
    C.$('#app').innerHTML = C.entete('Baccarat', true) + `<div class="tapis rouge">
      <p class="inscription">Banquier paie 0,95 · Égalité paie 8 contre 1</p>
      <div class="bc-mains">${main('JOUEUR', 'joueur', E.joueur)}${main('BANQUIER', 'banquier', E.banquier)}</div>
      <div class="bc-cases">${[['joueur', 'Joueur', '1 : 1'], ['egalite', 'Égalité', '8 : 1'], ['banquier', 'Banquier', '0,95 : 1']].map(([c, n, p]) => `<button class="bc-case ${fin && g === c ? 'gagne' : ''}" data-a="bcMise" data-c="${c}" ${E.phase === 'tirage' ? 'disabled' : ''}><b>${n}</b><small>${p}</small>${C.pile(E.mises[c]) || '<span style="height:44px"></span>'}</button>`).join('')}</div>
      <div class="bc-route">${E.histo.map(h => `<i style="background:${h === 'joueur' ? '#2457c5' : h === 'banquier' ? '#c1121f' : '#1e8a4f'}">${h === 'joueur' ? 'J' : h === 'banquier' ? 'B' : 'É'}</i>`).join('')}</div></div>
      ${C.selecteur()}<div class="ligne"><button class="btn sombre petit" data-a="bcEffacer" ${total() && E.phase !== 'tirage' ? '' : 'disabled'}>Effacer</button><button class="btn sombre petit" data-a="bcRemise" ${!total() && E.dernieres && E.phase !== 'tirage' ? '' : 'disabled'}>↻ Remise</button></div>
      <button class="btn" data-a="bcJouer" ${total() && E.phase !== 'tirage' ? '' : 'disabled'}>${E.phase === 'tirage' ? 'Tirage…' : 'Distribuer'}</button>`;
  }
  async function jouer() {
    if (!total() || E.phase === 'tirage') return;
    E.phase = 'tirage'; E.joueur = []; E.banquier = []; E.gagnant = null; E.dernieres = Object.assign({}, E.mises);
    const donner = async (qui) => { E[qui].push(piocher()); C.son.carte(); dessiner(); await C.pause(600); };
    await donner('joueur'); await donner('banquier'); await donner('joueur'); await donner('banquier');
    const j = score(E.joueur), b = score(E.banquier);
    if (j < 8 && b < 8) { // pas de « naturel » (8 ou 9) : on applique les règles de la 3e carte
      let troisieme = null;
      if (j <= 5) { await donner('joueur'); troisieme = val(E.joueur[2]); }
      const bb = score(E.banquier);
      const banquierTire = troisieme === null ? bb <= 5
        : bb <= 2 || (bb === 3 && troisieme !== 8) || (bb === 4 && troisieme >= 2 && troisieme <= 7) || (bb === 5 && troisieme >= 4 && troisieme <= 7) || (bb === 6 && (troisieme === 6 || troisieme === 7));
      if (banquierTire) await donner('banquier');
    }
    const sj = score(E.joueur), sb = score(E.banquier);
    E.gagnant = sj > sb ? 'joueur' : sb > sj ? 'banquier' : 'egalite';
    let gains = 0; const mises = total();
    if (E.gagnant === 'egalite') gains = E.mises.egalite * 9 + E.mises.joueur + E.mises.banquier; // sur égalité, Joueur et Banquier sont rendus
    else if (E.gagnant === 'joueur') gains = E.mises.joueur * 2;
    else gains = E.mises.banquier * 1.95;
    gains = Math.floor(gains);
    E.histo.push(E.gagnant); E.histo = E.histo.slice(-24);
    E.mises = { joueur: 0, banquier: 0, egalite: 0 }; E.phase = 'fin';
    if (gains) C.gagner(gains, gains - mises);
    dessiner();
    const titre = E.gagnant === 'egalite' ? 'Égalité ' + sj + ' à ' + sb : (E.gagnant === 'joueur' ? 'Le Joueur' : 'Le Banquier') + ' gagne ' + Math.max(sj, sb) + ' à ' + Math.min(sj, sb);
    if (gains > mises) C.annonce(titre, '+' + C.fmt(gains - mises), gains - mises >= mises * 5 ? 'jackpot' : 'gain');
    else if (gains === mises) C.annonce(titre, 'Mise rendue');
    else C.annonce(titre, '−' + C.fmt(mises - gains), 'perte');
    setTimeout(() => window.verifierFauche(), 2000);
  }
  JEUX.baccarat = {
    titre: 'Baccarat', ico: '💎', sous: 'Le jeu des grands salons : Joueur ou Banquier ?', fond: 'linear-gradient(140deg,#8d1622,#2a050a)',
    regles: `<p>Mise sur la main qui fera le plus près de <b>9</b> : celle du Joueur, celle du Banquier, ou sur l’Égalité. Les cartes se distribuent toutes seules.</p>
      <p>Les 10 et les figures valent 0, l’As vaut 1, et on garde seulement les unités (7 + 8 = 15 → <b>5</b>). Une 3e carte est tirée selon les règles officielles.</p>
      <table class="tableau"><tr><td>Joueur</td><td>1 contre 1</td></tr><tr><td>Banquier (gagne un peu plus souvent)</td><td>0,95 contre 1</td></tr><tr><td>Égalité</td><td>8 contre 1</td></tr></table>`,
    ouvrir() { E = E || { sabot: C.paquet(8), mises: { joueur: 0, banquier: 0, egalite: 0 }, joueur: [], banquier: [], histo: [], phase: 'mise' }; dessiner(); },
    quitter() { if (E && E.phase !== 'tirage' && total()) { C.gagner(total(), 0); E.mises = { joueur: 0, banquier: 0, egalite: 0 }; } },
    actions: {
      bcMise: b => { if (E.phase === 'tirage') return; const v = C.valeur(); if (!C.payer(v)) return C.alerte('Pas assez de jetons'); if (E.phase === 'fin') { E.phase = 'mise'; E.gagnant = null; } E.mises[b.dataset.c] += v; C.son.jeton(); dessiner(); },
      bcEffacer: () => { C.gagner(total(), 0); E.mises = { joueur: 0, banquier: 0, egalite: 0 }; C.son.jeton(); dessiner(); },
      bcRemise: () => { const t = Object.values(E.dernieres).reduce((a, b) => a + b, 0); if (!C.payer(t)) return C.alerte('Pas assez de jetons'); E.mises = Object.assign({}, E.dernieres); C.son.jeton(); dessiner(); },
      bcJouer: () => jouer()
    }
  };
})();
