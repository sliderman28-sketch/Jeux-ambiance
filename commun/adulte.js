/* =====================================================================
   L'ESPACE 🔞 — le mot de passe des jeux réservés aux adultes
   Ce fichier sert à deux endroits :
   - sur la page d'accueil : l'onglet 🔞 demande le mot de passe avant de montrer les jeux ;
   - au début de chaque jeu 🔞 : la page reste cachée tant qu'on ne l'a pas donné,
     même si on arrive par un lien direct ou une invitation.

   Le mot de passe n'est PAS écrit ici : il n'y a que son « empreinte », un calcul
   qui permet de vérifier un mot de passe sans le contenir.
   Une fois donné, il reste valable 30 minutes sans activité, dans cet onglet du navigateur.
   ===================================================================== */
window.ADULTE = (function () {
  const SEL = '5a371268d8a67a86659ff52007da35de';
  const EMPREINTE = 'd5f9edc53b6501732dd5e060dfa11ac054b9cfd3a61c5f541971b52a7ba9f56a';
  const DUREE = 30 * 60 * 1000, CLE = 'espace_adulte';

  /* ----- l'accès est-il ouvert ? On retient seulement l'heure de la dernière activité ----- */
  let secours = 0; // si le navigateur refuse de retenir quoi que ce soit
  function heure() { try { return +sessionStorage.getItem(CLE) || secours; } catch (e) { return secours; } }
  function ouvert() { return Date.now() - heure() < DUREE; }
  function prolonger() { secours = Date.now(); try { sessionStorage.setItem(CLE, secours); } catch (e) {} }
  function verrouiller() { secours = 0; try { sessionStorage.removeItem(CLE); } catch (e) {} }

  /* ----- vérifier le mot de passe (majuscules, accents, espaces et tirets ne comptent pas) ----- */
  async function verifier(mot) {
    const net = mot.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, ''), oct = t => new TextEncoder().encode(t);
    if (!net) return false;
    const cle = await crypto.subtle.importKey('raw', oct(net), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: oct(SEL), iterations: 600000 }, cle, 256);
    return Array.from(new Uint8Array(bits), o => o.toString(16).padStart(2, '0')).join('') === EMPREINTE;
  }

  /* ----- la fenêtre qui demande le mot de passe ----- */
  const css = `
    .ad-voile{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:18px;background:rgba(5,9,20,.86);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);visibility:visible}
    .ad-voile.plein{background:radial-gradient(circle at 50% 25%,#3a1626,#0b1426 65%)}
    .ad-fen{box-sizing:border-box;width:100%;max-width:390px;padding:26px 22px 18px;border-radius:26px;text-align:center;color:#eef2ff;background:linear-gradient(180deg,#1a2a52,#0c1630);border:1.5px solid #c9a85a;box-shadow:0 30px 80px rgba(0,0,0,.65);font:500 16px/1.45 Inter,system-ui,-apple-system,sans-serif}
    .ad-fen *{box-sizing:border-box}.ad-fen .ic{font-size:50px;line-height:1}
    .ad-fen h3{margin:10px 0 6px;font:700 24px/1.2 Cinzel,Georgia,serif;color:#f3d489}
    .ad-fen p{margin:0 0 16px;color:#c3cce0;font-size:15.5px}
    .ad-fen input{width:100%;min-height:54px;padding:12px 16px;border-radius:15px;border:1.5px solid rgba(233,207,138,.5);background:rgba(255,255,255,.07);color:#fff;font:600 18px Inter,system-ui,sans-serif;text-align:center;outline:none}
    .ad-fen input:focus{border-color:#f0d78f}
    .ad-fen button{display:block;width:100%;min-height:48px;border:0;background:none;color:#c3cce0;font:600 15.5px Inter,system-ui,sans-serif;cursor:pointer}
    .ad-fen .ad-ok{min-height:54px;margin-top:12px;border-radius:15px;background:linear-gradient(180deg,#f7dd94,#d3a03c);color:#2b1c00;font-size:17px;font-weight:800}
    .ad-fen .ad-ok:disabled{opacity:.6}.ad-fen .ad-err{min-height:22px;margin:10px 0 0;color:#ffa3a3;font-weight:600}
    .ad-non{animation:adNon .35s}@keyframes adNon{25%{transform:translateX(-9px)}75%{transform:translateX(9px)}}`;
  function demander(plein, reussi, annule) {
    if (document.querySelector('.ad-voile')) return;
    if (!document.getElementById('ad-css')) { const s = document.createElement('style'); s.id = 'ad-css'; s.textContent = css; document.head.appendChild(s); }
    const v = document.createElement('div'); v.className = 'ad-voile' + (plein ? ' plein' : '');
    v.innerHTML = `<form class="ad-fen" role="dialog" aria-modal="true" aria-label="Mot de passe"><div class="ic">🔞</div><h3>Espace adultes</h3>
      <p>Ces jeux sont réservés aux plus de 18 ans. Entre le mot de passe pour continuer.</p>
      <input type="password" autocomplete="current-password" autocapitalize="none" placeholder="Mot de passe" aria-label="Mot de passe">
      <p class="ad-err" role="alert"></p><button class="ad-ok">Entrer</button><button type="button" class="ad-voir">Afficher ce que j’écris</button><button type="button" class="ad-retour">${plein ? 'Retour aux jeux' : 'Annuler'}</button></form>`;
    const f = v.firstChild, champ = f.querySelector('input'), err = f.querySelector('.ad-err'), ok = f.querySelector('.ad-ok'), voir = f.querySelector('.ad-voir'); let essais = 0;
    f.onsubmit = async e => {
      e.preventDefault(); if (ok.disabled || !champ.value.trim()) return;
      ok.disabled = true; ok.textContent = 'Un instant…'; let bon = false, souci = false;
      try { bon = await verifier(champ.value); } catch (x) { souci = true; }
      if (bon) { prolonger(); champ.blur(); v.remove(); return reussi(); }
      err.textContent = souci ? 'Ce navigateur ne peut pas vérifier le mot de passe.' : 'Ce n’est pas le bon mot de passe.';
      f.classList.remove('ad-non'); void f.offsetWidth; f.classList.add('ad-non'); champ.select();
      // après 3 erreurs, il faut patienter un peu plus à chaque essai
      essais++; setTimeout(() => { ok.disabled = false; ok.textContent = 'Entrer'; }, essais < 3 ? 0 : Math.min(30, (essais - 2) * 4) * 1000);
      if (essais >= 3) ok.textContent = 'Patiente un peu…';
    };
    voir.onclick = () => { const c = champ.type === 'password'; champ.type = c ? 'text' : 'password'; voir.textContent = c ? 'Cacher ce que j’écris' : 'Afficher ce que j’écris'; };
    f.querySelector('.ad-retour').onclick = () => { v.remove(); annule && annule(); };
    document.body.appendChild(v); champ.focus();
  }

  /* ----- pour les pages de jeu : on cache tout tant que ce n'est pas ouvert ----- */
  function proteger() {
    const rideau = document.createElement('style'); rideau.textContent = 'html{background:#0b1426!important}body{visibility:hidden!important;overflow:hidden!important}';
    const entrer = () => { rideau.remove(); prolonger(); };
    const fermer = () => { document.head.appendChild(rideau); demander(true, entrer, () => { location.href = '../'; }); };
    if (ouvert()) prolonger(); else { document.head.appendChild(rideau); document.body ? fermer() : document.addEventListener('DOMContentLoaded', fermer); }
    // tant qu'on joue, l'accès reste ouvert ; si on revient longtemps après, il est redemandé
    setInterval(() => { if (!document.hidden && !rideau.isConnected) { ouvert() ? prolonger() : fermer(); } }, 20000);
    const retour = () => { if (!document.hidden && !rideau.isConnected && !ouvert()) fermer(); };
    document.addEventListener('visibilitychange', retour); addEventListener('pageshow', retour);
  }
  return { ouvert, demander, verrouiller, proteger };
})();
