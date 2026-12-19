/* =====================================================================
   CASINO — la base commune à tous les jeux
   - la banque de jetons (VIRTUELS : aucun argent réel), gardée dans le téléphone,
   - les cartes à jouer dessinées en SVG, les jetons, les sons, les annonces.
   Chaque jeu s'enregistre dans window.JEUX avec : titre, ico, ouvrir(), et ses actions.
   ===================================================================== */
window.JEUX = {};
window.C = (() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function charger(cle, d) { try { const v = JSON.parse(localStorage.getItem(cle)); return v ?? d; } catch (e) { return d; } }
  function sauver(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) {} }
  const fmt = n => Math.round(n).toLocaleString('fr-FR');

  /* ===== La banque ===== */
  let banque = charger('casino_banque', null);
  if (!banque) banque = { jetons: 1000, record: 1000, plusGrosGain: 0, bonusJour: 0 };
  const garder = () => { banque.record = Math.max(banque.record, banque.jetons); sauver('casino_banque', banque); majSolde(); };
  const jetons = () => banque.jetons;
  /* Retirer une mise (refusé s'il n'y a pas assez) */
  function payer(n) { n = Math.round(n); if (n <= 0 || n > banque.jetons) return false; banque.jetons -= n; garder(); return true; }
  /* Ajouter des gains (la mise rendue compte dedans) */
  function gagner(n, benefice) { n = Math.round(n); if (n <= 0) return; banque.jetons += n; if (benefice > banque.plusGrosGain) banque.plusGrosGain = Math.round(benefice); garder(); }
  /* Le solde affiché en haut, qui défile jusqu'à la nouvelle valeur */
  let affiche = banque.jetons;
  function majSolde() {
    const el = $('#solde'); if (!el) return;
    const cible = banque.jetons, depart = affiche, t0 = performance.now();
    el.classList.toggle('monte', cible > depart); el.classList.toggle('baisse', cible < depart);
    const pas = t => { const k = Math.min(1, (t - t0) / 500); affiche = depart + (cible - depart) * (1 - Math.pow(1 - k, 3)); el.textContent = fmt(affiche); if (k < 1) requestAnimationFrame(pas); else { affiche = cible; setTimeout(() => el.classList.remove('monte', 'baisse'), 300); } };
    requestAnimationFrame(pas);
  }
  const aujourdhui = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const bonusDispo = () => banque.bonusJour !== aujourdhui();
  function prendreBonus() { if (!bonusDispo()) return 0; banque.bonusJour = aujourdhui(); banque.jetons += 500; garder(); return 500; }
  /* Plus de jetons ? On recharge gratuitement (ce sont des jetons pour jouer, rien de plus) */
  function recharger() { if (banque.jetons >= 50) return false; banque.jetons += 1000 - banque.jetons; garder(); return true; }

  /* ===== Les cartes (rangs 2 à 14 : 11 Valet, 12 Dame, 13 Roi, 14 As) ===== */
  const COULEURS = ['p', 'c', 'k', 't'], ROUGE = { c: true, k: true };
  function paquet(nbJeux = 1) {
    const p = [];
    for (let j = 0; j < nbJeux; j++) for (let r = 2; r <= 14; r++) for (const s of COULEURS) p.push({ r, s, id: r + s + j });
    for (let i = p.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [p[i], p[k]] = [p[k], p[i]]; }
    return p;
  }
  const NOM_RANG = { 11: 'V', 12: 'D', 13: 'R', 14: 'A' };
  const texteRang = r => NOM_RANG[r] || String(r);
  const SYMBOLES = {
    c: '<path d="M50 90C22 68 5 52 5 31 5 16 17 5 31 5c9 0 16 5 19 13 3-8 10-13 19-13 14 0 26 11 26 26 0 21-17 37-45 59z"/>',
    k: '<path d="M50 3 88 50 50 97 12 50z"/>',
    p: '<path d="M50 4C50 4 91 34 91 58c0 14-10 22-22 22-8 0-14-4-16-9 1 11 5 19 12 24H35c7-5 11-13 12-24-2 5-8 9-16 9C19 80 9 72 9 58 9 34 50 4 50 4z"/>',
    t: '<circle cx="50" cy="27" r="19"/><circle cx="27" cy="58" r="19"/><circle cx="73" cy="58" r="19"/><circle cx="50" cy="50" r="10"/><path d="M46 52h8c1 20 6 33 14 42H32c8-9 13-22 14-42z"/>'
  };
  const symbole = (s, x, y, t, envers) => `<g transform="translate(${x - t / 2} ${y - t / 2}) ${envers ? `rotate(180 ${t / 2} ${t / 2})` : ''} scale(${t / 100})">${SYMBOLES[s]}</g>`;
  const PIPS = {
    2: [[50, 30], [50, 110]], 3: [[50, 30], [50, 70], [50, 110]], 4: [[32, 30], [68, 30], [32, 110], [68, 110]],
    5: [[32, 30], [68, 30], [50, 70], [32, 110], [68, 110]], 6: [[32, 30], [68, 30], [32, 70], [68, 70], [32, 110], [68, 110]],
    7: [[32, 30], [68, 30], [50, 50], [32, 70], [68, 70], [32, 110], [68, 110]], 8: [[32, 30], [68, 30], [50, 50], [32, 70], [68, 70], [50, 90], [32, 110], [68, 110]],
    9: [[32, 28], [68, 28], [32, 56], [68, 56], [50, 70], [32, 84], [68, 84], [32, 112], [68, 112]],
    10: [[32, 28], [68, 28], [50, 43], [32, 56], [68, 56], [32, 84], [68, 84], [50, 97], [32, 112], [68, 112]]
  };
  const POLICE = `font-family="'Playfair Display',Georgia,serif" font-weight="900"`;
  const COIFFES = {
    13: '<path d="M30 46l6-18 9 12 5-16 5 16 9-12 6 18z" fill="#E9C46A" stroke="#8a5a00" stroke-width="1.5"/>',
    12: '<path d="M33 46q17-22 34 0z" fill="#E9C46A" stroke="#8a5a00" stroke-width="1.5"/><circle cx="50" cy="33" r="4" fill="#c1121f"/>',
    11: '<path d="M32 46q2-14 18-16 16 2 18 16z" fill="#1d3557" stroke="#0b1b33" stroke-width="1.5"/><path d="M60 32q12-10 16-2-8-1-14 6z" fill="#c1121f"/>'
  };
  function carteSVG(c) {
    const coul = ROUGE[c.s] ? '#c1121f' : '#111318', txt = texteRang(c.r);
    let s = `<svg viewBox="0 0 100 140" aria-hidden="true"><g fill="${coul}">`;
    const coin = `<text x="11" y="22" text-anchor="middle" ${POLICE} font-size="${txt === '10' ? 15 : 19}">${txt}</text>${symbole(c.s, 11, 33, 13)}`;
    s += coin + `<g transform="rotate(180 50 70)">${coin}</g>`;
    if (c.r <= 10) s += PIPS[c.r].map(([x, y]) => symbole(c.s, x, y, c.r >= 9 ? 17 : 19, y > 75)).join('');
    else if (c.r === 14) s += symbole(c.s, 50, 70, 46) + `<circle cx="50" cy="70" r="34" fill="none" stroke="${coul}" stroke-width="1.2" opacity=".35"/>`;
    else {
      s += `</g><rect x="21" y="17" width="58" height="106" rx="7" fill="${ROUGE[c.s] ? '#fdeef0' : '#eef1fb'}" stroke="#c9a227" stroke-width="2"/>`;
      s += `<g transform="translate(0 4)">${COIFFES[c.r]}</g><g fill="${coul}"><text x="50" y="88" text-anchor="middle" ${POLICE} font-size="40">${txt}</text>${symbole(c.s, 50, 106, 18)}`;
    }
    return s + '</g></svg>';
  }
  const DOS = `<svg viewBox="0 0 100 140" aria-hidden="true"><defs><pattern id="losange" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#7a0f1d"/><rect width="5" height="5" fill="#9b1b2c"/></pattern></defs><rect x="5" y="5" width="90" height="130" rx="8" fill="url(#losange)" stroke="#e9c46a" stroke-width="2.5"/><circle cx="50" cy="70" r="17" fill="#111" stroke="#e9c46a" stroke-width="2"/><text x="50" y="77" text-anchor="middle" font-size="18" fill="#e9c46a" ${POLICE}>♠</text></svg>`;
  /* Une carte à afficher ; sans carte (ou face cachée) = le dos */
  function carte(c, cls = '', retard = 0) {
    const style = retard ? ` style="animation-delay:${retard}s"` : '';
    if (!c || c.cachee) return `<div class="carte dos ${cls}"${style}>${DOS}</div>`;
    return `<div class="carte ${cls}"${style}>${carteSVG(c)}</div>`;
  }

  /* ===== Les jetons ===== */
  const COULEURS_JETONS = { 1: ['#f1f1f1', '#3a6ea5'], 5: ['#c1121f', '#fff'], 10: ['#1d4ed8', '#fff'], 25: ['#15803d', '#fff'], 100: ['#111318', '#e9c46a'], 500: ['#6d28d9', '#fff'], 1000: ['#e9a23b', '#4a2b00'], 5000: ['#be185d', '#fff'] };
  const valeurJeton = n => [5000, 1000, 500, 100, 25, 10, 5, 1].find(v => v <= n) || 1;
  function jeton(v, cls = '', attrs = '', style = '') {
    const [fond, bord] = COULEURS_JETONS[valeurJeton(v)];
    const texte = v >= 1000 ? (v / 1000) + 'k' : v;
    return `<span class="jeton ${cls}" style="--fond:${fond};--bord:${bord};${style}" ${attrs}><b>${texte}</b></span>`;
  }
  /* Une pile de jetons pour représenter une mise */
  function pile(montant, cls = '') {
    if (!montant) return '';
    const vals = []; let reste = montant;
    for (const v of [5000, 1000, 500, 100, 25, 10, 5, 1]) while (reste >= v && vals.length < 6) { vals.push(v); reste -= v; }
    return `<span class="pile ${cls}">${vals.reverse().map((v, k) => jeton(v, '', '', `--k:${k}`)).join('')}<em>${fmt(montant)}</em></span>`;
  }
  /* La rangée de jetons pour choisir la valeur à miser */
  let valeurChoisie = charger('casino_jeton', 25);
  function selecteur(valeurs = [5, 25, 100, 500, 1000]) {
    if (!valeurs.includes(valeurChoisie)) valeurChoisie = valeurs[1] || valeurs[0];
    return `<div class="selecteur">${valeurs.map(v => jeton(v, v === valeurChoisie ? 'choisi' : '', `data-a="choixJeton" data-v="${v}" role="button" aria-label="Jeton de ${v}"`)).join('')}</div>`;
  }
  const choisirJeton = v => { valeurChoisie = v; sauver('casino_jeton', v); document.querySelectorAll('.selecteur .jeton').forEach(j => j.classList.toggle('choisi', +j.dataset.v === v)); son.jeton(); };

  /* ===== Les sons (fabriqués sur place, pas de fichiers) ===== */
  let AC = null;
  function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume().catch(() => {}); return AC; }
  function bip(f, d = .12, vol = .1, type = 'triangle', depart = 0) { const a = audio(); if (!a) return; const t = a.currentTime + depart, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); }
  function bruit(d, freq, q, vol, depart = 0) {
    const a = audio(); if (!a) return;
    const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + depart);
  }
  const son = {
    jeton: () => { bruit(.05, 3200, 3, .5); bruit(.04, 4200, 4, .3, .03); },
    carte: () => bruit(.07, 1800, .8, .45),
    gain: () => [523, 659, 784, 1047].forEach((f, k) => bip(f, .2, .09, 'triangle', k * .09)),
    jackpot: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, k) => bip(f, .22, .1, 'square', k * .1)),
    perte: () => { bip(330, .18, .08, 'sine'); bip(247, .3, .08, 'sine', .15); },
    tic: () => bruit(.02, 2600, 5, .35),
    de: () => { for (let k = 0; k < 6; k++) bruit(.04, 900 + Math.random() * 900, 2, .5, k * .07); },
    bouton: () => bip(880, .05, .05)
  };
  const vibrer = m => { try { navigator.vibrate && navigator.vibrate(m); } catch (e) {} };

  /* ===== Annonces, fenêtres, confettis ===== */
  function alerte(t) { const a = $('#alerte'); a.textContent = t; a.style.display = 'block'; clearTimeout(alerte.m); alerte.m = setTimeout(() => a.style.display = 'none', 2200); }
  /* Une grande annonce au milieu de la table (gagné, perdu…) */
  function annonce(titre, sous = '', type = '') {
    const a = $('#annonce'); a.className = 'annonce on ' + type; a.innerHTML = `<b>${esc(titre)}</b>${sous ? `<span>${esc(sous)}</span>` : ''}`;
    clearTimeout(annonce.m); annonce.m = setTimeout(() => a.classList.remove('on'), 1900);
    if (type === 'gain') { son.gain(); vibrer(40); } else if (type === 'jackpot') { son.jackpot(); confettis(220); vibrer([80, 40, 80]); } else if (type === 'perte') son.perte();
  }
  function fenetre(html) { $('#fen').innerHTML = html; $('#voile').classList.add('on'); }
  function fermer() { $('#voile').classList.remove('on'); }
  const toile = () => $('#confettis');
  let morceaux = [], anim = false;
  function confettis(n = 160) {
    const t = toile(), ctx = t.getContext('2d');
    t.width = innerWidth * devicePixelRatio; t.height = innerHeight * devicePixelRatio;
    const c = ['#e9c46a', '#f4d58d', '#c1121f', '#ffffff', '#2a9d8f'];
    for (let i = 0; i < n; i++) morceaux.push({ x: Math.random() * t.width, y: -Math.random() * t.height * .5, vx: (Math.random() - .5) * 6, vy: 3 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .3, s: (7 + Math.random() * 8) * devicePixelRatio, c: c[i % 5] });
    if (!anim) { anim = true; const boucle = () => { ctx.clearRect(0, 0, t.width, t.height); morceaux.forEach(m => { m.x += m.vx; m.y += m.vy; m.vy += .08; m.r += m.vr; ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.r); ctx.fillStyle = m.c; ctx.fillRect(-m.s / 2, -m.s / 4, m.s, m.s / 2); ctx.restore(); }); morceaux = morceaux.filter(m => m.y < t.height + 40); if (morceaux.length) requestAnimationFrame(boucle); else { anim = false; ctx.clearRect(0, 0, t.width, t.height); } }; requestAnimationFrame(boucle); }
  }
  const pause = ms => new Promise(r => setTimeout(r, ms));
  /* L'en-tête d'un jeu : retour, titre, solde */
  const entete = (titre, aide) => `<div class="entete"><button class="rond" data-a="lobby" aria-label="Retour au casino">←</button><h2>${titre}</h2><span class="solde-pill">🪙 <span id="solde">${fmt(banque.jetons)}</span></span>${aide ? '<button class="rond" data-a="regles" aria-label="Règles">?</button>' : ''}</div>`;

  return { $, esc, fmt, charger, sauver, jetons, payer, gagner, majSolde, bonusDispo, prendreBonus, recharger, banque: () => banque,
    paquet, carte, carteSVG, texteRang, ROUGE, jeton, pile, selecteur, choisirJeton, valeur: () => valeurChoisie, son, bip, vibrer,
    alerte, annonce, fenetre, fermer, confettis, pause, entete, audio };
})();
