/* =====================================================================
   CARTES DE LUXE — des cartes à jouer dessinées comme un vrai jeu haut de gamme
   Utilisé par la Belote, le Rami et le Tarot.
   - Les symboles (cœur, carreau, trèfle, pique) sont dessinés en vectoriel :
     nets à toutes les tailles, identiques sur tous les téléphones.
   - Les cartes s'adaptent à leur taille : les petites montrent un grand
     symbole, les grandes montrent la vraie disposition des points.
   - Les figures (Valet, Cavalier, Dame, Roi) ont un portrait double tête-bêche.
   ===================================================================== */
(function () {
  const ROUGE = s => s === '♥' || s === '♦';
  const NOM = { '♥': 'coeur', '♦': 'carreau', '♠': 'pique', '♣': 'trefle' };
  // le dessin des quatre symboles (dans un carré de 100 × 100)
  const SYMBOLES = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="cl-coeur" viewBox="0 0 100 100"><path d="M50 90C22 68 5 50 5 31 5 15 17 5 30 5c9 0 16 5 20 13 4-8 11-13 20-13 13 0 25 10 25 26 0 19-17 37-45 59z"/></symbol>
    <symbol id="cl-carreau" viewBox="0 0 100 100"><path d="M50 3 86 50 50 97 14 50z"/></symbol>
    <symbol id="cl-pique" viewBox="0 0 100 100"><path d="M50 3C62 21 95 39 95 61c0 14-10 22-22 22-8 0-14-4-18-10 1 10 4 18 12 24H33c8-6 11-14 12-24-4 6-10 10-18 10C15 83 5 75 5 61 5 39 38 21 50 3z"/></symbol>
    <symbol id="cl-trefle" viewBox="0 0 100 100"><circle cx="50" cy="27" r="19"/><circle cx="27" cy="57" r="19"/><circle cx="73" cy="57" r="19"/><path d="M45 50h10l6 47H39z"/><circle cx="50" cy="50" r="10"/></symbol>
  </svg>`;
  const sym = s => `<svg class="sy" viewBox="0 0 100 100"><use href="#cl-${NOM[s]}"/></svg>`;
  // la position des points pour chaque valeur (en % de la zone centrale)
  const POS = {
    2: [[50, 0], [50, 100]], 3: [[50, 0], [50, 50], [50, 100]], 4: [[0, 0], [100, 0], [0, 100], [100, 100]],
    5: [[0, 0], [100, 0], [50, 50], [0, 100], [100, 100]], 6: [[0, 0], [100, 0], [0, 50], [100, 50], [0, 100], [100, 100]],
    7: [[0, 0], [100, 0], [50, 25], [0, 50], [100, 50], [0, 100], [100, 100]],
    8: [[0, 0], [100, 0], [50, 25], [0, 50], [100, 50], [50, 75], [0, 100], [100, 100]],
    9: [[0, 0], [100, 0], [0, 33.3], [100, 33.3], [50, 50], [0, 66.6], [100, 66.6], [0, 100], [100, 100]],
    10: [[0, 0], [100, 0], [50, 16.6], [0, 33.3], [100, 33.3], [0, 66.6], [100, 66.6], [50, 83.3], [0, 100], [100, 100]]
  };
  // le portrait d'une figure : une moitié dessinée, l'autre retournée (comme sur les vraies cartes)
  function portrait(v, s) {
    const rouge = ROUGE(s), robe = rouge ? '#b3122b' : '#1f2d5c', robe2 = rouge ? '#e2384f' : '#3b5aa8', or = '#d9a520';
    const coiffe = {
      R: `<path d="M18 22l4-12 6 8 2-10 2 10 6-8 4 12z" fill="${or}" stroke="#7a5200" stroke-width=".8"/><circle cx="30" cy="9" r="1.8" fill="#e63946"/>`,
      D: `<path d="M19 21c2-8 6-11 11-11s9 3 11 11z" fill="${or}" stroke="#7a5200" stroke-width=".8"/><circle cx="30" cy="12" r="2.2" fill="#fff"/><circle cx="24" cy="15" r="1.4" fill="#e63946"/><circle cx="36" cy="15" r="1.4" fill="#e63946"/>`,
      V: `<path d="M18 21c1-7 6-10 12-10s11 3 12 10z" fill="${robe}"/><path d="M38 13c6-6 10-6 12-3-5 0-8 2-11 6z" fill="${or}"/>`,
      C: `<path d="M18 22c0-9 5-14 12-14s12 5 12 14z" fill="#9aa4b1" stroke="#4b5563" stroke-width=".8"/><path d="M30 8c3-5 8-6 11-4-4 1-7 3-9 6z" fill="${robe2}"/>`
    }[v] || '';
    const barbe = v === 'R' ? `<path d="M24 31c1 6 4 9 6 9s5-3 6-9c-2 2-4 3-6 3s-4-1-6-3z" fill="#7a4a1e"/>` : '';
    const cheveux = v === 'D' ? `<path d="M20 22c-2 8 0 14 3 17l2-12zM40 22c2 8 0 14-3 17l-2-12z" fill="#8a4b16"/>` : `<path d="M21 22c0 5 1 7 2 9V22zM39 22c0 5-1 7-2 9V22z" fill="#5a3214"/>`;
    const moitie = `<g>
      <path d="M6 50c2-12 10-17 24-17s22 5 24 17z" fill="${robe}"/>
      <path d="M12 50c2-8 8-12 18-12s16 4 18 12z" fill="${robe2}"/>
      <path d="M26 34l4 16 4-16z" fill="${or}"/><path d="M6 50c3-3 7-4 10-4M54 50c-3-3-7-4-10-4" stroke="${or}" stroke-width="1.6" fill="none"/>
      ${cheveux}<ellipse cx="30" cy="25" rx="8.5" ry="10" fill="#f6d2b3"/>
      <circle cx="27" cy="24" r="1" fill="#2b1a0e"/><circle cx="33" cy="24" r="1" fill="#2b1a0e"/><path d="M27.5 29q2.5 2 5 0" stroke="#a6463a" stroke-width="1" fill="none"/>
      ${barbe}${coiffe}
      <g transform="translate(44 38) scale(.12)" fill="${rouge ? '#c8102e' : '#141820'}"><use href="#cl-${NOM[s]}" width="100" height="100"/></g>
    </g>`;
    return `<svg class="portrait" viewBox="0 0 60 100" preserveAspectRatio="none">
      <defs><linearGradient id="pf${v}${NOM[s]}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8e6"/><stop offset="1" stop-color="#f1e2bf"/></linearGradient></defs>
      <rect x="0" y="0" width="60" height="100" fill="url(#pf${v}${NOM[s]})"/>${moitie}<g transform="rotate(180 30 50)">${moitie}</g>
      <line x1="2" y1="50" x2="58" y2="50" stroke="${or}" stroke-width="1"/></svg>`;
  }
  /* ----- une carte de luxe : valeur (A, 2…10, V, C, D, R) et symbole (♥ ♦ ♠ ♣) ----- */
  function carte(v, s, classe, attrs) {
    const rouge = ROUGE(s), fig = ['V', 'C', 'D', 'R'].includes(v), n = v === 'A' ? 1 : +v;
    let corps;
    if (fig) corps = `<span class="cadre">${portrait(v, s)}</span><span class="gros">${sym(s)}<b>${v}</b></span>`;
    else if (v === 'A') corps = `<span class="as">${sym(s)}</span><span class="gros">${sym(s)}</span>`;
    else corps = `<span class="pips">${(POS[n] || []).map(([x, y]) => `<i style="left:${x}%;top:${y}%"${y > 50 ? ' class="bas"' : ''}>${sym(s)}</i>`).join('')}</span><span class="gros">${sym(s)}</span>`;
    const ix = `<b>${v}</b>${sym(s)}`;
    return `<span class="carte lx ${rouge ? 'rouge' : 'noire'} ${fig ? 'figure' : ''} ${classe || ''}" ${attrs || ''}><span class="ix h">${ix}</span><span class="ix b">${ix}</span><span class="corps">${corps}</span></span>`;
  }
  const dos = (classe, attrs) => `<span class="carte lx dos ${classe || ''}" ${attrs || ''}><span class="corps"><span class="motif"><span class="medaillon">✦</span></span></span></span>`;
  const joker = (classe, attrs) => `<span class="carte lx joker ${classe || ''}" ${attrs || ''}><span class="ix h"><b class="jk">JOKER</b></span><span class="ix b"><b class="jk">JOKER</b></span><span class="corps"><span class="bouffon">🃏</span></span></span>`;
  // les atouts du tarot : un grand chiffre doré dans un cartouche
  const atout = (n, classe, attrs) => `<span class="carte lx atout-lx ${classe || ''}" ${attrs || ''}><span class="ix h"><b>${n}</b></span><span class="ix b"><b>${n}</b></span><span class="corps"><span class="cartouche"><span class="etoiles">✦ ✦ ✦</span><b>${n}</b><small>ATOUT</small></span></span></span>`;
  const excuse = (classe, attrs) => `<span class="carte lx excuse-lx ${classe || ''}" ${attrs || ''}><span class="ix h"><b>★</b></span><span class="ix b"><b>★</b></span><span class="corps"><span class="cartouche"><span class="masque">🎭</span><small>EXCUSE</small></span></span></span>`;

  /* ----- l'apparence des cartes ----- */
  const CSS = `
  .carte.lx{container-type:inline-size;position:relative;display:block;flex:none;aspect-ratio:.68;overflow:hidden;color:#141820;border-radius:9%/6.2%;
    background:radial-gradient(120% 90% at 30% 10%,#fffefb,#fbf6ea 55%,#efe5cf);
    box-shadow:0 1px 1px rgba(0,0,0,.25),0 4px 12px rgba(0,0,0,.32),inset 0 0 0 1px rgba(80,60,20,.18)}
  .carte.lx .corps::before{content:"";position:absolute;inset:3cqw;border-radius:6cqw;border:.7cqw solid rgba(176,138,46,.38);pointer-events:none}
  .carte.lx.dos .corps::before{display:none}
  .carte.lx.rouge{color:#c8102e}
  .carte.lx .sy{display:block;width:100%;height:100%;fill:currentColor;overflow:visible}
  .carte.lx .ix{position:absolute;display:grid;justify-items:center;width:20cqw;line-height:.9;font-family:'Playfair Display','Cinzel',Georgia,serif;font-weight:900;z-index:2}
  .carte.lx .ix b{font-size:18cqw;letter-spacing:-1.5cqw}
  .carte.lx .ix .sy{width:12cqw;height:12cqw;margin-top:1cqw}
  .carte.lx .ix.h{top:5cqw;left:3cqw}
  .carte.lx .ix.b{bottom:5cqw;right:3cqw;transform:rotate(180deg)}
  .carte.lx .corps{position:absolute;inset:0}
  .carte.lx .pips{position:absolute;left:33cqw;right:33cqw;top:25cqw;bottom:25cqw}
  .carte.lx .pips i{position:absolute;width:19cqw;height:19cqw;transform:translate(-50%,-50%);filter:drop-shadow(0 .6cqw .4cqw rgba(0,0,0,.18))}
  .carte.lx .pips i.bas{transform:translate(-50%,-50%) rotate(180deg)}
  .carte.lx .gros{display:none;position:absolute;left:50%;top:55%;width:52cqw;height:52cqw;transform:translate(-50%,-50%);filter:drop-shadow(0 1cqw 1cqw rgba(0,0,0,.2))}
  .carte.lx .as{position:absolute;left:50%;top:50%;width:60cqw;height:60cqw;transform:translate(-50%,-50%);display:grid;place-items:center}
  .carte.lx .as::before{content:"";position:absolute;inset:-14cqw;border-radius:50%;background:radial-gradient(circle,rgba(217,165,32,.22),transparent 62%);border:1cqw solid rgba(217,165,32,.45)}
  .carte.lx .as .sy{width:44cqw;height:44cqw;filter:drop-shadow(0 1.5cqw 1.5cqw rgba(0,0,0,.25))}
  .carte.lx .cadre{position:absolute;left:19cqw;right:19cqw;top:17cqw;bottom:17cqw;border-radius:3cqw;overflow:hidden;box-shadow:0 0 0 1.2cqw #d9a520,0 0 0 2cqw rgba(122,82,0,.6),inset 0 0 6cqw rgba(122,82,0,.25)}
  .carte.lx .portrait{display:block;width:100%;height:100%}
  .carte.lx .gros b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:900 30cqw 'Playfair Display',Georgia,serif;color:#fff;text-shadow:0 0 3cqw rgba(0,0,0,.6)}
  /* les petites cartes : un grand symbole au lieu des détails */
  @container (max-width:50px){
    .carte.lx .pips,.carte.lx .cadre,.carte.lx .as,.carte.lx .ix.b{display:none}
    .carte.lx .gros{display:block}
    .carte.lx.figure .gros{width:58cqw;height:58cqw}
    .carte.lx .ix b{font-size:26cqw}.carte.lx .ix .sy{width:18cqw;height:18cqw}
  }
  /* le dos : un motif guilloché doré sur fond bleu nuit */
  .carte.lx.dos{background:#fbf6ea;box-shadow:0 1px 1px rgba(0,0,0,.3),0 4px 12px rgba(0,0,0,.35)}
  .carte.lx.dos .motif{position:absolute;inset:5cqw;border-radius:4cqw;overflow:hidden;display:grid;place-items:center;
    background:repeating-conic-gradient(from 0deg,rgba(217,165,32,.0) 0 10deg,rgba(217,165,32,.28) 10deg 12deg),
      repeating-radial-gradient(circle at 50% 50%,rgba(217,165,32,.25) 0 1.2cqw,transparent 1.2cqw 5cqw),
      radial-gradient(circle at 50% 50%,#243a6b,#14213d 70%);box-shadow:inset 0 0 0 1.2cqw rgba(217,165,32,.7)}
  .carte.lx.dos .medaillon{width:34cqw;height:34cqw;border-radius:50%;display:grid;place-items:center;font-size:20cqw;color:#f4d27a;background:radial-gradient(circle at 35% 30%,#2e4a85,#14213d);box-shadow:0 0 0 1.5cqw #d9a520,0 2cqw 4cqw rgba(0,0,0,.4)}
  @container (max-width:30px){.carte.lx.dos .medaillon{display:none}}
  /* le joker, l'excuse et les atouts */
  .carte.lx.joker{background:radial-gradient(120% 90% at 30% 10%,#fff8e1,#f3e1ff 60%,#d9c2ff);color:#6a1fb0}
  .carte.lx .jk{font-size:9cqw!important;writing-mode:vertical-rl;letter-spacing:.5cqw!important}
  .carte.lx .bouffon{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:52cqw;filter:drop-shadow(0 2cqw 2cqw rgba(0,0,0,.25))}
  .carte.lx.atout-lx{background:radial-gradient(120% 90% at 30% 10%,#fffdf2,#f6ebcc 55%,#e7d29a);color:#4a2a63}
  .carte.lx.excuse-lx{background:radial-gradient(120% 90% at 30% 10%,#fff6fd,#f0dcff 60%,#d6b8ff);color:#5b2a91}
  .carte.lx .cartouche{position:absolute;left:16cqw;right:16cqw;top:20cqw;bottom:20cqw;border-radius:6cqw;display:grid;place-items:center;align-content:center;gap:2cqw;
    background:radial-gradient(circle at 50% 35%,rgba(255,255,255,.7),transparent 70%);box-shadow:0 0 0 1.2cqw #d9a520,inset 0 0 8cqw rgba(176,138,46,.35)}
  .carte.lx .cartouche b{font:900 34cqw 'Cinzel','Playfair Display',Georgia,serif;line-height:1;background:linear-gradient(180deg,#8a5a00,#d9a520 55%,#7a4a00);-webkit-background-clip:text;background-clip:text;color:transparent}
  .carte.lx .cartouche small{font:800 8cqw Inter,sans-serif;letter-spacing:1cqw;color:#8a6a1e}
  .carte.lx .cartouche .etoiles{font-size:7cqw;color:#d9a520}
  .carte.lx .cartouche .masque{font-size:40cqw}
  @container (max-width:50px){.carte.lx .cartouche small,.carte.lx .cartouche .etoiles{display:none}.carte.lx .cartouche b{font-size:44cqw}}
  `;
  function installer() {
    if (document.getElementById('cartes-luxe-css')) return;
    const st = document.createElement('style'); st.id = 'cartes-luxe-css'; st.textContent = CSS; document.head.appendChild(st);
    document.body.insertAdjacentHTML('afterbegin', SYMBOLES);
  }
  if (document.body) installer(); else document.addEventListener('DOMContentLoaded', installer);
  window.CartesLuxe = { carte, dos, joker, atout, excuse, ROUGE };
})();
