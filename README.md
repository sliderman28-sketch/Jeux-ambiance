# Jeux d'ambiance

Recréations maison de jeux d'ambiance, jouables sur téléphone.
Page d'accueil : https://sliderman28-sketch.github.io/Jeux-ambiance/

## Douce Braise (`douce-braise/`)

Pour les couples, réservé aux adultes (18+). 28 expériences guidées par la voix, 5 programmes, 6 lectures et 8 jeux
(Qui de nous deux, Tu préfères, Tu me connais, Nos envies, Les dés, Confidences, Vrai ou faux, Défis).
Sur un téléphone, à deux téléphones avec un QR code, ou à distance avec un lien ; les échanges sont chiffrés avec le code.
- `donnees.js` : tous les textes ; `jeu.js` : le fonctionnement ; `images/couple.jpg` : la photo d'origine, non modifiée.
- Pour remplacer un décor : déposer une image du même nom (`canap.jpg`, `spa.jpg`…) dans `images/`.

## Jeu de piste à deux (`jeu-de-piste/`)

Une personne prépare des enveloppes, l'autre les ouvre sur son téléphone jusqu'au rendez-vous secret (un lieu, ou un appel à distance).
Les enveloppes se répartissent toutes seules entre l'envoi et le rendez-vous, sur un ou plusieurs jours, avec une pause la nuit.
Les réponses et les messages attendent l'autre dans le coffre (chiffrés) ; quand les deux pages sont ouvertes, ils passent en direct.
- `horaire.js` : le calcul des dates et les mots qui changent seuls ({quand}, {heure}…) ; `photos.js` : ses propres photos, le cadrage et le coffre ;
  `jeu.js` : l'éditeur en 4 onglets et les écrans de l'invité(e) ; `direct.js` : la liaison, le suivi, les messages ; `images/` : les photos d'origine, non modifiées.
- `coffre.sql` : à lancer une seule fois dans Supabase (SQL Editor). Il garde l'invitation et les photos, déjà chiffrées, jusqu'à ce que l'autre les ouvre.
  Sans lui, le jeu marche aussi : les photos passent en direct quand les deux pages sont ouvertes.
- L'éditeur est dans l'espace 🔞 ; la personne invitée entre avec son lien, sans mot de passe.

## 52 nuits (`52-nuits/`)

Pour les couples, dans l'espace 🔞. 30 préliminaires, 70 cartes Action (et 20 à distance), 52 soirées guidées, 49 positions, bonus.
Sur un téléphone, à deux avec un QR code, ou à distance (échanges chiffrés).
- `donnees.js` : tous les textes, accordés avec [elle|il] ; `jeu.js` : le fonctionnement ; `images/` : les photos d'origine, non modifiées.

## Coupe le bon fil (`bon-fil/`)

Le jeu de déminage de Yonel : 7 sortes de modules, 7 bombes de campagne et une bombe libre. Images d'origine non retouchées, mots du jeu en français.
- Chacun son téléphone (2 à 8) : un démineur voit la bombe, les autres n'ont que le manuel, le chrono et les erreurs. QR code dans la même pièce, lien à distance (la voix passe par un appel à côté, une petite radio écrite est incluse).
- La bombe vit sur le téléphone du démineur et n'est jamais envoyée aux experts ; elle est retrouvée si la page est rechargée.
- Sur un seul téléphone : experte Vera, manuel libre ou duo.

## Piment Pile (`piment-pile/`)

Le jeu de plis de Yonel : on parie son nombre de plis, chaque pli d'écart coûte un piment. 22 missions, 5 décors, de 2 à 8 joueurs.
- Sur un seul téléphone (humains ou ordinateur), ou chacun le sien : QR code, lien ou code, avec la même méthode que Défi 7. À distance, les choix secrets (cartes à passer, « tous en même temps », rival) se font en même temps sur chaque téléphone.

## Les Champions Barrés (`champions-barres/`)

La course de Yonel : 36 athlètes aux pouvoirs farfelus, recrutement (draft ou hasard), choix secret, 4 courses sur 2 pistes. Images d'origine non retouchées.
- Sur un seul téléphone (humains ou ordinateur), ou chacun le sien (jusqu'à 6) : QR code, lien ou code, avec la même méthode que Défi 7. À distance, le choix secret se fait en même temps sur chaque téléphone.

## Défi 7 (`defi-7/`)

Le jeu de cartes de Yonel : on retourne des cartes, un doublon fait tout perdre, 7 nombres différents rapportent 15 points de bonus. 5 décors, images d'origine non retouchées.
- Sur un seul téléphone (humains ou ordinateur), ou chacun le sien (jusqu'à 6) : QR code à scanner autour de la table, lien ou code à distance.
- Tous les téléphones rejouent la même partie (hasard « à graine » + liste des décisions tenue par l'hôte). Un joueur, ou l'hôte, qui recharge sa page reprend la partie où elle en était.

## Le Grand Camembert (`grand-camembert/`)

Le quiz de Yonel : un dé lance le gros camembert, la part désignée se soulève, et une bonne réponse gagne la part. 360 questions adultes et 180 questions enfants, 6 décors, images d'origine non retouchées.
- Sur un téléphone (humains ou ordinateur) ou à distance (jusqu'à 4, robots possibles) : hasard « à graine » et décisions numérotées par l'hôte, comme le Jeu de dada.
- Un joueur qui recharge sa page revient tout seul dans la partie ; l'hôte peut remplacer un absent par un robot.

## Pareil Pareil (`pareil-pareil/`)

La version en ligne (chacun sur son téléphone) du jeu « un seul téléphone » : mêmes règles, mêmes cartes, même look jaune, noir et blanc avec le mouton cartoon.

- `cartes.js` : les 5 paquets (Tout public, Entre potes, Culture pop, Jurons & expressions, Absurde) et les cartes Flash.
- `sons.js` : les vrais sons enregistrés (bêlement, applaudissements, fanfare de victoire).
- `moteur.js` : les équipes de deux sont tirées au sort (une équipe de 3 si le nombre est impair ; tous ensemble à 2 ou 3). Le compte « 1, 2, 3… MOUTON ! » est synchronisé sur tous les téléphones. Un même mot met 1 point en jeu, et l’équipe choisit entre encaisser et tenter une autre carte ; une erreur fait perdre les points du tour. Une carte Flash (1 chance sur 6) enchaîne 4 thèmes et rapporte 2 points. La partie se joue en 5, 7 ou 10 points, en répondant à voix haute (même pièce) ou par écrit en secret (à distance, avec validation automatique si c’est identique).
- `index.html` : les pastilles de score, le bandeau de l’équipe, le compte à 3 en plein écran, les cartes perso de l’hôte, les confettis et l’écran de victoire avec la revanche.

## Invasion galactique (`invasion-galactique/`)

Un jeu de tir spatial avec son propre nom, ses propres envahisseurs et des graphismes modernes. Les ennemis sont dessinés en dégradés et en néons : une méduse aux tentacules qui ondulent, un œil-sonde qui suit le vaisseau du regard, un drone-crabe aux pattes articulées et une soucoupe aux lumières qui tournent. Le fond montre une nébuleuse, des étoiles qui défilent sur 3 couches et une planète à l’horizon. On y trouve aussi des lasers lumineux, des bombes de plasma, des explosions avec étincelles et onde de choc, l’écran qui tremble quand on est touché, des boucliers d’énergie et un vaisseau avec la flamme du réacteur. Pour jouer, on garde le doigt sur l’écran : le vaisseau le suit et tire tout seul. Il y a aussi des bonus, des vagues de plus en plus dures, 3 difficultés et un record.

## Blocs tombants (`blocs-tombants/`)

Un jeu d’empilement de pièces avec son propre nom et son propre look (des blocs en gelée lumineuse). On a 7 pièces mélangées par « sac », la rotation avec un petit décalage contre les murs, une pièce fantôme, une réserve, 3 pièces suivantes et un court délai avant que la pièce se fige. Le score augmente avec les combos, et le jeu accélère toutes les 10 lignes. Deux modes : Marathon et Sprint 40 lignes. On joue avec des gestes sur le plateau, des boutons à répétition ou le clavier ; le jeu se met en pause tout seul et garde les records.

## Le mot du jour (`mot-du-jour/`)

- `mots.js` : 1 750 mots courants à deviner, choisis parmi les mots français les plus fréquents (5, 6 ou 7 lettres). Pour accepter les essais, environ 45 000 mots viennent du dictionnaire libre « an-array-of-french-words », pluriels et conjugaisons compris. Les mots sont sans accents.
- `index.html` : 6 essais avec les couleurs 🟩🟨⬛ (les lettres doubles sont bien gérées), un clavier AZERTY coloré et des animations de retournement. Le mot du jour est le même pour tout le monde (minuit, heure de Paris) ; on peut aussi enchaîner des parties libres. Il y a l’option « première lettre donnée » à la Motus, les statistiques avec la série en cours, le partage du résultat en émojis et un thème clair ou sombre.

## Mots interdits (`mots-interdits/`)

- `cartes.js` : 317 cartes originales (un mot à faire deviner et 5 mots interdits).
- `moteur.js` : l’orateur voit la carte et fait deviner son équipe pendant que le sablier tourne (45 s, 1 min ou 1 min 30). L’équipe adverse voit la même carte et peut buzzer. On choisit le nombre de « passe », si un buzz coûte un point, et combien de fois chacun fait deviner. À partir de 4 joueurs on joue en deux équipes, sinon chacun pour soi : celui qui trouve et l’orateur marquent alors tous les deux.
- `index.html` : chacun joue sur son téléphone. Selon son rôle, on voit soit la carte avec les boutons Trouvé et Passe, soit la carte et le gros BUZZER, soit seulement l’invitation à deviner. Le sablier défile en couleur, et chaque tour se termine par un bilan.

## Jeu de l’oie (`jeu-oie/`)

- `moteur.js` : les règles traditionnelles. Les oies font rejouer la même distance, le pont mène à 12, l’hôtellerie fait passer 2 tours, le puits et la prison retiennent jusqu’à ce qu’un autre joueur arrive, le labyrinthe renvoie à 30 et la mort au départ. Le premier lancer 6+3 envoie en 26, et 5+4 en 53. Il faut arriver pile sur la 63, sinon on recule d’autant. Celui qui tombe sur une case occupée échange sa place avec l’autre pion (selon le réglage). On joue avec 1 ou 2 dés.
- `index.html` : le plateau est une vraie spirale dessinée sur parchemin, avec des cases colorées et illustrées, qui finit au centre sur le jardin de l’oie. Le jeton glisse case par case en sautillant, les dés roulent et un message explique chaque case spéciale. On joue de 2 à 6, en ligne ou avec des robots.

## Reversi (`reversi/`)

- `moteur.js` : la règle du Reversi (le même jeu qu’Othello, sous son nom libre). Le joueur qui ne peut pas jouer passe, et la partie s’arrête quand plus personne ne peut poser. Plateaux 6×6, 8×8 ou 10×10, et variante « qui perd gagne ». L’ordinateur utilise une recherche alpha-bêta qui tient compte de la valeur des cases (les coins avant tout) et du nombre de coups possibles, en 3 niveaux.
- `index.html` : les coups possibles sont montrés (on peut les masquer) et les pions se retournent en animation. On joue contre l’ordinateur, à deux sur un téléphone ou en ligne.

## Code Secret (`code-secret/`)

Le jeu de déduction des couleurs : retrouve le code caché sous le cache du plateau. Après chaque essai, une fiche noire indique une bonne couleur bien placée, une fiche blanche une bonne couleur mal placée. Variantes Facile, Classique et Super, seul contre le téléphone ou à deux sur le même téléphone.

## Dominos (`dominos/`)

- `moteur.js` : jeu double-six (28 dominos) ou double-neuf (55). Quand on ne peut pas jouer, on pioche ou on passe (variante bloc). Celui qui a le plus gros double commence. Le gagnant d’une manche marque les points restés chez les autres ; si le jeu est bloqué, c’est la plus petite main qui gagne. La partie se joue en 50, 100 ou 150 points. Les robots jouent les gros dominos tout en gardant de quoi rejouer.
- `index.html` : la chaîne s’affiche en serpent sur un tapis vert et les dominos jouables sont entourés. On choisit le bout quand les deux sont possibles. On joue de 2 à 6, en ligne ou contre des robots.

## Rami (`rami/`)

- `moteur.js` : Rami 51 à la française, avec 2 jeux de cartes et 4 jokers, 13 cartes chacun. On pioche ou on prend la défausse (la carte prise doit être posée dans le tour). Les combinaisons sont des suites (A-2-3 ou D-R-A) et des séries de couleurs différentes. Pour ouvrir, il faut 51 points, 30 points ou rien selon le réglage. Ensuite on peut compléter toutes les combinaisons de la table et récupérer un joker en posant la vraie carte. En fin de manche, chacun paie les cartes restées en main, et le rami sec double les points. On choisit 1 joker par combinaison ou autant qu’on veut, et une partie aux points ou en nombre de manches. Les robots cherchent la meilleure façon de poser leurs cartes.
- `index.html` : on touche ses cartes pour les choisir, et le jeu dit tout de suite si elles forment une suite ou une série. On touche une combinaison de la table pour la compléter. La main se trie par couleur ou par valeur, et un récapitulatif de fin de manche montre les cartes de chacun. On joue de 2 à 6, en ligne ou contre des robots.

## 2048 (`2048/`)

On fait glisser les tuiles du doigt (ou avec les flèches du clavier), avec des animations de glissement et de fusion. Le plateau va de 3×3 à 6×6. Le bouton « annuler » peut être illimité, limité à un coup ou désactivé. Le jeu garde un record par taille, propose un thème sombre et reprend la partie en cours ; après 2048, on peut continuer.

## Démineur (`demineur/`)

Trois niveaux classiques (9×9 avec 10 mines, 16×16 avec 40, 16×30 avec 99) plus une grille sur mesure. Les mines sont posées après le premier toucher, jamais sur cette case ni autour, si bien qu’on démarre toujours sur une ouverture. Un appui long (ou le mode 🚩) pose un drapeau, et toucher un chiffre découvre ses autres voisines. On peut aussi agrandir la grille, demander une case sûre et retrouver ses records par niveau.

## Sudoku (`sudoku/`)

Les grilles sont créées à la demande : le jeu tire une solution au hasard, puis retire des chiffres tant que la grille garde une seule solution, ce que vérifie un solveur. Trois grilles au choix (classique 9×9, mini 6×6, Sudoku X avec les diagonales) et 4 niveaux. On peut prendre des notes (un appui long les remplit automatiquement), demander un indice, annuler, voir ses erreurs, mettre en pause et passer au thème sombre. Le jeu garde les statistiques et les records, et la grille en cours est conservée.

## Solitaire (`solitaire/`)

Klondike (pioche de 1 ou 3 cartes), FreeCell et Spider (1, 2 ou 4 couleurs), le tout dans un seul fichier `index.html`. Quand on touche une carte, elle va à la meilleure place possible. On peut annuler sans limite, demander un indice et tout ranger d’un coup. Le jeu compte le temps et les coups, garde les statistiques et les records de chaque jeu, et reprend la partie en cours quand on revient.

## Échecs (`echecs/`)

- `moteur.js` contient toutes les règles officielles : roque (aussi aux échecs 960), prise en passant, promotion, échec et mat, pat, triple répétition, règle des 50 coups, matériel insuffisant, et la pendule avec incrément. Le générateur de coups est vérifié par des tests « perft » sur des positions de référence. L'ordinateur réfléchit de plus en plus loin, avec un temps de réflexion limité (3 niveaux).
- `index.html` : on touche une pièce puis la case d'arrivée, et on choisit la pièce de promotion. On joue contre l'ordinateur, à deux ou en ligne ; en ligne, l'échiquier est retourné pour les noirs. L'écran montre la notation française, les pièces prises et la pendule.

## Dames (`dames/`)

- `moteur.js` : 4 variantes (internationales 10 × 10, anglaises, brésiliennes, petit damier), prises obligatoires et rafles, prise majoritaire, dames volantes ou non, promotion, nulle après 25 coups de dames sans prise ; l'ordinateur (recherche minimax, 3 niveaux).
- `index.html` : toucher le pion puis chaque case d'arrivée ; à deux, contre l'ordinateur ou en ligne (damier retourné pour les noirs), abandon.

## Menteur aux dés (`menteur-des/`)

Jeu de dés de bluff traditionnel : dés cachés, enchères sur toute la table, 1 jokers (règle de la moitié et du double plus un), « Menteur ! », « Pile ! » (récupérer un dé), palifico ; robots qui estiment les probabilités.

## Quiz géant (`quiz-geant/`)

- `questions.js` : 203 questions à 4 réponses en 9 thèmes (géographie, histoire, sciences, nature, sport, arts et lettres, cuisine, langue française, divers).
- `moteur.js` : questions mélangées, chrono géré par l'hôte, points (500 + rapidité + série), classement toutes les 5 questions, robots à 3 niveaux.

## Sur la même onde (`meme-onde/`)

Jeu original inspiré des jeux d'échelles : 100 échelles (Froid ↔ Chaud…), cible secrète vue seulement par le médium, indice, aiguilles déplacées au doigt sur un cadran, points 4/3/2 selon la distance ; chacun pour soi ou tous ensemble (moyenne des aiguilles).

## Un Seul Indice (`un-seul-indice/`)

Jeu coopératif original inspiré des jeux d'indices : 13 cartes de 5 mots (mots partagés avec Dessine et devine), indices secrets, annulation automatique des indices identiques (pluriel, féminin) ou trop proches du mot, vérification à la main, une seule réponse, perte de la carte suivante en cas d'erreur.

## La Sixième Carte (`sixieme-carte/`)

La version de Yonel : 104 cartes à têtes de bœuf, 4 rangées, choix secret simultané ; celui qui pose la 6ᵉ carte ramasse. 5 décors photo (images d'origine non retouchées), 3 niveaux d'ordinateur, fin à 66 ou 30 têtes ou en manches fixes, variante pro.
- Sur un seul téléphone (humains ou ordinateur), ou chacun le sien (jusqu'à 10) : QR code, lien ou code, avec la même méthode que Défi 7.
- L'ancienne version reste disponible dans `sixieme-carte-classique/` (hors page d'accueil).

## Tarot (`tarot/`)

- `moteur.js` : 78 cartes, 3 à 5 joueurs (appel au roi à 5), enchères (Petite, Garde, Garde sans, Garde contre), chien et écart (ni roi ni bout), fournir/couper/monter, Excuse, petit au bout, poignées automatiques, points selon les bouts, répartition des scores ; robots.
- `index.html` : la table, les enchères, l'écart, le tableau des scores, parties de 5 à 20 donnes.

## Bataille navale (`bataille-navale/`)

- `moteur.js` : flottes (10 × 10 : 5 bateaux ; 8 × 8 : 4), placement vérifié (bateaux collés ou non), tirs, coulé, variantes « on rejoue quand on touche » et salve ; l'ordinateur en 3 niveaux (hasard, chasse et visée, carte des probabilités).
- `index.html` : placement à la main ou au hasard, la grille ennemie et la mienne, en ligne à deux ou contre l'ordinateur. Les bateaux adverses restent secrets jusqu'à ce qu'ils soient coulés.

## Dessine et devine (`dessine-devine/`)

- `mots.js` : plus de 500 mots en 3 niveaux. `moteur.js` : tours, choix parmi 3 mots, réponses (sans tenir compte des accents), « presque ! », lettres dévoilées, points selon la rapidité.
- `index.html` : le dessin est envoyé en direct (points toutes les 70 ms, et le dessin complet renvoyé régulièrement par l'hôte) ; palette, tailles, gomme, annuler, tout effacer.

## Belote & Coinche (`belote/`)

- `moteur.js` : 32 cartes, atout, obligation de fournir, couper et monter (sauf partenaire maître), belote-rebelote, annonces (tierce à carré), dix de der, capot ; belote classique (prise au 1er ou 2ᵉ tour, « dedans ») et coinche (contrats 80 à 160 ou capot, coinche ×2, surcoinche ×4) ; robots.
- `index.html` : la table (4 places, les robots complètent), partie en 501, 1000 ou 2000 points, en ligne ou contre les robots.

## Les Trois Petits Cochons (`trois-cochons/`)

Casse-tête original d’après le conte : sur un pré de 4 × 4, poser les 3 maisons (paille en ligne, bois en coin, briques en carré) pour abriter tous les cochons sans couvrir un loup ni un arbre. La nuit, paille et bois ne doivent pas toucher un loup.
- `defis.js` : 125 défis fabriqués par un programme qui vérifie que chacun a une seule solution (5 niveaux de 25).
- `index.html` : le jeu (toucher une maison, toucher le pré, tourner), indices, étoiles et progression gardées sur le téléphone.

## Quatre à la Suite (`quatre-suite/`)

Le jeu des 4 jetons alignés (version originale inspirée des jeux de grille verticale).
- `moteur.js` : règles des 5 variantes (Classique 7×6, Pop Out, 5 à la suite 9×7, Grande grille 8×7, Jetons magiques) et l'ordinateur (recherche minimax avec élagage, 3 niveaux).
- `index.html` : à deux sur le même téléphone, contre l'ordinateur ou en ligne à deux ; 5 jeux de couleurs ; parties en 1, 2 ou 3 manches gagnantes.

## La Grande Route (`grande-route/`)

Jeu de cartes de course (version originale inspirée des jeux de bornes) : 106 cartes — kilomètres, attaques, parades et bottes.
- `moteur.js` : règles complètes (feu vert, limite de vitesse, 2 cartes 200 maximum, arrivée pile, bottes qui font rejouer, coup fourré automatique, allonge de 700 à 1000, équipes à 4 ou 6, score de manche avec tous les bonus) et robots.
- `themes.js` : 4 décors (Classique, Rétro 1960, Rallye moto, Course spatiale).
- `index.html` : variantes toutes prêtes (Classique, Rapide, Facile/enfants, Marathon) ou réglages à la carte ; en ligne de 2 à 6 ou contre des robots. Chaque joueur ne reçoit que sa main.

## Mystère au Manoir (`mystere-manoir/`)

Jeu d’enquête (version originale inspirée des jeux de déduction) : un suspect, une arme et une pièce sont cachés dans l’enveloppe ; on se déplace, on fait des hypothèses et les autres montrent en secret une carte qui les contredit.
- `editions.js` : 9 éditions avec des noms inventés (Le Manoir, Croisière fatale, L’Express de minuit, Studio de cinéma, Château maudit, Station spatiale, Nuit d’Halloween, Mystère de Noël, Junior · Le gâteau disparu).
- `moteur.js` : les règles, et le raisonnement des robots détectives (3 niveaux) qui sert aussi au carnet automatique.
- `index.html` : plateau de 9 pièces avec passages secrets, dés en 3D (ceux du Yams), carnet de détective, variante rapide sans dés, en ligne (2 à 6) ou contre des robots. Chaque joueur ne reçoit que ses propres cartes.

## Jeu de dada (`jeu-de-dada/`)

La version de Yonel des petits chevaux : 6 hippodromes photoréalistes (Longchamp, Auteuil, Vincennes, désert, western, Deauville), chevaux et jockeys dessinés, dé 3D, caméra qui suit les chevaux, captures, barrages et cases refuges.
- Sur un téléphone (humains ou IA) ou à distance, chacun sur son téléphone (jusqu'à 4, robots possibles), avec la même méthode que le Jeu de l'oie et Empire Immo : hasard « à graine » et décisions numérotées par l'hôte.
- L'ancien Ludo reste disponible dans `ludo-en-ligne/`.

## Empire Immo (`empire-immo/`)
La version de Yonel : plateau photoréaliste à 40 cases avec bâtiments dessinés, 6 univers (Paris, pirates, jungle, course, galaxie, champignons), dés 3D, caméra qui suit les pions, titres de propriété, cartes Chance et Caisse commune, maisons et hôtels, prison, faillite.
- Sur un téléphone (entre humains ou contre l'IA) ou à distance, chacun sur son téléphone (jusqu'à 4, robots possibles).
- À distance : tous les téléphones font tourner la même partie avec un hasard « à graine » ; seules les décisions des joueurs (lancer, acheter, construire…) circulent, numérotées par l'hôte. Un joueur qui revient récupère la partie ; l'hôte peut confier un absent à un robot.
- L'ancienne version (12 éditions, enchères, hypothèques…) reste disponible dans `empire-immo-classique/`.

## Loto (`loto-en-ligne/`)
Le loto traditionnel des salles des fêtes, en ligne (jusqu'à 30 joueurs) ou seul contre des robots.
- Cartons de 3 lignes × 9 colonnes, 5 numéros par ligne, une colonne par dizaine (1 à 90), 1 à 4 cartons par joueur.
- Le meneur tire les boules automatiquement (4, 6 ou 10 s) ou à la main ; une voix annonce les numéros avec quelques surnoms traditionnels.
- Les pions se posent tout seuls ; le meneur détecte la Quine, la Double quine puis le Carton plein (gains partagés si plusieurs gagnants sur la même boule) ; indication « en attente » quand il manque un numéro.

## Casino Étoile (`casino/`)
Casino solo avec des **jetons virtuels uniquement** (1 000 au départ, +500 par jour, recharge gratuite si on n'en a plus ; rien ne s'achète ni ne se gagne en vrai).
- `commun.js` : banque de jetons gardée dans le téléphone, cartes en SVG, jetons, sons, annonces.
- `jeux/pokerligne.js` : **Poker entre amis**, Texas Hold'em en ligne de 2 à 6 joueurs (même connexion Supabase que les autres jeux, canal `pokerligne-CODE`), robots pour compléter, robot de remplacement si un joueur décroche, temps de réflexion réglable ; chacun s'assoit avec une cave prise dans sa banque de jetons virtuels et la récupère en partant.
- `jeux/strippoker.js` : **Strip poker** en version drôle et sans nudité : poker fermé à 5 cartes contre 1 à 3 robots ; la plus faible main perd un accessoire (chapeau, lunettes, écharpe, chaussures, veste, t-shirt), la plus forte en récupère un, on peut doubler l'enjeu ; tout le monde garde son maillot de bain, et celui qui devrait l'enlever est éliminé.
- `jeux/` : Blackjack (sabot de 6 jeux, 3:2, doubler, séparer, assurance), Roulette européenne (la partage), Machine à sous (5×3, 10 lignes, joker, tours gratuits, ~95 % de retour mesuré par simulation), Texas Hold'em contre 3 ou 5 robots (pots séparés, robots qui estiment leurs chances par simulation), Vidéo poker Jacks or Better 9/6, Craps (passe, ne passe pas, cote, places, champ), Baccarat (règles officielles de la 3e carte).

## Mots fléchés & croisés (`fleches-croises/`)
Jeu solo de grilles à thème, fabriquées automatiquement à partir de listes de mots et de définitions.
- `generateur.js` : pose les mots en les croisant dans une grille qui tient sur un téléphone ; en mots fléchés, la case avant chaque mot reçoit sa définition (une ou deux par case) ; en mots croisés, les mots sont numérotés.
- `contenu.js` : mots courts ajoutés aux 18 thèmes de Mots coupés (`../mots-coupes-en-ligne/mots.js`), et 8 thèmes en images pour les enfants (emoji + mot lu à voix haute).
- 6 grilles par thème et par mode, une grille du jour, aides (lettre, mot, vérification, correction en direct), étoiles, progression gardée dans le téléphone, autocollants à collectionner pour les enfants.

## Lettres en Croix (`croix-en-ligne/`)
Jeu de lettres sur un plateau de 15 × 15, de 2 à 4 joueurs en ligne ou contre 1 à 3 robots (facile, moyen, fort).
- `moteur.js` : sacs de lettres de 6 langues (quantités et points calculés d'après la fréquence des lettres), cases bonus propres au jeu, vérification des coups et des points, recherche de tous les coups possibles pour les robots.
- Dictionnaires partagés avec Grille de Lettres (`../lettres-en-ligne/mots/`), complétés par les mots de 2 lettres.
- 7 lettres posées d'un coup = +50 ; échange, passe, minuteur par tour en option ; à la fin, les lettres restantes sont retirées des scores.

## Mots coupés (`mots-coupes-en-ligne/`)
Jeu de mots : chaque grille cache 7 mots coupés en morceaux de 2 à 4 lettres ; on les recolle grâce aux définitions.
- `mots.js` : 18 thèmes, 220 mots avec des définitions écrites pour le jeu.
- Solo : des niveaux de plus en plus difficiles (étoiles selon les indices) et une grille du jour identique pour tout le monde.
- Défi en ligne : de 2 à 12 joueurs (ou robots), mêmes grilles pour tous, 10 points par mot, 5 de bonus par grille, −2 par indice.

## Ludo (`ludo-en-ligne/`)
Le jeu de plateau classique en croix, de 2 à 4 joueurs en ligne ou contre des robots (à 2, les couleurs se font face).
- Plateau dessiné en SVG (15 × 15 cases), pions qui avancent case par case, dé en 3D (CSS) qu'on touche pour lancer.
- Règles : un 6 pour sortir, on rejoue sur un 6, prise d'un pion adverse hors des cases étoilées, arrivée au centre au nombre exact.
- Options : rejouer après une prise ou une arrivée, trois 6 de suite = tour perdu, départ rapide (un pion déjà sorti), jouer jusqu'au bout (classement complet).

## 421 (`421-en-ligne/`)
Le jeu de dés des bars, de 2 à 8 joueurs en ligne ou contre des robots, avec les dés 3D du Yams (`../yams-en-ligne/des3d.js`, réglé sur 3 dés).
- La charge (21 jetons au pot, un lancer chacun) puis la décharge (jusqu'à 3 lancers, le premier fixe le maximum).
- Combinaisons : 421 (10), trois as (7), fiches et brelans (valeur du dé), suites (2), points (1), nénette (2-2-1, 2 jetons). Barrage en cas d'égalité pour le plus mauvais.

## Agents Secrets (`agents-en-ligne/`)
Jeu de mots en deux équipes (Rouge contre Bleue), de 4 à 12 joueurs en ligne. Le chef espion voit la carte secrète et donne un indice d'un mot et un nombre ; ses agents touchent les mots de la grille.
- Paquets de mots Classique et Enfants (`mots.js`, écrits en français et en anglais ; les autres langues sont traduites automatiquement au début de la partie).
- Chrono par tour (facultatif), essai bonus, chefs qui tournent d'une mission à l'autre, illustrations des agents, passants et assassin dessinées en SVG.

## Grille de Lettres (`lettres-en-ligne/`)
Jeu de mots avec des dés de lettres en 3D (grille 4×4 ou 5×5), seul ou de 2 à 10 joueurs en ligne, avec des robots.
- On glisse le doigt sur des lettres voisines (diagonales comprises) ; chaque téléphone vérifie les mots tout de suite.
- Dictionnaires dans `mots/` (fr, en, es, it, de, pt), issus des listes libres « an-array-of-…-words » (licence MIT), sans accents, compressés (chaque ligne reprend le début du mot précédent).
- Chaque grille est tirée parmi plusieurs pour être riche en mots ; à la fin, la liste des meilleurs mots possibles.

## Trou du Cul (`trouducul-en-ligne/`)
Le jeu de cartes du Président (aussi appelé Trou du Cul), de 3 à 8 joueurs en ligne, avec des robots. Jeu de 52 cartes dessiné en SVG dans `cartes.js`.
- Titres à chaque manche (Président, Vice-Président, Citoyen, Vice-Trou du Cul, Trou du Cul) et échange de cartes au début de la manche suivante.
- Règles maison : « … ou rien », le 2 coupe, révolution, interdit de finir sur un 2, qui passe ne rejoue plus.
- Classement général en points, 6 langues.

## Yams 3D (`yams-en-ligne/`)
Yams avec de vrais dés en 3D (three.js, réduit dans `lib/trois.js`), seul ou de 2 à 8 joueurs en ligne, avec des robots.
- Touchez un dé pour le garder ; secouez le téléphone pour lancer (option).
- Versions : Classique (13 cases) ou 3 colonnes (↓ descendante, libre, ↑ montante).
- Couleur des dés au choix pour chaque joueur, record solo, 6 langues.

## Couleurs Folles en ligne (`couleurs-en-ligne/`)
Jeu de cartes de défausse de 2 à 10 joueurs, chacun sur son téléphone, avec des robots pour compléter la table. Cartes dessinées en SVG dans `cartes.js`.
- 4 versions : Classique (108 cartes), Recto-Verso (cartes Jour/Nuit, carte Retourne), Tout Joker, Sans Pitié (+6, +10, roulette, élimination à 25 cartes).
- Règles maison : cumul des +, 7-0, intercepter, piocher jusqu'à pouvoir jouer, contester les Jokers +.
- Partie en 1 manche, 200 ou 500 points. Bouton « Dernière ! » et « Contre ! ». 6 langues.

## Les Infiltrés en ligne (`infiltres-en-ligne/`)
Jeu de mots et de bluff, de 3 à 20 joueurs, chacun sur son téléphone. Les Civils ont tous le même mot secret, les Infiltrés un mot proche (sans le savoir), et l'Ombre n'a aucun mot. À chaque tour, chacun donne un indice (à voix haute ou par écrit), puis tout le monde vote pour éliminer un suspect. Si l'Ombre est éliminée, elle peut encore gagner en devinant le mot des Civils.
- 3 paquets : Classique, Cuisine, Enfants (les paires sont dans `mots.js` ; pour en ajouter, ajoutez une ligne « mot | mot »).
- 6 langues, mots traduits automatiquement.

## Korvath (`korvath/`)

Duel spatial de construction de deck : 5 factions, 54 cartes, une campagne de 8 batailles avec étoiles et arsenal,
des duels contre un robot (3 niveaux), ou à deux sur un ou deux téléphones.

- `cartes.js` : les cartes, les factions, les chapitres et l'arsenal. C'est ici qu'on change une valeur ou un texte.
- `regles.js` : les règles et les robots. Aucun affichage.
- `jeu.js` : les menus, le duel, les animations, la progression et les téléphones reliés.
- `reseau.js` : la connexion entre téléphones (messages chiffrés, QR code).
- `images/` : les planches d'origine, sans recompression.

## Au bout du fil (`bout-du-fil/`)

Jeu de rôles secrets : Amis, Complices et Diva cherchent 4 clés dans une maison, guidés par une voix au téléphone.
Seul contre 3 à 9 robots, ou entre amis (4 à 10, robots en renfort), sur un ou plusieurs téléphones.

- `moteur.js` : les pièces, les rôles, les règles, les déductions et les robots. Aucun affichage.
- `jeu.js` : le menu, les appels, les votes, les codes secrets, le dossier et les téléphones reliés.
- `reseau.js` : la connexion entre téléphones (messages chiffrés, QR code). Les rôles et les codes ne partent jamais chez les autres.
- `images/` : les trois images d'origine (suspects, téléphone, plan).

## Tête-Bêche (`tete-beche/`)

Jeu de cartes à deux valeurs : on pose des séries, on bat celles des autres, et toute carte reprise revient retournée.
Contre 1 à 4 robots (3 niveaux), ou entre amis (2 à 5, sur un ou plusieurs téléphones). À deux, chacun a deux zones.

- `moteur.js` : le paquet de 40 cartes, les règles et les robots. Aucun affichage.
- `jeu.js` : le menu, la table, le choix du coup, le demi-tour animé, les scores et les téléphones reliés.
- `reseau.js` : la connexion entre téléphones (messages chiffrés, QR code).

## Dans mon dos ! (`dans-mon-dos/`)

Jeu de déduction : chacun voit les 5 numéros des autres, jamais les siens. Un indice par tour, puis on annonce sa série.
Contre 1 à 3 robots, entre amis (2 à 4, sur un ou plusieurs téléphones), défi du jour et énigmes à solution unique.

- `moteur.js` : les 60 tuiles, les règles, les robots, le défi du jour et les énigmes. Aucun affichage.
- `jeu.js` : le menu, la table, la feuille de notes, les scores et les téléphones reliés.
- `reseau.js` : la connexion entre téléphones (messages chiffrés, QR code).

## Bingomots (`bingomots/`)

Le bingo des mots : 3 thèmes, un défi, 18 mots à écrire, et on coche ceux que les autres ont aussi.
Contre 2 à 7 robots, ou entre amis (jusqu'à 8), sur un ou plusieurs téléphones.

- `mots.js` : les 75 thèmes, les défis et la comparaison des mots (pluriel, accents, fautes de frappe).
  Pour ajouter un thème, copier une ligne : `nom|dessin|16 réponses séparées par des virgules`.
- `moteur.js` : les règles, les bonus et les robots. Aucun affichage.
- `jeu.js` : le menu, la grille, le chrono, le clavier, les scores et les téléphones reliés.
- `reseau.js` : la connexion entre téléphones (messages chiffrés, QR code).

## Rusé Renard (`ruse-renard/`)

Jeu de dés : six dés de couleur, une feuille à cinq zones, des bonus qui s'enchaînent et des renards.
Solo (6 manches), défi contre 1 à 3 robots (3 niveaux), ou 2 à 4 joueurs sur un ou plusieurs téléphones.

- `regles.js` : les règles, le calcul des scores et les robots. Aucun affichage.
- `jeu.js` : le menu, la feuille, les dés, les animations, les scores et les téléphones reliés.
- `reseau.js` : la connexion entre téléphones (messages chiffrés, QR code).
- `images/` : les images d'origine, sans recompression.

La partie est enregistrée sous forme de journal (la liste des choix). On peut ainsi la reprendre,
annuler un choix, ou la rejouer à l'identique sur chaque téléphone.

## Au Plus Près (`au-plus-pres/`)

Quiz d'estimation : toutes les réponses sont des nombres, la plus proche gagne la médaille du thème. 540 questions, 9 thèmes, duel d'équipes (une ardoise par téléphone possible), robots, mode cible en solo.

- `questions.js` : les questions et les thèmes ; `jeu.js` : les règles, les écrans, l'ardoise, l'écran des invités ; `reseau.js` : la liaison chiffrée entre téléphones.
- `index.html` : la mise en page. Toutes les tailles dépendent d'une seule unité, `--e`, calculée d'après l'écran.
- `polices/` : polices libres (licence OFL).

## On se connaît ? (`on-se-connait/`)

Deux jeux de questions, chacun dans sa zone, avec une grande carte qu'on retourne du pouce.

- Zone 1, « Qui me connaît ? » : on devine les réponses des autres (300 questions, 2 à 10 joueurs).
- Zone 2, « On se raconte » : 480 questions pour parler et 120 activités à vivre.
- `donnees.js` : les questions et les activités ; `carte.js` : la carte et le geste du pouce ; `reseau.js` : la liaison chiffrée entre téléphones ; `jeu.js` : les deux jeux, les scores, les règles.
- `polices/` : la police Bricolage Grotesque (licence libre OFL).

## Mix Mystère (`mix-mystere/`)

Quiz musical : on écoute un extrait et on cherche le mot caché qui relie la chanson au thème. 28 thèmes, 196 chansons, 10 modes (équipes, chacun pour soi, coopératif, solo, bande-son, mime…).

- `donnees.js` : les chansons, les cartes Situation et les adresses des extraits.
- `platine.js` : le vinyle, le son et le scratch.
- `reseau.js` : la liaison chiffrée entre les téléphones (QR code, buzzers, son à distance).
- `jeu.js` : les modes, les scores, l'écran des invités, les thèmes créés par les joueurs et les règles.

## Blind test en ligne (`blindtest-en-ligne/`)

De 2 à 12 joueurs, chacun sur son téléphone. Extraits officiels de 30 s via l'API publique de Deezer (Apple Music en secours),
sur le téléphone du créateur ou sur tous les téléphones (jeu à distance). On buzze, la musique s'arrête, on a 15 s pour écrire
l'artiste et/ou le titre (1 point chacun, petites fautes acceptées ; le créateur peut valider à la main). Une erreur = plus de buzz sur ce morceau.
Playlists : 9 thèmes (`morceaux.js`, une ligne = « Artiste | Titre »), grand mix, top du moment Deezer, une playlist Deezer publique,
ou une playlist Spotify : connexion PKCE avec un Client ID créé une fois sur developer.spotify.com (le propriétaire doit avoir Premium,
5 comptes maximum). Avec Premium, le morceau entier peut être joué par l'appli Spotify, pilotée par le jeu.

## Mahjong solitaire (`mahjong/`)

Jeu en solo. Les 42 tuiles différentes (caractères, cercles, bambous, vents, dragons, fleurs, saisons) sont dessinées
en SVG dans `tuiles.js`. Quatre dispositions : Tortue (144 tuiles, la classique), Pyramide (120), Tour (106), Petit jardin (56).
Chaque partie est fabriquée en retirant des paires libres d'un plateau plein : elle a donc toujours une solution.
Indice, annulation, mélange (qui garde une solution), zoom (bouton loupe ou deux doigts), chrono, record par disposition,
4 fonds d'écran illustrés (Crépuscule, Jade, Nuit, Sakura), partie sauvegardée. En portrait, la Tortue se met debout.

## Time's Up en ligne (`timesup-en-ligne/`)

En équipes (2 à 4), chacun sur son téléphone. Les mêmes cartes servent pour toutes les manches :
1. décrire librement (interdit de passer), 2. un seul mot, 3. mime et bruitages. Seul le joueur qui fait deviner
voit la carte ; les autres voient le chrono (30 s, réglable) et le compteur. Quatre boîtes, avec des listes écrites pour ce jeu
(`cartes.js`) : Party (célébrités, personnages, lieux, œuvres), Family (objets, animaux, métiers), Kids (images, 2 manches)
et Academy (savants, artistes, monuments, histoire). Cartes traduites automatiquement dans la langue de chaque téléphone.

## Skyjo en ligne (`skyjo-en-ligne/`)

De 2 à 8 joueurs, chacun sur son téléphone. Le créateur garde le paquet de 150 cartes (−2 à 12) et n'envoie aux
téléphones que les cartes visibles. Chacun retourne 2 cartes au début ; à son tour, on pioche ou on prend la défausse,
on échange avec une de ses 12 cartes, ou on jette la carte piochée et on retourne une carte cachée. Les colonnes de
3 cartes identiques sont éliminées. Quand un joueur a tout retourné, les autres jouent un dernier tour ; ses points
sont doublés s'il n'a pas le plus petit score. Partie en 100 points (réglable : 50, 100, 150, 200).

## Loup-Garou pour une Nuit en ligne (`loup-garou-en-ligne/`)

De 3 à 10 joueurs, chacun sur son téléphone ; le téléphone du créateur fait le narrateur (voix de synthèse),
ou tous les téléphones si l'on joue à distance. Le créateur choisit les cartes (joueurs + 3, composition conseillée
automatique), chacun découvre sa carte en la retournant, puis la nuit se déroule toute seule, rôle par rôle :
Doppelgänger, Loups-garous, Sbire, Francs-maçons, Voyante, Voleur, Noiseuse, Soûlard, Insomniaque. Le joueur réveillé
fait son action sur son écran, les autres voient « ferme les yeux ». Le jour : débat minuté, vote simultané, puis
révélation (morts, tir du Chasseur, équipes gagnantes, carte de départ et carte finale de chacun, cartes du centre).
Les 12 cartes sont illustrées en SVG dans `cartes.js` (dessins faits pour ce jeu).

## Pigeon Pigeon en ligne (`pigeon-en-ligne/`)

Jeu de bluff en 2 équipes, chacun sur son téléphone. À chaque tour, une équipe reçoit une question insolite
et sa vraie réponse, puis écrit 2 fausses réponses (les « pigeons »). L'autre équipe voit les 3 réponses mélangées
et doit miser tous ses jetons, sur une ou plusieurs réponses : les jetons misés sur un pigeon sont perdus.
Les rôles s'inversent à chaque tour ; l'équipe qui n'a plus de jetons perd.
Trois boîtes : L'Original (dès 12 ans), Petit Pigeon (famille, dès 7 ans) et Version Extrême (18 ans et +).
Réglages : jetons par équipe (16 par défaut), temps pour inventer, lecture à voix haute.
Questions écrites pour ce jeu (`questions.js`, une ligne = « question | vraie réponse »), traduites automatiquement,
comme les fausses réponses écrites par les joueurs.

## Osmooz en ligne (`osmooz-en-ligne/`)

Jeu de couple pour 2 joueurs, sur un seul téléphone qu'on se passe ou chacun sur le sien (même à distance, avec un code).
Quatre boîtes :
- **Couples** : des questions pour se (re)découvrir, en 5 catégories (Révélations sur soi, Complicité, Nos projets, Olé olé, Défis) ;
- **Hot** (18 ans et plus, case à cocher obligatoire) : 3 niveaux, avec des cartes « Bon pour » à garder dans une liste ;
- **Défis à 2** : activités et idées de sorties sur des cartes à gratter du doigt, à garder dans une liste « Nos défis » ;
- **Love Battle** : on se lance des défis à tour de rôle ; réussi = des points, refusé = un gage. Coups spéciaux
  (Double, Vol, Joker, Contre-attaque, Bouclier, Défi commun). Premier à 7 points (réglable).
Cartes écrites pour ce jeu (`cartes.js`, une ligne = une carte), traduites automatiquement dans la langue de chaque téléphone.
Utilise la même connexion Supabase, les mêmes bibliothèques et les mêmes sons que Speed Bac.

## Juduku en ligne (`juduku-en-ligne/`)

Chaque joueur sur son téléphone. À chaque tour, un joueur est « Maître du Juduku » : il lit la question,
lance le chrono, puis accepte ou refuse la réponse écrite du joueur suivant (1 point). Le rôle tourne.
Six boîtes au choix : L'Original, La Fesse Cachée (humour noir), Le Vice Ultime (soirées et vacances),
Révélations Explosives (séduction et confidences), Pride (LGBTQIA+) et Judukids (enfants, sans cartes coquines).
Premier à 7 points (réglable). Cartes spéciales (Fusil à pompe, Duel, Tournée générale, Retour en arrière,
Enfant de chœur, Carte coquine) et variante « Bouc émissaire ». Questions écrites pour ce jeu
(`questions.js`, une ligne = une question), traduites automatiquement dans la langue de chaque téléphone.
Utilise la même connexion Supabase, les mêmes bibliothèques et les mêmes sons que Speed Bac.

## Speed Bac en ligne (`speedbac-en-ligne/`)

Chaque joueur ouvre le jeu sur **son propre téléphone** et ne voit que **ses lettres**.
Le meneur crée la partie, affiche un code et un QR code, lit les thèmes et valide les réponses.

- **Partie à distance** (réglage du meneur) : chacun écrit son mot (ou le dicte avec le micro du clavier),
  et chaque téléphone lit le thème à voix haute. On peut jouer depuis des villes ou des pays différents.
- **Multilingue** : le jeu s'affiche dans la langue du téléphone (français, anglais, espagnol, italien,
  allemand, portugais), thèmes compris. Chacun voit le même thème au même moment, dans sa langue.
- **Traduction des réponses** : un mot écrit dans une autre langue s'affiche avec sa traduction
  (ex. « Manzana · ES → pomme »), via MyMemory ou Google Traduction (gratuits, sans clé).

### Mise en route
1. Créer un projet gratuit sur [supabase.com](https://supabase.com) (aucune table à créer).
2. Dans `speedbac-en-ligne/config.js`, renseigner :
   - `SUPABASE_URL` : l'adresse du projet (`https://xxxx.supabase.co`)
   - `SUPABASE_KEY` : la clé **anon / publishable** (publique par nature).
   - ⚠️ Ne jamais mettre la clé `service_role` / secrète.
3. Activer GitHub Pages : *Settings → Pages → Deploy from a branch → `main` / `(root)`*.
4. Ouvrir `https://sliderman28-sketch.github.io/Jeux-ambiance/speedbac-en-ligne/`.

Sans configuration Supabase, le jeu marche en **mode test** (entre onglets d'un même appareil).

### Fichiers
- `index.html` : le jeu (meneur + joueurs), code commenté en français.
- `langues.js` : les textes de l'interface dans les 6 langues.
- `themes/` : les thèmes des 3 boîtes (Classique, Le Carnage, Kids), un fichier par langue.
  Une ligne = un thème ; la ligne N doit correspondre au même thème dans chaque langue.
- `config.js` : les réglages de connexion Supabase.
- `lib/` : bibliothèques Supabase (2.119.2) et QR code (qrcode-generator 1.5.2).
- `sons/` : buzzer, applaudissements, foule (banque de sons Pixabay, libre d'utilisation).

## Les règles des jeux

Chaque jeu a un bouton « Règles », « Comment jouer ? » ou « ? ». Pour les jeux qui n'en avaient pas, les textes sont dans `commun/regles.js` : une fiche par jeu, facile à compléter.

## L'espace 🔞

Osmooz, Douce Braise, le Jeu de piste à deux et 52 nuits sont dans l'onglet 🔞 de l'accueil, protégé par un mot de passe (`commun/adulte.js`).
Le fichier ne contient qu'une empreinte du mot de passe. C'est une barrière familiale : le code du site étant public, elle n'arrête pas un spécialiste.
