/* =====================================================================
   CRAPS — le jeu de dés des casinos américains
   1er lancer (« come out ») : 7 ou 11 → la ligne de passe gagne ; 2, 3 ou 12 → elle perd.
   Sinon le nombre devient le POINT : on relance jusqu'à refaire le point (gagné) ou un 7 (perdu).
   Mises : Passe, Ne passe pas, Cote (payée au vrai prix), Champ, Place 6 et 8, Tout 7, Craps.
   ===================================================================== */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .cr-des{display:flex;justify-content:center;gap:26px;padding:8px 0 4px;perspective:600px}
    .cr-de{width:62px;height:62px;position:relative;transform-style:preserve-3d;transition:transform 1.3s cubic-bezier(.2,.8,.25,1)}
    .cr-de .f{position:absolute;inset:0;border-radius:12px;background:radial-gradient(circle at 35% 30%,#ff5a5f,#b0101c);box-shadow:inset 0 0 0 2px rgba(0,0,0,.15);display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:9px;backface-visibility:hidden}
    .cr-de .f i{width:11px;height:11px;border-radius:50%;background:#fff;align-self:center;justify-self:center;box-shadow:inset 0 2px 2px rgba(0,0,0,.25)}
    .cr-de .f1{transform:translateZ(31px)}.cr-de .f6{transform:rotateY(180deg) translateZ(31px)}.cr-de .f3{transform:rotateY(90deg) translateZ(31px)}
    .cr-de .f4{transform:rotateY(-90deg) translateZ(31px)}.cr-de .f5{transform:rotateX(90deg) translateZ(31px)}.cr-de .f2{transform:rotateX(-90deg) translateZ(31px)}
    .cr-info{display:flex;justify-content:center;align-items:center;gap:10px;min-height:34px}
    .cr-palet{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:12px;box-shadow:0 4px 8px rgba(0,0,0,.5)}
    .cr-palet.on{background:#fff;color:#111}.cr-palet.off{background:#111;color:#fff;border:2px solid #fff}
    .cr-points{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
    .cr-points span{border:2px solid rgba(255,255,255,.5);border-radius:8px;text-align:center;font-family:'Playfair Display',serif;font-size:20px;padding:4px 0;position:relative}
    .cr-points span.point{background:#fff;color:#0f5132}
    .cr-zones{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
    .cr-zone{border:2px solid rgba(255,255,255,.65);border-radius:12px;padding:8px 4px;display:grid;justify-items:center;align-content:start;gap:4px;min-height:92px;text-align:center;position:relative;background:rgba(0,0,0,.08)}
    .cr-zone b{font-family:'Playfair Display',serif;font-size:15px;line-height:1.1}.cr-zone small{font-size:10.5px;opacity:.75;line-height:1.2}
    .cr-zone.inactif{opacity:.35;pointer-events:none}
    .cr-zone.gagne{background:rgba(233,196,106,.3);animation:clignoteCase .5s 4}
    .cr-zone.perd{background:rgba(193,18,31,.35)}
    .cr-zone .pile{transform:scale(.85)}
    .cr-histo{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;min-height:22px}
    .cr-histo span{min-width:22px;height:22px;border-radius:6px;background:rgba(0,0,0,.45);font-size:12px;font-weight:900;display:grid;place-items:center;padding:0 4px}
  </style>`);
  /* Les mises possibles : nom, explication, largeur sur le tapis (sur 6 colonnes) */
  const ZONES = [
    ['passe', 'Passe', 'Gagne sur 7/11, puis si le point revient', 3], ['nepasse', 'Ne passe pas', 'L’inverse (12 au 1er lancer = rendu)', 3],
    ['cote', 'Cote', 'Derrière la Passe, payée au vrai prix', 2], ['place6', 'Place 6', 'Paie 7 pour 6', 2], ['place8', 'Place 8', 'Paie 7 pour 6', 2],
    ['champ', 'Champ', '2 → ×2, 12 → ×3, 3·4·9·10·11 → ×1 · un seul lancer', 2], ['sept', 'Tout 7', 'Paie 4 contre 1 · un seul lancer', 2], ['craps', 'Craps', '2, 3 ou 12 · 7 contre 1 · un seul lancer', 2]
  ];
  const ROT = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] };
  const face = v => { const P = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[v]; return Array.from({ length: 9 }, (_, i) => P.includes(i + 1) ? '<i></i>' : '<span></span>').join(''); };
  let E = null;
  const total = () => Object.values(E.mises).reduce((a, b) => a + b, 0);
  /* Peut-on miser ici en ce moment ? */
  function permis(cle) {
    if (cle === 'passe' || cle === 'nepasse') return !E.point; // seulement avant le 1er lancer
    if (cle === 'cote') return E.point && E.mises.passe > 0;
    return true;
  }
  function dessiner(complet) {
    if (window.JEU_ACTIF !== 'craps') return; // on n'affiche rien si on a changé de jeu
    if (complet || !C.$('#crDe0')) {
      C.$('#app').innerHTML = C.entete('Craps', true) + `<div class="tapis"><div class="cr-des">${[0, 1].map(i => `<div class="cr-de" id="crDe${i}">${[1, 2, 3, 4, 5, 6].map(v => `<div class="f f${v}">${face(v)}</div>`).join('')}</div>`).join('')}</div>
        <div class="cr-info" id="crInfo"></div><div class="cr-points" id="crPoints"></div><div class="cr-zones" id="crZones"></div><div class="cr-histo" id="crHisto"></div></div>
        <div id="crBas"></div>`;
      [0, 1].forEach(i => { C.$('#crDe' + i).style.transform = `rotateX(${E.rot[i][0]}deg) rotateY(${E.rot[i][1]}deg)`; });
    }
    C.$('#crInfo').innerHTML = `<span class="cr-palet ${E.point ? 'on' : 'off'}">${E.point ? 'ON' : 'OFF'}</span><span style="font-weight:800">${E.message}</span>`;
    C.$('#crPoints').innerHTML = [4, 5, 6, 8, 9, 10].map(n => `<span class="${E.point === n ? 'point' : ''}">${n}</span>`).join('');
    C.$('#crZones').innerHTML = ZONES.map(([cle, nom, aide, larg]) => `<button class="cr-zone ${permis(cle) || E.mises[cle] ? '' : 'inactif'} ${E.effets[cle] || ''}" style="grid-column:span ${larg}" data-a="crMise" data-c="${cle}" ${E.roule ? 'disabled' : ''}><b>${nom}</b><small>${aide}</small>${C.pile(E.mises[cle])}</button>`).join('');
    C.$('#crHisto').innerHTML = E.histo.map(n => `<span style="${n === 7 ? 'background:#c1121f' : ''}">${n}</span>`).join('');
    C.$('#crBas').innerHTML = C.selecteur([5, 10, 25, 100, 500]) + `<div class="ligne"><button class="btn sombre petit" data-a="crRetirer" ${E.roule ? 'disabled' : ''}>Retirer les mises libres</button></div>
      <button class="btn" data-a="crLancer" ${E.roule || !total() ? 'disabled' : ''}>${E.roule ? 'Les dés roulent…' : '🎲 Lancer les dés'}</button>`;
  }
  async function lancer() {
    if (E.roule || !total()) return;
    E.roule = true; E.effets = {}; dessiner();
    const d = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)], s = d[0] + d[1];
    d.forEach((v, i) => { E.tours[i]++; E.rot[i] = [ROT[v][0] + E.tours[i] * 720, ROT[v][1] + E.tours[i] * 360 + (i ? 360 : 0)]; const de = C.$('#crDe' + i); if (de) de.style.transform = `rotateX(${E.rot[i][0]}deg) rotateY(${E.rot[i][1]}deg)`; });
    C.son.de(); await C.pause(1400);
    E.histo.unshift(s); E.histo = E.histo.slice(0, 14);
    let gains = 0, perdu = 0;
    const gagne = (cle, rendu) => { gains += rendu; E.effets[cle] = 'gagne'; };
    const perd = cle => { perdu += E.mises[cle]; E.mises[cle] = 0; E.effets[cle] = 'perd'; };
    const m = E.mises;
    // les mises d'un seul lancer
    if (m.champ) { if (s === 2) gagne('champ', m.champ * 3); else if (s === 12) gagne('champ', m.champ * 4); else if ([3, 4, 9, 10, 11].includes(s)) gagne('champ', m.champ * 2); else perdu += m.champ; if (!E.effets.champ) E.effets.champ = 'perd'; m.champ = 0; }
    if (m.sept) { if (s === 7) gagne('sept', m.sept * 5); else { perdu += m.sept; E.effets.sept = 'perd'; } m.sept = 0; }
    if (m.craps) { if ([2, 3, 12].includes(s)) gagne('craps', m.craps * 8); else { perdu += m.craps; E.effets.craps = 'perd'; } m.craps = 0; }
    // les places 6 et 8 : elles « travaillent » seulement quand un point est établi
    if (E.point) {
      for (const [cle, n] of [['place6', 6], ['place8', 8]]) if (m[cle]) { if (s === n) gains += Math.floor(m[cle] * 7 / 6), E.effets[cle] = 'gagne'; else if (s === 7) perd(cle); }
    }
    let msg;
    if (!E.point) { // 1er lancer
      if (s === 7 || s === 11) { if (m.passe) gagne('passe', m.passe * 2), m.passe = 0; if (m.nepasse) perd('nepasse'); msg = s + ' ! La Passe gagne'; }
      else if (s === 2 || s === 3 || s === 12) { if (m.passe) perd('passe'); if (m.nepasse) { if (s === 12) { gains += m.nepasse; E.effets.nepasse = ''; } else gagne('nepasse', m.nepasse * 2); m.nepasse = 0; } msg = 'Craps ' + s + ' !'; }
      else { E.point = s; msg = 'Le point est ' + s; }
    } else if (s === E.point) {
      const vrai = { 4: 2, 10: 2, 5: 1.5, 9: 1.5, 6: 1.2, 8: 1.2 }[s];
      if (m.passe) gagne('passe', m.passe * 2), m.passe = 0;
      if (m.cote) gagne('cote', Math.floor(m.cote * (1 + vrai))), m.cote = 0;
      if (m.nepasse) perd('nepasse');
      msg = 'Point ' + s + ' réussi ! 🎉'; E.point = 0;
    } else if (s === 7) {
      if (m.passe) perd('passe'); if (m.cote) perd('cote');
      if (m.nepasse) gagne('nepasse', m.nepasse * 2), m.nepasse = 0;
      msg = 'Sept ! Fin de la main'; E.point = 0;
    } else msg = s + ' · on relance (point ' + E.point + ')';
    E.message = msg; E.roule = false;
    if (gains) C.gagner(gains, gains - perdu);
    dessiner();
    if (gains > 0) C.annonce(msg, '+' + C.fmt(gains), gains >= 200 && gains > perdu * 3 ? 'jackpot' : 'gain');
    else if (perdu) C.annonce(msg, '−' + C.fmt(perdu), 'perte');
    if (!total()) setTimeout(() => window.verifierFauche(), 1500);
  }
  JEUX.craps = {
    titre: 'Craps', ico: '🎲', sous: 'Lance les dés comme à Las Vegas', fond: 'linear-gradient(140deg,#b45309,#3b1a02)',
    regles: `<p><b>1er lancer</b> : avec 7 ou 11, la <b>Passe</b> gagne ; avec 2, 3 ou 12 (« craps »), elle perd. Tout autre nombre (4, 5, 6, 8, 9, 10) devient le <b>point</b>.</p>
      <p>On relance ensuite : si le point revient avant un 7, la Passe gagne ; si le 7 sort d’abord, elle perd. <b>Ne passe pas</b> fait exactement l’inverse.</p>
      <p>La <b>Cote</b> (après le point, derrière la Passe) paie au vrai prix : 2 pour 1 sur 4 et 10, 3 pour 2 sur 5 et 9, 6 pour 5 sur 6 et 8. <b>Place 6 / 8</b> paie 7 pour 6 à chaque fois que le nombre sort avant un 7. <b>Champ</b>, <b>Tout 7</b> et <b>Craps</b> se jouent sur un seul lancer.</p>`,
    ouvrir() { E = E || { mises: { passe: 0, nepasse: 0, cote: 0, place6: 0, place8: 0, champ: 0, sept: 0, craps: 0 }, point: 0, histo: [], rot: [[0, 0], [0, 0]], tours: [0, 0], effets: {}, message: 'Mise sur la Passe, puis lance !' }; E.roule = false; dessiner(true); },
    quitter() { // en quittant la table, toutes les mises encore posées sont rendues
      if (!E || E.roule) return;
      const r = total(); for (const k of Object.keys(E.mises)) E.mises[k] = 0; E.point = 0;
      if (r) C.gagner(r, 0);
    },
    actions: {
      crMise: b => {
        const c = b.dataset.c; if (E.roule || !permis(c)) return C.alerte(c === 'cote' ? 'La Cote se pose sur la Passe, une fois le point établi' : 'Cette mise se pose avant le 1er lancer');
        const v = C.valeur(); if (!C.payer(v)) return C.alerte('Pas assez de jetons');
        E.mises[c] += v; E.effets = {}; C.son.jeton(); dessiner();
      },
      crRetirer: () => { // tout sauf la Passe et Ne passe pas une fois le point établi (on ne peut plus les reprendre)
        let r = 0; for (const k of Object.keys(E.mises)) if (!(E.point && (k === 'passe' || k === 'nepasse'))) { r += E.mises[k]; E.mises[k] = 0; }
        if (r) C.gagner(r, 0); C.son.jeton(); dessiner();
      },
      crLancer: () => lancer()
    }
  };
})();
