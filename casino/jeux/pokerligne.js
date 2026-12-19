/* =====================================================================
   POKER ENTRE AMIS — Texas Hold'em en ligne, de 2 à 6 joueurs (chacun sur son téléphone)
   - Le créateur de la partie (l'« hôte ») garde la table : le paquet, les mises, les pots.
   - Chacun s'assoit avec une « cave » prise dans SES jetons du casino (jetons virtuels),
     et récupère ce qu'il lui reste en quittant la table.
   - Des robots peuvent compléter la table ; un joueur absent est remplacé par un robot.
   Connexion : la même que les autres jeux en ligne (Supabase Realtime, canal « pokerligne-CODE »).
   On réutilise le calcul des mains et des chances du Texas Hold'em solo.
   ===================================================================== */
(() => {
  const VERSION_JEU = 1;
  const { meilleure, nomMain, chances } = JEUX.holdem.test;
  const $ = C.$, esc = C.esc, fmt = C.fmt;
  const idAuHasard = () => Math.random().toString(36).slice(2, 10);
  const ici = () => window.JEU_ACTIF === 'pokerligne';
  document.head.insertAdjacentHTML('beforeend', `<style>
    .pl-bandeau{position:fixed;top:0;left:0;right:0;z-index:50;text-align:center;font-size:13px;padding:calc(env(safe-area-inset-top) + 2px) 8px 3px;background:#c1121f;display:none}
    .pl-bandeau.on{display:block}.pl-bandeau.test{background:#6b5bd6}
    .pl-code{display:grid;justify-items:center;gap:8px;text-align:center}
    .pl-code b{font-family:'Playfair Display',serif;font-size:50px;letter-spacing:.16em;color:var(--or);line-height:1}
    .pl-qr{background:#fff;border-radius:14px;padding:8px;width:150px;height:150px;display:grid;place-items:center}.pl-qr svg{width:100%;height:100%}
    .pl-invites{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:100%}
    .pl-invites .btn{display:grid;place-items:center;font-size:14px;padding:8px 4px;color:#fff;text-decoration:none}
    .pl-liste{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
    .pl-liste span{background:rgba(255,255,255,.08);border-radius:99px;padding:5px 12px;font-size:14px;display:inline-flex;align-items:center;gap:6px}
    .pl-liste button{width:22px;height:22px;border-radius:50%;background:#c1121f;font-size:13px;line-height:1}
    .pl-liste .hors{opacity:.45}
    .pl-champ{font:inherit;font-size:16px;padding:13px 14px;border:1px solid rgba(255,255,255,.15);border-radius:12px;background:#fff;color:#111;width:100%;-webkit-user-select:text;user-select:text}
    .pl-choix{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center}
    .pl-choix span{width:100%;font-size:12px;letter-spacing:.1em;opacity:.7;text-align:center}
    .pl-choix button{min-height:40px;padding:0 14px;border-radius:99px;border:1px solid rgba(255,255,255,.15);font-size:14px;font-weight:800}
    .pl-choix button.on{background:var(--or);color:#2a1a00;border-color:var(--or)}
    .pl-chrono{height:4px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden}
    .pl-chrono i{display:block;height:100%;background:var(--or);transition:width 1s linear}
  </style>`);

  /* ===== 1. Connexion entre téléphones ===== */
  const CF = window.CONFIG || {};
  const MODE_TEST = !CF.SUPABASE_URL || !CF.SUPABASE_KEY;
  let client = null, canal = null;
  function bandeau(texte, test) { let b = $('#plBandeau'); if (!b) { document.body.insertAdjacentHTML('afterbegin', '<div class="pl-bandeau" id="plBandeau"></div>'); b = $('#plBandeau'); } b.textContent = texte || ''; b.classList.toggle('on', !!texte); b.classList.toggle('test', !!test); }
  function ouvrirCanal(code, recevoir) {
    fermerCanal();
    const nom = 'pokerligne-' + code, filtre = m => { if (m && m.id === 'hote') return; recevoir(m); };
    if (MODE_TEST) {
      bandeau('Mode test : ça ne marche qu’entre onglets du même navigateur', true);
      const bc = new BroadcastChannel(nom); bc.onmessage = e => filtre(e.data);
      canal = { envoyer: m => bc.postMessage(m), fermer: () => bc.close() }; return;
    }
    client = client || window.supabase.createClient(CF.SUPABASE_URL, CF.SUPABASE_KEY);
    const ch = client.channel(nom, { config: { broadcast: { self: false } } });
    ch.on('broadcast', { event: 'm' }, ({ payload }) => filtre(payload));
    ch.subscribe(statut => {
      if (statut === 'SUBSCRIBED') { bandeau(''); if (canal && canal.surConnexion) canal.surConnexion(); }
      else if (statut === 'CHANNEL_ERROR' || statut === 'TIMED_OUT' || statut === 'CLOSED') bandeau('Connexion perdue… on réessaie');
    });
    canal = { envoyer: m => ch.send({ type: 'broadcast', event: 'm', payload: m }).catch(() => {}), fermer: () => client.removeChannel(ch) };
  }
  function fermerCanal() { if (canal) { try { canal.fermer(); } catch (e) {} canal = null; } bandeau(''); }
  const envoyer = m => { if (canal) canal.envoyer(Object.assign({ v: VERSION_JEU }, m)); };
  let verrou = null;
  async function garderEcranAllume() { try { if ('wakeLock' in navigator && !verrou) { verrou = await navigator.wakeLock.request('screen'); verrou.addEventListener('release', () => { verrou = null; }); } } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (H || J)) garderEcranAllume(); });

  /* =====================================================================
     2. L'HÔTE : il garde la table
     ===================================================================== */
  let H = null, J = null;
  const ROBOTS = [['Lucky Luc', '🤠', { agr: .55, bluff: .08, prud: .5 }], ['Madame Rose', '👵', { agr: .25, bluff: .02, prud: .75 }], ['Big Tony', '🕶️', { agr: .8, bluff: .14, prud: .3 }],
    ['Zoé la Pro', '🦊', { agr: .6, bluff: .07, prud: .55 }], ['Professeur', '🧐', { agr: .4, bluff: .04, prud: .65 }], ['Kiki', '🐙', { agr: .7, bluff: .12, prud: .35 }], ['Le Baron', '🎩', { agr: .5, bluff: .06, prud: .6 }]];
  const AVATARS = ['😎', '🦁', '🐼', '🦄', '🐯', '🐸', '🐨', '🐧', '🦉', '🐻'];
  const PERSO_REMPLACANT = { agr: .45, bluff: .05, prud: .6 };
  function nouveauCode() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; return Array.from({ length: 4 }, () => a[Math.floor(Math.random() * a.length)]).join(''); }
  const enLigne = p => p.bot || p.id === 'hote' || Date.now() - p.vu < 12000;
  function creer() {
    const r = C.charger('pl_reglages', {});
    H = { code: nouveauCode(), phase: 'salon', opt: Object.assign({ cave: 1000, temps: 30 }, r.opt || {}), joueurs: [{ id: 'hote', nom: r.nom || C.charger('pl_prenom', '') || 'Hôte', ico: AVATARS[0], vu: Date.now() }], T: null, nMain: 0 };
    demarrerHote();
  }
  let H_battement = null, H_robot = null;
  function demarrerHote() {
    J = null; C.sauver('pl_joueur', null);
    ouvrirCanal(H.code, recevoirHote); canal.surConnexion = diffuser;
    garderEcranAllume(); rendre(true);
    clearInterval(H_battement); let n = 0;
    H_battement = setInterval(() => {
      if (!H) return;
      n++;
      if (H.phase === 'jeu') verifierTemps();
      if (n % 2 === 0) { diffuser(); rendre(); }
      else if (H.phase === 'jeu') majChrono();
    }, 1000);
  }
  function etatPublic() {
    const T = H.T;
    return { code: H.code, phase: H.phase, opt: H.opt, nomHote: (H.joueurs.find(p => p.id === 'hote') || {}).nom,
      joueurs: H.joueurs.map(p => ({ id: p.id, nom: p.nom, ico: p.ico, bot: !!p.bot, en_ligne: enLigne(p) })),
      T: T && { bouton: T.bouton, board: T.board, courant: T.courant, phase: T.phase, miseMax: T.miseMax, relanceMin: T.relanceMin, petite: T.petite, grosse: T.grosse, journal: T.journal, nMain: T.nMain,
        restant: T.limiteA ? Math.max(0, T.limiteA - Date.now()) : 0, gagnants: T.gagnants || [],
        sieges: T.sieges.map(s => ({ id: s.id, nom: s.nom, ico: s.ico, bot: !!s.bot, jetons: s.jetons, mise: s.mise, engage: s.engage, couche: !!s.couche, tapis: !!s.tapis, action: s.action || '', montre: !!s.montre, gagne: s.gagne || 0, nomMain: s.nomMain || '', caves: s.caves || 0, assis: !!s.assis, cartes: s.montre ? s.cartes : null, nc: s.cartes.length, remplace: !!s.remplace })) },
      // les cartes cachées de chacun (seul le téléphone concerné les affiche)
      prive: T ? Object.fromEntries(T.sieges.filter(s => !s.bot).map(s => [s.id, s.cartes])) : {} };
  }
  function diffuser() { if (H) { envoyer({ type: 'etat', etat: etatPublic() }); C.sauver('pl_hote', Object.assign({}, H, { maj: Date.now() })); } }
  function changement() { diffuser(); rendre(); }
  function recevoirHote(m) {
    if (!H || !m || typeof m !== 'object') return false;
    const id = typeof m.id === 'string' ? m.id.slice(0, 20) : null; if (!id) return false;
    const p = H.joueurs.find(x => x.id === id);
    if (p && !p.bot) p.vu = Date.now();
    if (m.type === 'rejoindre') {
      const nom = String(m.nom || '').trim().slice(0, 14) || 'Joueur';
      if (p) p.nom = nom;
      else {
        if (H.joueurs.length >= 6) { envoyer({ type: 'refus', id }); return false; }
        const pris = H.joueurs.map(x => x.ico);
        H.joueurs.push({ id, nom, ico: AVATARS.find(a => !pris.includes(a)) || '🙂', vu: Date.now() }); C.bip(660, .15);
        if (H.T) H.T.journal = nom + ' arrive à la table (il jouera dès la prochaine main).';
      }
      changement(); return true;
    }
    if (m.type === 'quitter') {
      if (!p || p.id === 'hote') return true;
      if (H.phase === 'salon') H.joueurs = H.joueurs.filter(x => x.id !== id);
      else partir(id);
      changement(); return true;
    }
    if (m.type !== 'act' || !p) return false;
    const d = m.d && typeof m.d === 'object' ? m.d : {}, T = H.T;
    if (m.a === 'recave' && T) { const s = T.sieges.find(x => x.id === id); if (s && s.jetons < T.grosse) { s.jetons += H.opt.cave; s.caves = (s.caves || 1) + 1; s.attente = false; T.journal = s.nom + ' se recave.'; changement(); } return true; }
    if (m.a === 'suivante' && id === 'hote' && T && T.phase === 'fin') { nouvelleMain(); return true; }
    if (!T || T.phase === 'fin' || T.phase === 'attente') return false;
    const i = T.sieges.findIndex(s => s.id === id);
    if (i < 0 || i !== T.courant) return false;
    if (!m.robot && T.sieges[i].remplace) T.sieges[i].remplace = false; // il est revenu
    if (m.a === 'coucher') agir(i, 'coucher');
    else if (m.a === 'suivre') agir(i, 'suivre');
    else if (m.a === 'relancer') agir(i, 'relancer', Math.max(0, +d.vers || 0));
    else return false;
    return true;
  }
  /* Un joueur qui s'en va : il est couché et quitte la table à la main suivante */
  function partir(id) {
    const T = H.T, s = T && T.sieges.find(x => x.id === id);
    H.joueurs = H.joueurs.filter(x => x.id !== id);
    if (!s) return;
    s.parti = true;
    if (T.phase !== 'fin' && T.phase !== 'attente' && !s.couche) { const i = T.sieges.indexOf(s); if (T.courant === i) return agir(i, 'coucher'); s.couche = true; s.action = 'Parti'; if (actifs().length === 1) fin(); }
  }
  function lancer() {
    if (H.joueurs.length < 2) return C.alerte('Il faut au moins 2 joueurs (ou des robots)');
    C.sauver('pl_reglages', { opt: H.opt, nom: (H.joueurs.find(p => p.id === 'hote') || {}).nom });
    const petite = Math.max(5, Math.round(H.opt.cave / 100));
    H.T = { petite, grosse: petite * 2, sieges: [], bouton: Math.floor(Math.random() * H.joueurs.length), board: [], phase: 'attente', journal: 'La partie commence !', nMain: 0, gagnants: [] };
    H.phase = 'jeu'; nouvelleMain();
  }

  /* ----- Le déroulement d'une main (mêmes règles que le Hold'em solo) ----- */
  const T_ = () => H.T;
  const actifs = () => T_().sieges.filter(s => s.assis && !s.couche);
  const peutParler = s => s.assis && !s.couche && !s.tapis;
  const potTotal = () => T_().sieges.reduce((a, s) => a + s.engage, 0);
  const suivantDe = (i, filtre) => { const S = T_().sieges; for (let k = 1; k <= S.length; k++) { const j = (i + k) % S.length; if (filtre(S[j])) return j; } return -1; };
  function nouvelleMain() {
    const T = H.T; clearTimeout(H_robot); H_robot = null;
    // on range la table : les partis s'en vont, les robots ruinés sont remplacés, les nouveaux s'assoient
    T.sieges = T.sieges.filter(s => !s.parti);
    T.sieges.forEach((s, i) => {
      if (s.bot && s.jetons <= 0) { const pris = T.sieges.map(x => x.nom), libres = ROBOTS.filter(r => !pris.includes(r[0])), [nom, ico, perso] = libres[Math.floor(Math.random() * libres.length)]; const pj = H.joueurs.find(p => p.id === s.id); Object.assign(s, { nom, ico, perso, jetons: H.opt.cave }); if (pj) Object.assign(pj, { nom, ico }); T.journal = nom + ' s’assoit à la table.'; }
    });
    for (const p of H.joueurs) if (!T.sieges.some(s => s.id === p.id) && T.sieges.length < 6) T.sieges.push({ id: p.id, nom: p.nom, ico: p.ico, bot: !!p.bot, perso: p.perso, jetons: H.opt.cave, caves: 1, cartes: [], mise: 0, engage: 0 });
    T.sieges.forEach(s => { const p = H.joueurs.find(x => x.id === s.id); if (p) { s.nom = p.nom; s.ico = p.ico; } });
    T.sieges.forEach(s => Object.assign(s, { cartes: [], mise: 0, engage: 0, couche: false, tapis: false, aParle: false, action: '', montre: false, gagne: 0, nomMain: '', assis: s.jetons > 0 }));
    T.sieges.forEach(s => { if (!s.assis) s.action = 'Sans jetons'; });
    T.gagnants = []; T.board = [];
    if (T.sieges.filter(s => s.assis).length < 2) { T.phase = 'attente'; T.journal = 'Il faut au moins 2 joueurs avec des jetons…'; return changement(); }
    T.paquet = C.paquet(1); T.nMain++;
    T.bouton = suivantDe(T.bouton % T.sieges.length, s => s.assis);
    const deux = T.sieges.filter(s => s.assis).length === 2;
    const pb = deux ? T.bouton : suivantDe(T.bouton, s => s.assis), gb = suivantDe(pb, s => s.assis);
    miser(T.sieges[pb], T.petite); T.sieges[pb].action = 'Petite blinde';
    miser(T.sieges[gb], T.grosse); T.sieges[gb].action = 'Grosse blinde';
    for (let k = 0; k < 2; k++) T.sieges.forEach(s => { if (s.assis) s.cartes.push(T.paquet.pop()); });
    T.miseMax = T.grosse; T.relanceMin = T.grosse; T.phase = 'preflop';
    T.courant = suivantDe(gb, peutParler);
    T.journal = `Main n°${T.nMain} · blindes ${T.petite}/${T.grosse}`;
    debutTour(); changement(); piloter();
  }
  function miser(s, montant) { montant = Math.min(montant, s.jetons); s.jetons -= montant; s.mise += montant; s.engage += montant; if (s.jetons === 0) s.tapis = true; }
  function debutTour() { const T = H.T, s = T.sieges[T.courant]; T.limiteA = s && !s.bot && H.opt.temps ? Date.now() + H.opt.temps * 1000 : 0; }
  function agir(i, type, vers) {
    const T = H.T, s = T.sieges[i], aSuivre = T.miseMax - s.mise;
    if (type === 'coucher') { s.couche = true; s.action = s.parti ? 'Parti' : 'Couché'; }
    else if (type === 'suivre') { if (aSuivre <= 0) s.action = 'Parole'; else { miser(s, aSuivre); s.action = s.tapis ? 'Tapis !' : 'Suit ' + fmt(s.mise); } }
    else {
      vers = Math.min(Math.max(vers, T.miseMax + Math.min(T.relanceMin, s.jetons + s.mise - T.miseMax)), s.mise + s.jetons);
      miser(s, vers - s.mise);
      if (s.mise > T.miseMax) {
        if (s.mise - T.miseMax >= T.relanceMin) T.relanceMin = s.mise - T.miseMax;
        T.miseMax = s.mise; T.sieges.forEach(x => { if (x !== s) x.aParle = false; });
        s.action = s.tapis ? 'Tapis !' : (aSuivre === 0 && T.phase !== 'preflop' ? 'Mise ' : 'Relance ') + fmt(s.mise);
      } else s.action = s.tapis ? 'Tapis !' : 'Suit';
    }
    s.aParle = true; T.journal = `${s.nom} : ${s.action}`;
    suite();
  }
  function suite() {
    const T = H.T;
    if (actifs().length === 1) return fin();
    const restent = T.sieges.filter(peutParler);
    if (restent.every(s => s.aParle && s.mise === T.miseMax) || (restent.length <= 1 && restent.every(s => s.mise >= T.miseMax))) return prochaineRue();
    T.courant = suivantDe(T.courant, peutParler);
    debutTour(); changement(); piloter();
  }
  async function prochaineRue() {
    const T = H.T;
    T.sieges.forEach(s => { s.mise = 0; s.aParle = false; if (!s.couche && !s.tapis && s.assis) s.action = ''; });
    T.miseMax = 0; T.relanceMin = T.grosse;
    if (T.phase === 'river') return fin();
    const nb = T.phase === 'preflop' ? 3 : 1;
    T.phase = { preflop: 'flop', flop: 'turn', turn: 'river' }[T.phase];
    T.paquet.pop(); for (let k = 0; k < nb; k++) T.board.push(T.paquet.pop());
    T.courant = suivantDe(T.bouton, peutParler);
    if (T.sieges.filter(peutParler).length <= 1) { // tout le monde est à tapis : on déroule les cartes
      T.sieges.forEach(s => { if (s.assis && !s.couche) s.montre = true; }); T.limiteA = 0; changement();
      await new Promise(r => setTimeout(r, 1500)); if (H && H.T === T) return prochaineRue(); return;
    }
    debutTour(); changement(); piloter();
  }
  function fin() {
    const T = H.T, enLice = actifs(); clearTimeout(H_robot); H_robot = null;
    T.phase = 'fin'; T.limiteA = 0;
    if (enLice.length === 1) {
      const g = enLice[0], pot = potTotal(); g.jetons += pot; g.gagne = pot; T.gagnants = [g.id];
      T.journal = `${g.nom} remporte ${fmt(pot)}`;
    } else {
      enLice.forEach(s => { s.montre = true; s.valeur = meilleure(s.cartes.concat(T.board)); s.nomMain = nomMain(s.valeur); });
      const niveaux = [...new Set(T.sieges.map(s => s.engage).filter(x => x > 0))].sort((a, b) => a - b);
      let prec = 0, derniers = enLice;
      for (const niv of niveaux) {
        const part = T.sieges.reduce((a, s) => a + Math.min(s.engage, niv) - Math.min(s.engage, prec), 0);
        const elig = enLice.filter(s => s.engage >= niv), groupe = elig.length ? elig : derniers;
        const max = Math.max(...groupe.map(s => s.valeur)), gagnants = groupe.filter(s => s.valeur === max);
        const chacun = Math.floor(part / gagnants.length); let reste = part - chacun * gagnants.length;
        gagnants.forEach(g => { const plus = chacun + (reste-- > 0 ? 1 : 0); g.jetons += plus; g.gagne += plus; });
        derniers = gagnants; prec = niv;
      }
      const G = T.sieges.filter(s => s.gagne > 0).sort((a, b) => b.gagne - a.gagne);
      T.gagnants = G.map(s => s.id);
      T.journal = G.map(g => `${g.nom} gagne ${fmt(g.gagne)} (${g.nomMain})`).join(' · ');
    }
    changement();
    // la main suivante démarre toute seule
    H_robot = setTimeout(() => { if (H && H.T === T && T.phase === 'fin') nouvelleMain(); }, enLice.length === 1 ? 3500 : 6500);
  }
  /* Le temps de réflexion : passé le délai, on « parle » si on peut, sinon on se couche */
  function verifierTemps() {
    const T = H.T; if (!T || T.phase === 'fin' || T.phase === 'attente') return;
    const s = T.sieges[T.courant]; if (!s || s.bot) return;
    const p = H.joueurs.find(x => x.id === s.id);
    // un joueur déconnecté depuis longtemps : un robot joue à sa place
    if (p && enLigne(p) && s.remplace) s.remplace = false; // il est revenu : il reprend la main
    if (p && !enLigne(p) && !s.remplace) { s.remplace = true; T.journal = s.nom + ' ne répond plus : un robot joue pour lui.'; piloter(); return; }
    if (T.limiteA && Date.now() > T.limiteA) { T.limiteA = 0; agir(T.courant, T.miseMax - s.mise <= 0 ? 'suivre' : 'coucher'); }
  }
  /* Les robots (et les remplaçants) */
  function piloter() {
    const T = H.T; if (!T || T.phase === 'fin' || T.phase === 'attente' || H_robot) return;
    const i = T.courant, s = T.sieges[i]; if (!s || !(s.bot || s.remplace)) return;
    H_robot = setTimeout(() => {
      H_robot = null; if (!H || H.T !== T || T.courant !== i || T.phase === 'fin') return;
      const p = s.perso || PERSO_REMPLACANT, aSuivre = T.miseMax - s.mise, pot = potTotal(), nbAdv = actifs().length - 1;
      let e = chances(s.cartes, T.board, Math.max(1, nbAdv), T.board.length ? 180 : 120);
      e = Math.min(1, e * (1 + (p.agr - .5) * .3));
      const cote = aSuivre / (pot + aSuivre || 1), h = Math.random();
      const taille = () => T.miseMax + Math.max(T.relanceMin, Math.round(pot * (.45 + Math.random() * .6 * p.agr + .2) / T.petite) * T.petite);
      const fort = 1 / (nbAdv + 1) + .35 * (1 - p.prud * .4);
      const faire = (a, v) => recevoirHote({ type: 'act', id: s.id, a, d: { vers: v }, robot: true });
      if (aSuivre <= 0) return (e > fort || h < p.bluff) ? faire('relancer', e > .85 && h < .3 ? s.mise + s.jetons : taille()) : faire('suivre');
      if (e > fort + .12 && h < .45 + p.agr * .4) return faire('relancer', e > .88 && h < .4 ? s.mise + s.jetons : taille());
      if (e > cote + .04 * p.prud || (aSuivre <= T.grosse && e > .18)) return faire('suivre');
      if (h < p.bluff * .5 && aSuivre < s.jetons * .3) return faire('relancer', taille());
      return faire('coucher');
    }, 900 + Math.random() * 900);
  }

  /* =====================================================================
     3. LE JOUEUR (et l'hôte, qui joue aussi)
     ===================================================================== */
  let J_battement = null;
  function rejoindre(code, nom, id) {
    code = (code || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); nom = (nom || '').trim().slice(0, 14);
    if (code.length !== 4) return C.alerte('Le code fait 4 lettres'); if (!nom) return C.alerte('Entre ton prénom');
    H = null; C.sauver('pl_prenom', nom);
    J = { code, nom, id: id || idAuHasard(), E: null, recuA: 0 };
    C.sauver('pl_joueur', { code, nom, id: J.id, maj: Date.now() });
    ouvrirCanal(code, recevoirJoueur);
    canal.surConnexion = () => envoyer({ type: 'rejoindre', id: J.id, nom: J.nom });
    envoyer({ type: 'rejoindre', id: J.id, nom: J.nom });
    garderEcranAllume();
    clearInterval(J_battement);
    J_battement = setInterval(() => {
      if (!J) return clearInterval(J_battement);
      const connu = J.E && J.E.joueurs.some(p => p.id === J.id);
      envoyer(connu ? { type: 'coucou', id: J.id } : { type: 'rejoindre', id: J.id, nom: J.nom });
      C.sauver('pl_joueur', { code: J.code, nom: J.nom, id: J.id, maj: Date.now() });
      if (Date.now() - J.recuA > 8000) rendre(); else majChrono();
    }, 1000);
    rendre(true);
  }
  function recevoirJoueur(m) {
    if (!J || !m || typeof m !== 'object') return;
    if (m.type === 'refus' && m.id === J.id) { C.alerte('La table est complète (6 joueurs)'); return quitterJoueur(); }
    if (m.type !== 'etat' || !m.etat || !Array.isArray(m.etat.joueurs)) return;
    if (m.v !== VERSION_JEU) { J.versionDiff = true; return rendre(); }
    J.versionDiff = false; J.E = m.etat; J.recuA = Date.now(); rendre();
  }
  const monId = () => H ? 'hote' : J && J.id;
  const etat = () => H ? etatPublic() : J && J.E;
  function agirMoi(a, d) { if (H) return recevoirHote({ type: 'act', id: 'hote', a, d: d || {} }); if (J) envoyer({ type: 'act', id: J.id, a, d: d || {} }); }
  /* La cave : chaque téléphone prend les jetons dans sa propre banque du casino, et les rend en partant */
  function suivreCave(E) {
    const s = E && E.T && E.T.sieges.find(x => x.id === monId()); if (!s) return;
    const cle = 'pl_cave', c = C.charger(cle, null);
    const deja = c && c.code === E.code ? c.payees : 0;
    if (s.caves > deja) {
      for (let k = deja; k < s.caves; k++) { const n = Math.min(E.opt.cave, C.jetons()); if (n > 0) C.payer(n); }
      C.sauver(cle, { code: E.code, payees: s.caves });
    }
    C.sauver('pl_stack', { code: E.code, jetons: s.jetons });
  }
  function rendreJetons() { // en quittant : on remet dans la banque ce qu'on a encore devant soi
    const st = C.charger('pl_stack', null), cv = C.charger('pl_cave', null);
    if (st && st.jetons > 0 && cv && cv.code === st.code) C.gagner(st.jetons, 0);
    C.sauver('pl_stack', null); C.sauver('pl_cave', null);
  }
  function quitterJoueur() {
    if (J) envoyer({ type: 'quitter', id: J.id });
    clearInterval(J_battement); fermerCanal(); J = null; C.sauver('pl_joueur', null); rendreJetons(); accueil();
  }
  function quitterHote() {
    clearInterval(H_battement); clearTimeout(H_robot); H_robot = null;
    if (H && H.phase === 'jeu') { H.phase = 'salon'; H.T = null; diffuser(); } // les autres voient que la table ferme
    fermerCanal(); H = null; C.sauver('pl_hote', null); rendreJetons(); accueil();
  }

  /* ----- Sons et annonces ----- */
  let vu = { main: 0, board: 0, aMoi: false, fin: 0 };
  function reagir(E) {
    const T = E.T; if (!T) return;
    const moi = monId(), aMoi = T.phase !== 'fin' && T.sieges[T.courant] && T.sieges[T.courant].id === moi;
    if (T.nMain !== vu.main) { vu.main = T.nMain; vu.board = 0; C.son.carte(); setTimeout(C.son.carte, 150); }
    if (T.board.length > vu.board) { vu.board = T.board.length; C.son.carte(); }
    if (aMoi && !vu.aMoi) { C.vibrer(60); C.bip(784, .1, .1); setTimeout(() => C.bip(1047, .14, .1), 100); }
    vu.aMoi = aMoi;
    if (T.phase === 'fin' && vu.fin !== T.nMain) {
      vu.fin = T.nMain;
      const s = T.sieges.find(x => x.id === moi);
      if (s && s.gagne > 0) C.annonce('Tu gagnes le pot !', '+' + fmt(s.gagne) + (s.nomMain ? ' · ' + s.nomMain : ''), s.gagne >= E.opt.cave ? 'jackpot' : 'gain');
      else if (s && s.assis && !s.couche) { const g = T.sieges.find(x => x.id === T.gagnants[0]); C.annonce('Perdu', g ? g.nom + (g.nomMain ? ' · ' + g.nomMain : '') : '', 'perte'); }
    }
  }

  /* =====================================================================
     4. LES ÉCRANS
     ===================================================================== */
  let relance = null, dernierHTML = '';
  function poser(html) { if (html === dernierHTML) return false; $('#app').innerHTML = html; dernierHTML = html; return true; }
  function accueil() {
    if (!ici()) return;
    const code = (new URLSearchParams(location.search).get('poker') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    const aJ = C.charger('pl_joueur', null), aH = C.charger('pl_hote', null), recent = x => x && Date.now() - (x.maj || 0) < 3 * 3600e3;
    dernierHTML = '';
    poser(C.entete('Poker entre amis', true) + `<div class="tapis" style="text-align:center;padding:20px 14px">
      <div style="font-size:50px">♠️♥️♣️♦️</div><h3 style="color:var(--or);font-size:24px">Texas Hold’em en ligne</h3>
      <p class="note" style="opacity:.85">De 2 à 6 joueurs, chacun sur son téléphone. Des robots peuvent compléter la table.</p></div>
      ${recent(aH) && aH.phase === 'jeu' ? `<button class="btn sombre" data-a="plReprendreHote">Reprendre ma table ${esc(aH.code)}</button>` : ''}
      ${recent(aJ) ? `<button class="btn sombre" data-a="plReprendre">Reprendre la table ${esc(aJ.code)}</button>` : ''}
      <button class="btn" data-a="plCreer">Créer une table</button>
      <div class="tapis bleu" style="padding:14px"><h4 style="margin:0;text-align:center;letter-spacing:.1em;font-size:12px;opacity:.8">REJOINDRE UNE TABLE</h4>
        <input class="pl-champ" id="plCode" placeholder="Code (4 lettres)" maxlength="4" autocapitalize="characters" autocomplete="off" value="${esc(code)}" style="text-transform:uppercase;text-align:center;font-family:'Playfair Display',serif;font-size:24px;letter-spacing:.2em">
        <input class="pl-champ" id="plNom" placeholder="Ton prénom" maxlength="14" autocomplete="given-name" value="${esc(C.charger('pl_prenom', ''))}">
        <button class="btn vert" data-a="plRejoindre">Rejoindre</button></div>
      <p class="note">Chacun s’assoit avec des jetons virtuels pris dans sa propre banque du casino, et les récupère en partant.</p>`);
  }
  const lien = () => location.origin + location.pathname + '?poker=' + H.code + '#pokerligne';
  const messageInvit = () => `♠️ Viens jouer au poker avec moi ! Code : ${H.code}\n${lien()}`;
  function salonHote() {
    const qr = (() => { try { const q = qrcode(0, 'M'); q.addData(lien()); q.make(); return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) { return ''; } })();
    const moi = H.joueurs.find(p => p.id === 'hote');
    const choix = (k, titre, vals) => `<div class="pl-choix"><span>${titre}</span>${vals.map(([v, l]) => `<button class="${H.opt[k] === v ? 'on' : ''}" data-a="plOpt" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
    dernierHTML = '';
    $('#app').innerHTML = C.entete('Poker entre amis', true) + `<div class="tapis pl-code" style="padding:16px"><h4 style="margin:0;letter-spacing:.1em;font-size:12px;opacity:.8">CODE DE LA TABLE</h4><b>${esc(H.code)}</b>
        <div class="pl-qr">${qr}</div>
        <button class="btn" data-a="plInviter">Inviter</button>
        <div class="pl-invites"><a class="btn petit" style="background:#25D366;box-shadow:none" href="https://wa.me/?text=${encodeURIComponent(messageInvit())}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="btn petit" style="background:#34C759;box-shadow:none" href="sms:&body=${encodeURIComponent(messageInvit())}">SMS</a>
          <button class="btn sombre petit" data-a="plCopier">Copier</button></div>
        <input class="pl-champ" id="plNomHote" maxlength="14" placeholder="Mon prénom" value="${esc(moi.nom === 'Hôte' ? '' : moi.nom)}"></div>
      <div class="tapis" style="padding:14px"><h4 style="margin:0;text-align:center;letter-spacing:.1em;font-size:12px;opacity:.8" id="plTitre"></h4><div class="pl-liste" id="plListe"></div>
        <button class="btn sombre petit" data-a="plRobot">🤖 Ajouter un robot</button>
        ${choix('cave', 'CAVE DE CHACUN', [[500, '500'], [1000, '1 000'], [2000, '2 000'], [5000, '5 000']])}
        ${choix('temps', 'TEMPS POUR JOUER', [[20, '20 s'], [30, '30 s'], [60, '1 min'], [0, 'Illimité']])}</div>
      <button class="btn vert" data-a="plLancer">♠️ Distribuer les cartes</button>
      <button class="btn sombre petit" data-a="plQuitterHote">Fermer la table</button>`;
    const ih = $('#plNomHote'); ih.addEventListener('input', () => { moi.nom = ih.value.trim().slice(0, 14) || 'Hôte'; C.sauver('pl_prenom', moi.nom); diffuser(); majSalon(); });
    majSalon();
  }
  function majSalon() {
    const l = $('#plListe'); if (!l) return;
    $('#plTitre').textContent = `JOUEURS (${H.joueurs.length}/6)`;
    const html = H.joueurs.map(p => `<span class="${enLigne(p) ? '' : 'hors'}">${p.ico} ${esc(p.nom)}${p.id !== 'hote' ? `<button data-a="plExclure" data-id="${esc(p.id)}" aria-label="Retirer">×</button>` : ''}</span>`).join('');
    if (l.innerHTML !== html) l.innerHTML = html;
    const r = document.querySelector('[data-a=plRobot]'); if (r) r.disabled = H.joueurs.length >= 6;
  }
  function rendre(complet) {
    if (!ici()) return;
    if (H && H.phase === 'salon') return complet || !$('#plListe') ? salonHote() : majSalon();
    if (J && J.versionDiff) return poser(C.entete('Poker entre amis') + `<div class="tapis" style="text-align:center"><h3>Nouvelle version</h3><p>Recharge la page pour jouer avec les autres.</p><button class="btn" data-a="plRecharger">Recharger</button></div>`);
    if (J && (!J.E || Date.now() - J.recuA > 8000)) return poser(C.entete('Poker entre amis') + `<div class="tapis" style="text-align:center;padding:20px"><h3 style="color:var(--or)">Table ${esc(J.code)}</h3><p>${J.E ? 'Le créateur de la table ne répond plus…' : 'Connexion à la table…'}</p><p class="note">Vérifie le code et que le créateur a bien la page ouverte.</p></div><button class="btn sombre" data-a="plQuitter">Quitter</button>`);
    if (!H && !J) return accueil();
    const E = etat(), moi = monId();
    if (E.phase === 'salon' || !E.T) {
      return poser(C.entete('Poker entre amis', true) + `<div class="tapis" style="text-align:center;padding:20px"><h3 style="color:var(--or)">Table ${esc(E.code)}</h3><p style="margin:6px 0">On attend que ${esc(E.nomHote)} distribue les cartes…</p>
        <div class="pl-liste">${E.joueurs.map(p => `<span>${p.ico} ${esc(p.nom)}${p.id === moi ? ' (toi)' : ''}</span>`).join('')}</div><p class="note" style="margin-top:8px">Cave : ${fmt(E.opt.cave)} jetons</p></div>
        <button class="btn sombre" data-a="plQuitter">Quitter</button>`);
    }
    suivreCave(E); reagir(E); table(E, moi);
  }
  /* La table, vue depuis ma place (je suis toujours en bas) */
  function table(E, moi) {
    const T = E.T, S = T.sieges, n = S.length, iMoi = S.findIndex(s => s.id === moi);
    const pos = k => { const a = (90 + k * 360 / n) * Math.PI / 180; return [50 + 46 * Math.cos(a), 47 + 45 * Math.sin(a)]; };
    const posMise = k => { const a = (90 + k * 360 / n) * Math.PI / 180; return [50 + 27 * Math.cos(a), 50 + 25 * Math.sin(a)]; };
    const rel = i => iMoi < 0 ? i : (i - iMoi + n) % n, fin = T.phase === 'fin';
    const mesCartes = (E.prive && E.prive[moi]) || [], sMoi = S[iMoi];
    const sieges = S.map((s, i) => {
      const k = rel(i), [x, y] = pos(k), [mx, my] = posMise(k), actif = i === T.courant && !fin && T.phase !== 'attente';
      const avatar = k === 0 && iMoi >= 0 ? '' : `<div class="pk-avatar">${s.ico}</div><span class="pk-nom">${esc(s.nom)}${s.remplace ? ' 🤖' : ''}</span><span class="pk-stack">${fmt(s.jetons)}</span>
        <div class="pk-cartes">${s.nc ? Array.from({ length: s.nc }, (_, c) => C.carte(s.montre && s.cartes ? s.cartes[c] : null, s.montre ? (T.gagnants.includes(s.id) ? 'gagne' : '') : '')).join('') : ''}</div>${s.nomMain ? `<span class="pk-mainnom">${s.nomMain}</span>` : ''}`;
      return `<div class="pk-siege ${s.couche || !s.assis ? 'couche' : ''} ${actif ? 'actif' : ''}" style="left:${x}%;top:${y}%">${s.action ? `<span class="pk-action">${esc(s.action)}</span>` : ''}${avatar}</div>
        ${s.mise ? `<span class="pk-mise" style="left:${mx}%;top:${my}%;transform:translate(-50%,-50%)">${C.jeton(s.mise)}${fmt(s.mise)}</span>` : ''}
        ${i === T.bouton ? `<span class="pk-bouton" style="left:calc(${mx}% + 30px);top:calc(${my}% - 4px)">D</span>` : ''}`;
    }).join('');
    const board = Array.from({ length: 5 }, (_, k) => T.board[k] ? C.carte(T.board[k]) : '<div class="vide"></div>').join('');
    const pot = S.reduce((a, s) => a + s.engage, 0);
    const force = mesCartes.length && T.board.length >= 3 ? nomMain(meilleure(mesCartes.concat(T.board))) : '';
    const change = poser(C.entete('Poker entre amis', true) + `<div class="pk-table">${sieges}<div class="pk-centre"><div class="pk-board">${board}</div><span class="pk-pot">Pot : ${fmt(pot)}</span></div></div>
      <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-top:-6px">
        <div class="pk-moi main" style="${!sMoi || sMoi.couche ? 'opacity:.45' : ''}">${mesCartes.map(c => C.carte(c, T.gagnants.includes(moi) ? 'gagne' : '')).join('')}</div>
        <div style="display:grid;gap:4px">${sMoi ? `<span class="pk-stack" style="font-size:20px">🪙 ${fmt(sMoi.jetons)}</span>` : ''}${force && sMoi && !sMoi.couche ? `<span class="pk-mainnom">${force}</span>` : ''}${sMoi && sMoi.action ? `<span style="font-size:12px;opacity:.75">${esc(sMoi.action)}</span>` : ''}</div></div>
      <div class="pl-chrono"><i id="plChrono" style="width:0"></i></div>
      <p class="pk-journal">${esc(T.journal)}</p><div class="pk-controles">${controles(E, sMoi, iMoi)}</div>`);
    majChrono();
    if (change) brancherCurseur(); // le curseur de relance n'est branché qu'une fois par affichage
  }
  function controles(E, s, i) {
    const T = E.T, quitter = `<button class="btn sombre petit" data-a="${H ? 'plQuitterHote' : 'plQuitter'}">${H ? 'Fermer la table' : 'Quitter la table'}</button>`;
    if (!s) return `<p class="inscription" style="font-size:15px">Tu t’assiéras à la prochaine main.</p>` + quitter;
    if (T.phase === 'attente') return `<p class="inscription" style="font-size:15px">${esc(T.journal)}</p>${s.jetons < T.grosse ? '<button class="btn" data-a="plRecave">Se recaver</button>' : ''}${quitter}`;
    if (!s.assis) return `<p class="inscription" style="font-size:15px">Tu n’as plus de jetons à cette table.</p><button class="btn" data-a="plRecave">Se recaver (${fmt(E.opt.cave)})</button>` + quitter;
    if (T.phase === 'fin') return `<div class="ligne">${quitter}${H ? '<button class="btn" data-a="plSuivante">Main suivante</button>' : ''}</div>`;
    if (T.courant !== i || s.couche || s.tapis) { relance = null; return `<p class="inscription" style="font-size:15px">${s.couche ? 'Tu t’es couché, la main continue…' : s.tapis ? 'Tu es à tapis !' : 'À ' + esc(T.sieges[T.courant].nom) + ' de parler…'}</p>` + quitter; }
    const aSuivre = T.miseMax - s.mise, min = Math.min(T.miseMax + T.relanceMin, s.mise + s.jetons), max = s.mise + s.jetons;
    if (relance) {
      relance.vers = Math.min(Math.max(relance.vers, min), max);
      const pot = T.sieges.reduce((a, x) => a + x.engage, 0) + aSuivre;
      const presets = [['Min', min], ['½ pot', T.miseMax + Math.round(pot / 2)], ['Pot', T.miseMax + pot], ['Tapis', max]].filter(([, v]) => v >= min && v <= max);
      return `<div class="pk-relance"><div class="montant" id="plMontant">${fmt(relance.vers)}</div>
        <input type="range" id="plCurseur" min="${min}" max="${max}" step="${T.petite}" value="${relance.vers}">
        <div class="ligne">${presets.map(([l, v]) => `<button class="btn sombre petit" data-a="plPreset" data-v="${v}">${l}</button>`).join('')}</div>
        <div class="ligne"><button class="btn sombre" data-a="plAnnulerRelance">Annuler</button><button class="btn" data-a="plValiderRelance" id="plValider">${relance.vers >= max ? 'Tapis !' : (T.miseMax ? 'Relancer à ' : 'Miser ') + fmt(relance.vers)}</button></div></div>`;
    }
    return `<div class="ligne"><button class="btn rouge" data-a="plCoucher">Se coucher</button><button class="btn vert" data-a="plSuivre">${aSuivre <= 0 ? 'Parole' : aSuivre >= s.jetons ? 'Tapis ' + fmt(s.jetons) : 'Suivre ' + fmt(aSuivre)}</button>
      <button class="btn" data-a="plRelancer" ${s.jetons > aSuivre ? '' : 'disabled'}>${T.miseMax ? 'Relancer' : 'Miser'}</button></div>`;
  }
  /* La barre du temps qui reste pour jouer */
  function majChrono() {
    const b = $('#plChrono'), E = etat(); if (!b || !E || !E.T) return;
    const total = (E.opt.temps || 0) * 1000, reste = E.T.restant - (H ? 0 : Date.now() - J.recuA);
    b.style.width = total && reste > 0 ? Math.max(0, reste / total * 100) + '%' : '0';
    b.style.background = reste < 8000 ? '#e63946' : '';
  }
  function brancherCurseur() {
    const c = $('#plCurseur'); if (!c) return;
    c.addEventListener('input', () => {
      relance.vers = +c.value; $('#plMontant').textContent = fmt(relance.vers);
      const E = etat(), s = E.T.sieges.find(x => x.id === monId()), max = s.mise + s.jetons;
      $('#plValider').textContent = relance.vers >= max ? 'Tapis !' : (E.T.miseMax ? 'Relancer à ' : 'Miser ') + fmt(relance.vers);
      dernierHTML = '';
    });
  }
  async function inviter() {
    const texte = messageInvit();
    if (navigator.share) { try { await navigator.share({ title: 'Poker entre amis', text: texte }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(texte); C.alerte('Lien copié !'); } catch (e) { C.alerte(lien()); }
  }

  JEUX.pokerligne = {
    titre: 'Poker entre amis', ico: '🤝', sous: 'Texas Hold’em en ligne, chacun sur son téléphone', fond: 'linear-gradient(140deg,#0f766e,#042f2b)',
    regles: JEUX.holdem.regles + `<p><b>En ligne</b> : le créateur de la table partage le code. Chacun s’assoit avec la même cave, prise dans ses jetons du casino ; il récupère ce qu’il lui reste en quittant. Quand c’est ton tour, une barre montre le temps qui reste : passé ce délai, tu « parles » si c’est possible, sinon tu te couches.</p>`,
    ouvrir() {
      if (H || J) { dernierHTML = ''; return rendre(true); }
      accueil();
    },
    quitter() { relance = null; },
    actions: {
      plCreer: () => creer(),
      plRejoindre: () => rejoindre($('#plCode').value, $('#plNom').value),
      plReprendre: () => { const a = C.charger('pl_joueur', null); if (a) rejoindre(a.code, a.nom, a.id); },
      plReprendreHote: () => { H = C.charger('pl_hote', null); if (H) { H.joueurs.forEach(p => { p.vu = Date.now(); }); demarrerHote(); if (H.T && H.T.phase === 'fin') nouvelleMain(); else if (H.T) piloter(); } },
      plInviter: () => inviter(),
      plCopier: () => { try { navigator.clipboard.writeText(lien()).then(() => C.alerte('Lien copié !'), () => C.alerte(lien())); } catch (e) { C.alerte(lien()); } },
      plRobot: () => {
        if (H.joueurs.length >= 6) return;
        const pris = H.joueurs.map(p => p.nom), libres = ROBOTS.filter(r => !pris.includes(r[0])), [nom, ico, perso] = libres[Math.floor(Math.random() * libres.length)];
        H.joueurs.push({ id: 'bot' + idAuHasard(), nom, ico, perso, bot: true, vu: Date.now() }); C.bip(880, .1); changement();
      },
      plExclure: b => { H.joueurs = H.joueurs.filter(p => p.id !== b.dataset.id); changement(); },
      plOpt: b => { H.opt[b.dataset.k] = +b.dataset.v; C.son.bouton(); dernierHTML = ''; salonHote(); diffuser(); },
      plLancer: () => lancer(),
      plCoucher: () => { relance = null; agirMoi('coucher'); },
      plSuivre: () => { relance = null; agirMoi('suivre'); },
      plRelancer: () => { const E = etat(), s = E.T.sieges.find(x => x.id === monId()); relance = { vers: Math.min(E.T.miseMax + E.T.relanceMin, s.mise + s.jetons) }; dernierHTML = ''; rendre(); },
      plPreset: b => { relance.vers = +b.dataset.v; dernierHTML = ''; rendre(); },
      plAnnulerRelance: () => { relance = null; dernierHTML = ''; rendre(); },
      plValiderRelance: () => { const v = relance.vers; relance = null; agirMoi('relancer', { vers: v }); },
      plSuivante: () => agirMoi('suivante'),
      plRecave: () => { if (C.jetons() < (etat().opt.cave)) { C.recharger(); } agirMoi('recave'); },
      plQuitter: () => quitterJoueur(),
      plQuitterHote: () => quitterHote(),
      plRecharger: () => location.reload()
    }
  };
  // l'hôte joue aussi : quand il agit, l'écran se met à jour tout de suite
  document.addEventListener('keydown', e => { if (ici() && e.key === 'Enter' && (e.target.id === 'plCode' || e.target.id === 'plNom')) rejoindre($('#plCode').value, $('#plNom').value); });
})();
