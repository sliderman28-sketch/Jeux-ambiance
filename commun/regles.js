/* =====================================================================
   RÈGLES DU JEU — un bouton « 📖 Règles » pour les jeux qui n'en avaient pas
   (ou dont l'aide n'expliquait que les boutons).
   Pour chaque jeu (reconnu par le nom de son dossier) :
   - titre et texte : ce qui s'affiche dans la fenêtre ;
   - rond : les endroits où l'on ajoute un petit bouton « ? » (juste avant l'élément) ;
   - large : les endroits où l'on ajoute un bouton « 📖 Règles du jeu » (juste après l'élément).
   Pour ajouter des règles à un jeu : compléter la liste ci-dessous, puis charger
   ce fichier à la fin de sa page.
   ===================================================================== */
(function () {
  const MENU = '#fen .btn[data-a="nouvelle"]'; // le bouton « Nouvelle partie » du menu
  const REGLES = {
    '2048': { titre: '2048', rond: ['.haut [data-a="menu"]'], large: [MENU], texte: `
      <p><b>🎯 But :</b> obtenir une tuile <b>2048</b>… puis continuer pour faire le plus gros score.</p>
      <p><b>👆 À chaque coup,</b> glisse le doigt vers le haut, le bas, la gauche ou la droite : <b>toutes</b> les tuiles glissent jusqu’au bord.</p>
      <p><b>➕ Fusion :</b> deux tuiles du même nombre qui se touchent en glissant n’en font plus qu’une, qui vaut le double (2 + 2 = 4, 4 + 4 = 8…). Une tuile ne fusionne qu’une fois par coup. Tu gagnes autant de points que la nouvelle tuile.</p>
      <p><b>🎲 Ensuite,</b> une nouvelle tuile (2, parfois 4) apparaît dans une case vide.</p>
      <p><b>💥 Perdu</b> quand la grille est pleine et que plus rien ne peut fusionner.</p>
      <p class="astuce">💡 Garde ta plus grosse tuile dans un coin et range les autres à côté, de la plus grande à la plus petite.</p>` },
    'demineur': { titre: 'Démineur', rond: ['.haut [data-a="zoom"]'], large: [MENU], texte: `
      <p><b>🎯 But :</b> découvrir toutes les cases <b>sans mine</b>. Si tu découvres une mine, c’est perdu !</p>
      <p><b>🔢 Les chiffres :</b> le chiffre d’une case indique combien de mines se cachent dans les cases qui la touchent (8 au maximum, diagonales comprises). Une case vide n’a aucune mine autour : ses voisines s’ouvrent toutes seules.</p>
      <p><b>⛏️ Découvrir :</b> touche une case. La première est toujours sûre.</p>
      <p><b>🚩 Marquer une mine :</b> appui long sur la case, ou mode Drapeau. Les drapeaux t’aident, mais il n’est pas obligatoire d’en mettre pour gagner.</p>
      <p><b>⚡ Raccourci :</b> touche un chiffre déjà entouré du bon nombre de drapeaux : ses autres voisines s’ouvrent d’un coup. Attention si un drapeau est mal placé !</p>
      <p class="astuce">💡 Si un « 1 » ne touche plus qu’une seule case cachée, c’est forcément la mine.</p>` },
    'sudoku': { titre: 'Sudoku', rond: ['.haut [data-a="menu"]'], large: [MENU], texte: `
      <p><b>🎯 But :</b> remplir toute la grille avec les chiffres de 1 à 9.</p>
      <p><b>📏 La règle :</b> chaque chiffre apparaît <b>une seule fois</b> dans chaque ligne, dans chaque colonne et dans chaque carré de 3 × 3. Les chiffres donnés au départ ne changent pas.</p>
      <p><b>Mini :</b> grille de 6 × 6, chiffres de 1 à 6, blocs de 6 cases.<br><b>Sudoku X :</b> les deux grandes diagonales doivent elles aussi contenir chaque chiffre une seule fois.</p>
      <p><b>👆 Pour jouer :</b> touche une case, puis un chiffre. Le petit nombre sous chaque chiffre indique combien il en reste à placer.</p>
      <p><b>✏️ Notes :</b> écris en petit les chiffres possibles. <b>💡 Indice</b> remplit une case. <b>↩️ Annuler</b> revient en arrière.</p>
      <p class="astuce">💡 Commence par la ligne, la colonne ou le carré où il manque le moins de chiffres.</p>` },
    'solitaire': { titre: 'Solitaire', rond: ['.haut [data-a="menu"]'], large: [MENU], texte: `
      <h4>🃏 Klondike (le classique)</h4>
      <p><b>But :</b> ranger les 52 cartes sur les 4 piles du haut, une par couleur (♠ ♥ ♦ ♣), de l’As au Roi.</p>
      <p>Dans les colonnes, on pose une carte sur une carte juste au-dessus d’elle et de l’autre teinte : un 7 rouge sur un 8 noir. On peut déplacer toute une suite. Une colonne vide n’accepte qu’un <b>Roi</b>. Quand une carte cachée se retrouve au bout d’une colonne, elle se retourne.</p>
      <p>Bloqué ? Touche la <b>pioche</b> (1 ou 3 cartes à la fois). Quand elle est vide, touche-la encore pour recommencer.</p>
      <h4>🆓 FreeCell</h4>
      <p>Même but, mais toutes les cartes sont visibles. Il n’y a pas de pioche : tu as <b>4 cases libres</b> pour garer une carte chacune. Plus il reste de cases et de colonnes vides, plus tu peux déplacer de cartes d’un coup.</p>
      <h4>🕷️ Spider</h4>
      <p>Avec deux jeux de cartes, forme des suites complètes <b>du Roi à l’As, de la même couleur</b> : elles s’en vont toutes seules. Il en faut 8 pour gagner. On pose une carte sur n’importe quelle carte juste au-dessus d’elle, mais on ne déplace ensemble que des cartes de la même couleur. La pioche ajoute une carte à chaque colonne : aucune colonne ne doit être vide à ce moment-là.</p>
      <p class="astuce">👆 Touche une carte : elle file toute seule vers la meilleure place.</p>` },
    'invasion-galactique': { titre: 'Invasion galactique', large: ['#fen .btn[data-a="nouvelle"]', '#fen .btn[data-a="jouer"]'], texte: `
      <p><b>🎯 But :</b> détruire les vagues d’envahisseurs et faire le plus gros score.</p>
      <p><b>👆 Pour jouer :</b> garde le doigt sur l’écran. Ton vaisseau le suit et tire tout seul.</p>
      <p><b>👾 Les points :</b> 30, 20 ou 10 selon l’envahisseur, multipliés par le numéro de la vague. La <b>soucoupe</b> qui passe en haut rapporte un bonus surprise.</p>
      <p><b>🛡️ Les abris</b> arrêtent les bombes… et tes propres tirs. Ils s’usent à chaque coup.</p>
      <p><b>🎁 À attraper :</b> ⚡ double tir pendant 10 secondes, 💚 une vie de plus.</p>
      <p><b>💥 Tu perds une vie</b> si une bombe te touche. Tu as 5 vies en Facile, 3 en Normal, 2 en Difficile. Si les envahisseurs arrivent tout en bas, la mission est <b>perdue tout de suite</b>, même s’il te reste des vies.</p>
      <p class="astuce">💡 Moins il reste d’envahisseurs, plus ils avancent vite !</p>` },
    'blocs-tombants': { titre: 'Blocs tombants', large: [MENU], texte: `
      <p><b>🎯 But :</b> des pièces de 4 carrés tombent une par une. Range-les pour remplir des <b>lignes complètes</b> : elles disparaissent.</p>
      <p><b>👆 Sur le plateau :</b> glisse à gauche ou à droite pour déplacer, touche pour tourner, glisse vite vers le bas pour lâcher, vers le haut pour mettre en réserve. Les boutons font la même chose.</p>
      <p><b>⇄ La réserve</b> garde une pièce pour plus tard : tu peux l’utiliser une fois par pièce.</p>
      <p><b>🏆 Les points :</b> 1 ligne = 100, 2 = 300, 3 = 500, 4 d’un coup = <b>800</b>, le tout multiplié par le niveau. Compléter des lignes plusieurs pièces de suite donne un bonus « combo ».</p>
      <p><b>🏃 Marathon :</b> le niveau monte toutes les 10 lignes et les pièces tombent plus vite. Tiens le plus longtemps possible.<br><b>⏱️ Sprint :</b> fais disparaître 40 lignes le plus vite possible.</p>
      <p><b>💥 Perdu</b> quand la pile arrive en haut et qu’une nouvelle pièce n’a plus la place d’entrer.</p>` },
    'fleches-croises': { titre: 'Mots fléchés et croisés', large: ['#app .modes', '#fen [data-a="verifier"]'], texte: `
      <p><b>🎯 But :</b> trouver tous les mots grâce à leurs définitions, une lettre par case. Les mots se croisent : une lettre trouvée aide pour l’autre mot.</p>
      <p><b>➡️ Mots fléchés :</b> la définition est écrite dans la grille ; la flèche montre où commence le mot et dans quel sens il va.</p>
      <p><b>✏️ Mots croisés :</b> les cases de départ sont numérotées. La définition du mot choisi s’affiche, et 📋 montre toute la liste.</p>
      <p><b>🧸 Le coin des enfants :</b> on regarde l’image et on écrit le mot. La première lettre est donnée, et chaque grille terminée fait gagner un autocollant.</p>
      <p><b>👆 Pour jouer :</b> touche une case, puis tape les lettres (sans accent). Touche la case une deuxième fois pour passer au mot qui la croise.</p>
      <p><b>💡 Les aides :</b> une lettre ou une vérification comptent pour 1, un mot entier pour 2.<br><b>⭐ Les étoiles :</b> 3 sans aide, 2 jusqu’à 3 aides, 1 au-delà.</p>` },
    'casino': { titre: 'Casino Étoile', large: ['#app .porte-monnaie'], texte: `
      <p><b>🪙 Les jetons sont virtuels :</b> ils ne s’achètent pas et ne se gagnent pas en vrai. Tu commences avec 1 000 jetons, les mêmes pour tous les jeux.</p>
      <p><b>🎁 Chaque jour,</b> touche « +500 du jour ». S’il ne te reste presque plus rien, tu peux recharger gratuitement.</p>
      <p><b>🎯 But :</b> choisis une table, mise, et essaie de battre ton record de jetons.</p>
      <p><b>❓ Les règles de chaque jeu</b> (blackjack, roulette, poker, craps…) s’ouvrent avec le bouton <b>?</b> en haut de sa table.</p>` },
    'mahjong': { titre: { fr: 'Mahjong solitaire', en: 'Mahjong Solitaire', es: 'Mahjong solitario', it: 'Mahjong solitario', de: 'Mahjong-Solitär', pt: 'Mahjong paciência' }, rond: ['.haut .pastille'], texte: {"fr": "<p>Retire les tuiles par paires identiques. Une tuile ne peut être prise que si elle est libre : aucune tuile posée dessus, et aucune tuile collée à sa gauche ou à sa droite (un côté suffit). Les 4 fleurs vont ensemble, les 4 saisons aussi. Vide tout le plateau pour gagner ! 🔗 = nombre de paires jouables en ce moment.</p>", "en": "<p>Remove tiles in matching pairs. A tile can only be taken if it is free: no tile on top of it and no tile touching its left or right side (one side is enough). The 4 flowers match each other, and so do the 4 seasons. Clear the board to win! 🔗 = number of playable pairs right now.</p>", "es": "<p>Quita las fichas por parejas iguales. Una ficha solo se puede coger si está libre: ninguna ficha encima y ninguna pegada a su izquierda o a su derecha (basta un lado). Las 4 flores van juntas, y las 4 estaciones también. ¡Vacía el tablero para ganar! 🔗 = parejas jugables ahora mismo.</p>", "it": "<p>Togli le tessere a coppie uguali. Una tessera si può prendere solo se è libera: nessuna tessera sopra e nessuna attaccata a sinistra o a destra (basta un lato). I 4 fiori vanno insieme, e anche le 4 stagioni. Svuota il tavolo per vincere! 🔗 = coppie giocabili adesso.</p>", "de": "<p>Entferne die Steine in gleichen Paaren. Ein Stein darf nur genommen werden, wenn er frei ist: kein Stein darauf und kein Stein direkt links oder rechts daneben (eine Seite genügt). Die 4 Blumen passen zueinander, ebenso die 4 Jahreszeiten. Räume den Tisch ab, um zu gewinnen! 🔗 = jetzt spielbare Paare.</p>", "pt": "<p>Tira as peças aos pares iguais. Uma peça só pode ser tirada se estiver livre: nenhuma peça por cima e nenhuma encostada à esquerda ou à direita (basta um lado). As 4 flores combinam entre si, e as 4 estações também. Limpa a mesa para ganhar! 🔗 = pares jogáveis agora.</p>"} },
    'bon-fil': { unSeul: true, titre: 'Coupe le bon fil', large: ['#modesCard', '#netCard'], texte: `
      <p><b>🎯 But :</b> désamorcer tous les modules de la bombe avant la fin du chrono.</p>
      <p><b>💣 Le démineur</b> voit la bombe, mais pas le manuel. <b>📖 Les experts</b> ont le manuel, mais ne voient pas la bombe. Le démineur décrit ce qu’il voit, les experts cherchent la règle et lui disent quoi faire.</p>
      <p><b>🔢 En haut de la bombe</b> se trouvent le numéro de série, les piles, les indicateurs allumés et les ports : certaines règles du manuel en dépendent.</p>
      <p><b>✅ Un module est réussi</b> quand sa lampe devient verte. L’ordre des modules est libre.</p>
      <p><b>❌ Une erreur</b> fait accélérer le chrono. Au bout du nombre d’erreurs prévu (souvent 3) ou à 0:00, tout explose !</p>
      <p><b>👥 À plusieurs :</b> dans la même pièce, asseyez-vous dos à dos. À distance, appelez-vous. Seul, l’experte Vera te guide, ou tu lis toi-même le manuel.</p>
      <p class="astuce">💡 Mettez-vous d’accord sur les mots avant de couper, et répétez toujours la consigne.</p>` },
    'speedbac-en-ligne': { large: ['#app [data-a="creer"]', '#app #bt-lancer'], titre: { fr: 'Les règles', en: 'Rules', es: 'Las reglas', it: 'Le regole', de: 'Die Regeln', pt: 'As regras' }, texte: {
      fr: `<p><b>🎯 But :</b> se débarrasser de toutes ses lettres avant les autres.</p>
        <p>Chacun a des lettres sur son téléphone (5 en général). Un <b>thème</b> s’affiche : pose vite une de tes lettres en écrivant un mot qui <b>commence par cette lettre</b> et qui va avec le thème.</p>
        <p>Les 3 premiers peuvent répondre. Le <b>meneur</b> juge : si c’est bon, ta lettre est partie ; si c’est refusé, tu la reprends <b>et tu en pioches une</b>. Selon le réglage, ceux qui n’ont rien posé piochent aussi une lettre.</p>
        <p>La manche s’arrête quand quelqu’un n’a plus de lettre. Les autres comptent les <b>éclairs ⚡</b> de leurs lettres restantes (1 à 3 selon la difficulté) : ce sont des points de pénalité.</p>
        <p>🏆 Quand un joueur atteint la limite (40 en général), celui qui a <b>le moins de points</b> gagne.</p>`,
      en: `<p><b>🎯 Goal:</b> get rid of all your letters first.</p><p>Everyone has letters on their phone (usually 5). A <b>theme</b> appears: quickly play one of your letters with a word that <b>starts with it</b> and fits the theme.</p><p>The first 3 players can answer. The <b>host</b> judges: accepted, your letter is gone; refused, you take it back <b>and draw one more</b>. Depending on the settings, players who played nothing also draw a letter.</p><p>The round ends when someone has no letters left. The others count the <b>bolts ⚡</b> on their remaining letters (1 to 3 each) as penalty points.</p><p>🏆 When a player reaches the limit (usually 40), the <b>lowest score</b> wins.</p>`,
      es: `<p><b>🎯 Objetivo:</b> quedarse sin letras antes que los demás.</p><p>Cada uno tiene letras en su móvil (5 normalmente). Aparece un <b>tema</b>: juega rápido una de tus letras con una palabra que <b>empiece por ella</b> y encaje con el tema.</p><p>Pueden responder los 3 primeros. El <b>anfitrión</b> juzga: si es válida, la letra se va; si no, la recuperas <b>y robas otra</b>. Según los ajustes, quien no ha jugado nada también roba una letra.</p><p>La ronda termina cuando alguien se queda sin letras. Los demás cuentan los <b>rayos ⚡</b> de sus letras (de 1 a 3) como puntos de penalización.</p><p>🏆 Cuando alguien llega al límite (40 normalmente), gana quien tenga <b>menos puntos</b>.</p>`,
      it: `<p><b>🎯 Scopo:</b> liberarsi di tutte le lettere prima degli altri.</p><p>Ognuno ha delle lettere sul telefono (di solito 5). Appare un <b>tema</b>: gioca in fretta una lettera con una parola che <b>inizia con quella lettera</b> e che va bene per il tema.</p><p>Possono rispondere i primi 3. L’<b>host</b> giudica: se va bene, la lettera è andata; se è rifiutata, la riprendi <b>e ne peschi un’altra</b>. Secondo le impostazioni, chi non ha giocato nulla pesca anche lui una lettera.</p><p>Il turno finisce quando qualcuno non ha più lettere. Gli altri contano i <b>fulmini ⚡</b> delle lettere rimaste (da 1 a 3) come punti di penalità.</p><p>🏆 Quando un giocatore arriva al limite (di solito 40), vince chi ha <b>meno punti</b>.</p>`,
      de: `<p><b>🎯 Ziel:</b> als Erster alle Buchstaben loswerden.</p><p>Jeder hat Buchstaben auf dem Handy (meist 5). Ein <b>Thema</b> erscheint: Spiele schnell einen Buchstaben mit einem Wort, das <b>damit beginnt</b> und zum Thema passt.</p><p>Die ersten 3 dürfen antworten. Der <b>Spielleiter</b> entscheidet: angenommen, der Buchstabe ist weg; abgelehnt, du nimmst ihn zurück <b>und ziehst einen dazu</b>. Je nach Einstellung zieht auch, wer nichts gespielt hat.</p><p>Die Runde endet, wenn jemand keine Buchstaben mehr hat. Die anderen zählen die <b>Blitze ⚡</b> ihrer restlichen Buchstaben (1 bis 3) als Strafpunkte.</p><p>🏆 Erreicht jemand das Limit (meist 40), gewinnt, wer <b>die wenigsten Punkte</b> hat.</p>`,
      pt: `<p><b>🎯 Objetivo:</b> ficar sem letras antes dos outros.</p><p>Cada um tem letras no telemóvel (normalmente 5). Aparece um <b>tema</b>: joga depressa uma das tuas letras com uma palavra que <b>comece por ela</b> e combine com o tema.</p><p>Os 3 primeiros podem responder. O <b>anfitrião</b> julga: se for aceite, a letra sai; se for recusada, ficas com ela <b>e tiras mais uma</b>. Conforme as definições, quem não jogou nada também tira uma letra.</p><p>A ronda acaba quando alguém fica sem letras. Os outros contam os <b>raios ⚡</b> das letras que sobram (de 1 a 3) como pontos de penalização.</p><p>🏆 Quando alguém chega ao limite (normalmente 40), ganha quem tiver <b>menos pontos</b>.</p>` } }
  };

  const jeu = REGLES[location.pathname.split('/').filter(p => p && !p.includes('.')).pop()];
  if (!jeu) return;
  /* la langue affichée par le jeu (le français si le jeu n'en a qu'une) */
  const langue = () => document.documentElement.lang || 'fr';
  const choisir = x => x && typeof x === 'object' ? x[langue()] || x.fr : x;
  const MOTS = { fr: ['Règles du jeu', 'Compris !'], en: ['Rules', 'Got it!'], es: ['Reglas', '¡Entendido!'], it: ['Regole', 'Capito!'], de: ['Spielregeln', 'Verstanden!'], pt: ['Regras', 'Percebi!'] };
  const mots = () => MOTS[langue()] || MOTS.fr;

  /* ----- l'apparence de la fenêtre et des boutons ----- */
  const css = document.createElement('style');
  css.textContent = `
    .rg-large{display:block;width:100%;margin:10px 0 0;min-height:48px;padding:11px 16px;border-radius:16px;border:1.5px solid rgba(233,196,106,.75);background:#13234a;color:#f6dc97;font:800 16px/1.2 system-ui,-apple-system,sans-serif;cursor:pointer}
    .rg-rond{font-weight:800}
    .rg-voile{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:rgba(3,8,20,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
    .rg-fen{width:100%;max-width:520px;max-height:86dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(180deg,#14244c,#0b1530);color:#eef2ff;border:1.5px solid rgba(233,196,106,.6);border-radius:24px;padding:20px 20px 18px;box-shadow:0 30px 80px rgba(0,0,0,.6);font:500 16px/1.5 system-ui,-apple-system,sans-serif;text-align:left}
    .rg-fen h3{margin:0 0 10px;text-align:center;font:700 24px/1.2 Cinzel,Georgia,serif;color:#f3d489}
    .rg-fen h4{margin:16px 0 4px;font-size:17px;color:#f3d489}
    .rg-fen p{margin:0 0 11px;color:inherit}.rg-fen b{color:#fff}
    .rg-fen .astuce{background:rgba(233,196,106,.13);border-radius:12px;padding:9px 12px}
    .rg-ok{display:block;width:100%;min-height:50px;margin-top:6px;border:0;border-radius:16px;background:linear-gradient(180deg,#f7dd94,#d3a03c);color:#2b1c00;font:800 17px system-ui,-apple-system,sans-serif;cursor:pointer}`;
  document.head.appendChild(css);

  /* ----- ouvrir et fermer la fenêtre ----- */
  function ouvrir(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (document.querySelector('.rg-voile')) return;
    const texte = choisir(jeu.texte);
    const v = document.createElement('div'); v.className = 'rg-voile';
    v.innerHTML = `<div class="rg-fen" role="dialog" aria-modal="true"><h3>📖 ${choisir(jeu.titre)}</h3>${texte}<button class="rg-ok">${mots()[1]}</button></div>`;
    /* on garde les gestes pour la fenêtre : le jeu derrière ne doit pas bouger */
    ['touchstart', 'touchmove', 'touchend', 'mousedown', 'pointerdown'].forEach(n => v.addEventListener(n, x => x.stopPropagation(), { passive: true }));
    v.addEventListener('click', x => { x.stopPropagation(); if (x.target === v || x.target.classList.contains('rg-ok')) v.remove(); });
    document.body.appendChild(v);
  }
  /* ----- poser les boutons : les jeux redessinent leurs écrans, on vérifie donc à chaque changement ----- */
  function poser() {
    (jeu.rond || []).forEach(s => {
      const c = document.querySelector(s); if (!c || c.parentElement.querySelector('.rg-rond')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = (c.classList.contains('pastille') ? 'pastille verre' : c.className) + ' rg-rond';
      b.textContent = '?'; b.setAttribute('aria-label', mots()[0]); b.onclick = ouvrir; c.before(b);
    });
    (jeu.large || []).forEach(s => {
      const c = document.querySelector(s); if (!c || (c.nextElementSibling && c.nextElementSibling.classList.contains('rg-large'))) return;
      if (!c.offsetParent || (jeu.unSeul && [...document.querySelectorAll('.rg-large')].some(x => x.offsetParent))) return; // caché, ou un bouton est déjà visible
      const b = document.createElement('button'); b.type = 'button'; b.className = 'rg-large';
      b.textContent = '📖 ' + mots()[0]; b.onclick = ouvrir; c.after(b);
    });
  }
  let prevu = false;
  new MutationObserver(() => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; poser(); }); } }).observe(document.body, { childList: true, subtree: true });
  poser();
})();
