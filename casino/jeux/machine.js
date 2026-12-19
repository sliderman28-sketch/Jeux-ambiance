/* =====================================================================
   MACHINE À SOUS — 5 rouleaux, 3 rangées, 10 lignes de gain
   - 3, 4 ou 5 symboles identiques en partant de la gauche sur une ligne = gain.
   - 💎 le diamant remplace n'importe quel symbole (sauf l'étoile) et paie le plus.
   - ⭐ 3 étoiles ou plus n'importe où = gain bonus + tours gratuits.
   Les gains sont réglés pour rendre environ 95 % des mises sur la durée (mesuré par simulation).
   ===================================================================== */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .ms-caisse{border-radius:28px;padding:14px 10px 12px;background:linear-gradient(180deg,#5b1020,#2a0610);box-shadow:inset 0 0 0 3px #e9c46a,inset 0 0 0 7px #7a0f1d,0 18px 30px rgba(0,0,0,.6);display:grid;gap:10px}
    .ms-titre{text-align:center;font-family:'Playfair Display',serif;font-weight:900;font-size:26px;background:linear-gradient(180deg,#fff3c4,#e9c46a,#b8892e);-webkit-background-clip:text;background-clip:text;color:transparent;letter-spacing:.06em}
    .ms-lumieres{display:flex;justify-content:space-between;padding:0 6px}
    .ms-lumieres i{width:9px;height:9px;border-radius:50%;background:#ffe08a;box-shadow:0 0 8px #ffd24a;animation:clignote .8s infinite}
    .ms-lumieres i:nth-child(2n){animation-delay:.4s}
    .ms-lumieres.fete i{animation-duration:.2s}
    .ms-fenetre{position:relative;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:6px;border-radius:16px;background:#120307;box-shadow:inset 0 6px 16px rgba(0,0,0,.9)}
    .ms-rouleau{height:calc(var(--h)*3);overflow:hidden;border-radius:10px;background:linear-gradient(180deg,#d9d2c4,#fffaf0 20%,#fffaf0 80%,#d9d2c4);position:relative}
    .ms-bande{display:grid;will-change:transform}
    .ms-bande span{height:var(--h);display:grid;place-items:center;font-size:calc(var(--h)*.6);line-height:1}
    .ms-bande span.gagne{animation:msGagne .5s 4;background:rgba(233,196,106,.45);border-radius:8px}
    @keyframes msGagne{50%{transform:scale(1.2)}}
    .ms-lignes{position:absolute;inset:6px;pointer-events:none}
    .ms-ecran{display:flex;justify-content:space-between;align-items:center;background:#0b0d12;border-radius:12px;padding:8px 12px;font-variant-numeric:tabular-nums;border:1px solid rgba(233,196,106,.3)}
    .ms-ecran small{display:block;font-size:10px;opacity:.6;letter-spacing:.1em;text-transform:uppercase}
    .ms-ecran b{font-size:20px;color:#ff5a5a;font-family:'Courier New',monospace;text-shadow:0 0 8px rgba(255,90,90,.6)}
    .ms-ecran b.vert{color:#7dffb0;text-shadow:0 0 8px rgba(125,255,176,.6)}
    .ms-levier{font-size:20px;min-height:64px;border-radius:50px}
    .ms-mises{display:flex;gap:6px;justify-content:center}
    .ms-mises button{min-width:50px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);font-weight:800}
    .ms-mises button.on{background:var(--or);color:#2a1a00}
  </style>`);
  const SYM = ['🍒', '🍋', '🍊', '🍇', '🔔', '🍀', '7️⃣', '💎', '⭐'];
  const POIDS = [9, 8, 8, 7, 6, 4, 3, 2, 2];
  const GAINS = { '🍒': [5, 16, 45], '🍋': [8, 22, 60], '🍊': [8, 20, 60], '🍇': [12, 35, 90], '🔔': [18, 60, 180], '🍀': [30, 90, 300], '7️⃣': [60, 220, 750], '💎': [120, 600, 2500] };
  const LIGNES = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [0, 1, 1, 1, 0]];
  const COUL_LIGNES = ['#ff4d6d', '#ffd60a', '#4cc9f0', '#80ffdb', '#f72585', '#b8f2e6', '#ff9f1c', '#c77dff', '#90be6d', '#f15bb5'];
  const TOT = POIDS.reduce((a, b) => a + b);
  const tirage = () => { let r = Math.random() * TOT; for (let i = 0; i < SYM.length; i++) { r -= POIDS[i]; if (r < 0) return SYM[i]; } return SYM[0]; };
  /* Calculer les gains d'un tirage (R[rouleau][rangée]) pour une mise par ligne */
  function evaluer(R, mise) {
    let gain = 0; const lignes = [];
    LIGNES.forEach((L, li) => {
      const s = L.map((r, i) => R[i][r]);
      let base = s.find(x => x !== '💎'); if (base === '⭐') return; if (!base) base = '💎';
      let n = 0; while (n < 5 && (s[n] === base || s[n] === '💎')) n++;
      let g = n >= 3 && GAINS[base] ? GAINS[base][n - 3] * mise : 0, long = n;
      let d = 0; while (d < 5 && s[d] === '💎') d++;
      if (d >= 3 && GAINS['💎'][d - 3] * mise > g) { g = GAINS['💎'][d - 3] * mise; long = d; }
      if (g) { gain += g; lignes.push({ li, long, g }); }
    });
    const etoiles = R.flat().filter(x => x === '⭐').length;
    let libres = 0, bonus = 0;
    if (etoiles >= 3) { bonus = [2, 10, 50][Math.min(etoiles, 5) - 3] * mise * 10; libres = [8, 12, 20][Math.min(etoiles, 5) - 3]; gain += bonus; }
    return { gain, lignes, libres, etoiles, bonus };
  }
  let E = null, H = 66;
  function dessiner() {
    if (window.JEU_ACTIF !== 'machine') return; // on n'affiche rien si on a changé de jeu
    H = Math.min(78, Math.floor((Math.min(innerWidth, 620) - 20 - 20 - 12 - 16) / 5));
    C.$('#app').innerHTML = C.entete('Machine à sous', true) + `<div class="ms-caisse" style="--h:${H}px">
      <div class="ms-lumieres" id="msLum">${'<i></i>'.repeat(12)}</div><div class="ms-titre">★ MÉGA ÉTOILE ★</div>
      <div class="ms-fenetre" id="msFen">${E.R.map((col, i) => `<div class="ms-rouleau"><div class="ms-bande" id="msB${i}">${col.map(s => `<span>${s}</span>`).join('')}</div></div>`).join('')}<svg class="ms-lignes" id="msLignes"></svg></div>
      <div class="ms-ecran"><span><small>Mise</small><b id="msMise">${C.fmt(E.mise * 10)}</b></span><span style="text-align:center"><small>${E.libres ? 'Tours gratuits' : 'Lignes'}</small><b>${E.libres ? E.libres : 10}</b></span><span style="text-align:right"><small>Gain</small><b class="vert" id="msGain">${C.fmt(E.dernierGain)}</b></span></div>
      <div class="ms-mises">${[1, 2, 5, 10, 25].map(v => `<button class="${E.mise === v ? 'on' : ''}" data-a="msMise" data-v="${v}" ${E.tourne || E.libres ? 'disabled' : ''}>${v * 10}</button>`).join('')}</div>
      <button class="btn ms-levier" data-a="msJouer" id="msJouer" ${E.tourne ? 'disabled' : ''}>${E.libres ? '⭐ Tour gratuit' : 'Lancer'}</button>
      <div class="ligne"><button class="btn sombre petit" data-a="msAuto" ${E.tourne && !E.auto ? 'disabled' : ''}>${E.auto ? '⏹ Stop (' + E.auto + ')' : '🔁 Auto ×10'}</button><button class="btn sombre petit" data-a="msGains">💰 Les gains</button></div></div>`;
  }
  async function jouer() {
    if (E.tourne) return;
    const gratuit = E.libres > 0;
    if (!gratuit && !C.payer(E.mise * 10)) { E.auto = 0; dessiner(); C.alerte('Pas assez de jetons'); return window.verifierFauche(); }
    if (gratuit) E.libres--;
    E.tourne = true; E.dernierGain = 0; dessiner();
    const R = Array.from({ length: 5 }, () => [tirage(), tirage(), tirage()]);
    // chaque rouleau défile une longue bande, puis s'arrête sur le résultat, l'un après l'autre
    const longueurs = [18, 22, 26, 30, 34];
    R.forEach((col, i) => {
      const b = C.$('#msB' + i); if (!b) return; const bande = [...col, ...Array.from({ length: longueurs[i] }, tirage), ...E.R[i]];
      b.innerHTML = bande.map(s => `<span>${s}</span>`).join('');
      b.style.transition = 'none'; b.style.transform = `translateY(${-(bande.length - 3) * H}px)`; b.offsetHeight;
      b.style.transition = `transform ${1.1 + i * .35}s cubic-bezier(.25,.1,.2,1.04)`; b.style.transform = 'translateY(0)';
    });
    for (let t = 0; t < 2500; t += 70) setTimeout(() => C.son.tic(), t);
    for (let i = 0; i < 5; i++) setTimeout(() => C.bip(180, .08, .12, 'square'), (1.1 + i * .35) * 1000);
    await C.pause(1100 + 4 * 350 + 150);
    E.R = R;
    const r = evaluer(R, E.mise);
    // on remet des bandes courtes avec seulement les 3 symboles visibles
    R.forEach((col, i) => { const b = C.$('#msB' + i); if (!b) return; b.style.transition = 'none'; b.style.transform = 'none'; b.innerHTML = col.map(s => `<span>${s}</span>`).join(''); });
    E.tourne = false; E.dernierGain = r.gain; E.libres += r.libres;
    if (r.gain) C.gagner(r.gain, r.gain - (gratuit ? 0 : E.mise * 10));
    dessiner(); montrerLignes(r);
    const total = E.mise * 10;
    if (r.libres) C.annonce('⭐ Bonus étoiles !', `${r.libres} tours gratuits${r.bonus ? ' · +' + C.fmt(r.bonus) : ''}`, 'jackpot');
    else if (r.gain >= total * 20) C.annonce('MÉGA GAIN !', '+' + C.fmt(r.gain), 'jackpot');
    else if (r.gain >= total * 5) C.annonce('Gros gain !', '+' + C.fmt(r.gain), 'gain');
    else if (r.gain) { C.son.gain(); }
    if (r.gain >= total * 5) C.$('#msLum').classList.add('fete');
    // tours gratuits et mode auto : on enchaîne
    if (E.libres > 0 || E.auto > 0) {
      if (!E.libres && E.auto) E.auto--;
      if (E.libres || E.auto) { await C.pause(r.gain ? 1500 : 650); if (C.$('#msFen') && (E.libres || E.auto)) jouer(); }
      else dessiner();
    } else window.verifierFauche();
  }
  /* Faire briller les symboles gagnants et tracer les lignes */
  function montrerLignes(r) {
    const svg = C.$('#msLignes'); if (!svg || window.JEU_ACTIF !== 'machine' || !r.lignes.length && !r.libres) return;
    const w = svg.clientWidth, h = svg.clientHeight, cw = w / 5;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = r.lignes.map(({ li, long }) => `<polyline points="${LIGNES[li].slice(0, long).map((rg, i) => `${cw * i + cw / 2},${H * rg + H / 2}`).join(' ')}" fill="none" stroke="${COUL_LIGNES[li]}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`).join('');
    r.lignes.forEach(({ li, long }) => LIGNES[li].slice(0, long).forEach((rg, i) => { const s = C.$(`#msB${i}`).children[rg]; if (s) s.classList.add('gagne'); }));
    if (r.libres) E.R.forEach((col, i) => col.forEach((s, rg) => { if (s === '⭐') C.$(`#msB${i}`).children[rg].classList.add('gagne'); }));
  }
  JEUX.machine = {
    titre: 'Machine à sous', ico: '🎰', sous: '5 rouleaux, 10 lignes et des tours gratuits', fond: 'linear-gradient(140deg,#6d28d9,#2a0a5c)',
    regles: `<p>Choisis ta mise (elle couvre les 10 lignes), puis lance. 3, 4 ou 5 symboles pareils <b>en partant de la gauche</b> sur une ligne font gagner. Le 💎 remplace tous les symboles sauf ⭐.</p>
      <p>3 ⭐ ou plus n’importe où : bonus et <b>tours gratuits</b> (8, 12 ou 20).</p>`,
    ouvrir() { E = E || { R: Array.from({ length: 5 }, () => [tirage(), tirage(), tirage()]), mise: 1, libres: 0, auto: 0, dernierGain: 0 }; E.auto = 0; dessiner(); },
    quitter() { if (E) E.auto = 0; },
    actions: {
      msMise: b => { E.mise = +b.dataset.v; C.son.jeton(); dessiner(); },
      msJouer: () => { C.son.bouton(); jouer(); },
      msAuto: () => { if (E.auto) { E.auto = 0; return dessiner(); } E.auto = 10; jouer(); },
      msGains: () => C.fenetre(`<h3>💰 Les gains</h3><p>Pour une mise de ${C.fmt(E.mise * 10)} (soit ${E.mise} par ligne) :</p>
        <table class="tableau"><tr><td></td><td style="text-align:center;color:inherit">×3</td><td style="text-align:center;color:inherit">×4</td><td>×5</td></tr>${Object.entries(GAINS).reverse().map(([s, g]) => `<tr><td style="font-size:22px">${s}</td><td style="text-align:center">${C.fmt(g[0] * E.mise)}</td><td style="text-align:center">${C.fmt(g[1] * E.mise)}</td><td>${C.fmt(g[2] * E.mise)}</td></tr>`).join('')}
        <tr><td style="font-size:22px">⭐</td><td style="text-align:center">${C.fmt(20 * E.mise)} + 8 🎁</td><td style="text-align:center">${C.fmt(100 * E.mise)} + 12 🎁</td><td>${C.fmt(500 * E.mise)} + 20 🎁</td></tr></table>
        <p class="note">💎 remplace tout sauf ⭐. Les ⭐ comptent n’importe où sur l’écran.</p><button class="btn" data-a="fermer">OK</button>`)
    }
  };
  JEUX.machine.evaluer = evaluer; // pour les tests
})();
