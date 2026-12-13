/* =====================================================================
   LES QUESTIONS DE PIGEON PIGEON (en français), rangées par boîte
   Une ligne = « question | vraie réponse ». Pour en ajouter, ajoutez des lignes.
   Les autres langues sont traduites automatiquement sur chaque téléphone.
   Questions écrites pour ce jeu (ce ne sont pas celles des boîtes officielles).
   ===================================================================== */
const lignesQ = t => t.trim().split('\n').map(s => s.trim()).filter(Boolean).map(s => { const [q, r] = s.split('|'); return { q: q.trim(), r: (r || '').trim() }; });

/* ----- L'Original : questions insolites pour ados et adultes ----- */
const Q_ORIGINAL = lignesQ(`
Comment s'appelait le chien de Jacques Chirac à l'Élysée ? | Sumo
Combien de cœurs possède une pieuvre ? | Trois
De quelle couleur est le sang du homard ? | Bleu
Combien de temps a duré la guerre la plus courte de l'histoire, entre le Royaume-Uni et Zanzibar en 1896 ? | Environ 38 minutes
Quel légume appelait-on autrefois « pomme d'amour » ? | La tomate
Quel est l'animal national de l'Écosse ? | La licorne
De quelle couleur sont les « boîtes noires » des avions ? | Orange
Quel légume a été le premier à pousser dans l'espace, en 1995 ? | La pomme de terre
Quel était le tout premier nom du Pepsi ? | Brad's Drink
Quel animal a des empreintes digitales presque identiques aux nôtres ? | Le koala
Quelle est la seule lettre de l'alphabet absente des noms des États américains ? | La lettre Q
Quel pays a gagné la première Coupe du monde de football, en 1930 ? | L'Uruguay
Qui a composé La Marseillaise ? | Rouget de Lisle
Quel grand animal est incapable de sauter ? | L'éléphant
Pourquoi les flamants roses sont-ils roses ? | À cause de ce qu'ils mangent (petites crevettes et algues)
Quel pays possède le plus de lacs au monde ? | Le Canada
Quel aliment ne se périme pratiquement jamais, même retrouvé dans des tombes égyptiennes ? | Le miel
Comment s'appelle la peur des mots très longs ? | L'hippopotomonstrosesquippedaliophobie
Combien mesurait Napoléon ? | Environ 1,69 m
Quel est l'organe le plus lourd du corps humain ? | La peau
Tous les combien d'années repeint-on la tour Eiffel ? | Environ tous les 7 ans
Quel animal a la grossesse la plus longue ? | L'éléphant (environ 22 mois)
Quel animal est-il interdit d'avoir tout seul en Suisse, parce qu'il a besoin de compagnie ? | Le cochon d'Inde
Quel est l'animal le plus rapide du monde, en piqué ? | Le faucon pèlerin
Quel est le vrai nom de Lady Gaga ? | Stefani Germanotta
Que vendait Nintendo à sa création, en 1889 ? | Des cartes à jouer
Que vendait Samsung à ses débuts ? | Des produits alimentaires (poisson séché, nouilles)
Que veut dire « LEGO » en danois ? | « Joue bien »
Quelle planète tourne le plus vite sur elle-même ? | Jupiter
Sur quelle planète un jour dure-t-il plus longtemps qu'une année ? | Vénus
Quelle forme ont les crottes du wombat ? | Des cubes
Combien d'os a un adulte ? | 206
Comment s'appelait la chienne, premier animal mis en orbite autour de la Terre ? | Laïka
Comment s'appelle le petit embout en plastique au bout d'un lacet ? | Un ferret
Comment s'appelle le petit creux entre le nez et la lèvre du haut ? | Le philtrum
Combien de pays le Danube traverse-t-il ? | Dix
Quelle ville était la capitale du Japon avant Tokyo ? | Kyoto
Quel est le plus petit pays du monde ? | Le Vatican
Quel était le vrai nom de Johnny Hallyday ? | Jean-Philippe Smet
Quel pays a offert la statue de la Liberté aux États-Unis ? | La France
Quel métal est liquide à température ambiante ? | Le mercure
Quel est le seul mammifère capable de vraiment voler ? | La chauve-souris
Quelle est la capitale de l'Australie ? | Canberra
Quel peintre s'est coupé une partie de l'oreille ? | Vincent Van Gogh
Quel mâle porte les petits et accouche à la place de la femelle ? | L'hippocampe
Quel a été le premier objet vendu sur eBay ? | Un pointeur laser cassé
Quel dessert porte le nom d'une célèbre danseuse russe ? | La pavlova
Quel empereur romain aurait voulu faire de son cheval un consul ? | Caligula
Que désignait le « vomitorium » des Romains ? | Une sortie d'amphithéâtre
Quel insecte peut survivre plusieurs jours sans sa tête ? | Le cafard
Quel fruit est interdit dans les transports de Singapour à cause de son odeur ? | Le durian
Quelle est la langue officielle du Brésil ? | Le portugais
Combien de temps met la lumière du Soleil pour arriver jusqu'à nous ? | Environ 8 minutes
Quel animal mange une partie de ses propres crottes pour mieux digérer ? | Le lapin
`);

/* ----- Petit Pigeon : la version familiale (dès 7 ans) ----- */
const Q_PETIT = lignesQ(`
Combien de pattes a une araignée ? | Huit
Quel est le plus grand animal du monde ? | La baleine bleue
De quelle couleur est la langue de la girafe ? | Violet foncé, presque bleu
Quel oiseau pond les plus gros œufs ? | L'autruche
Comment dorment les dauphins ? | Avec une moitié du cerveau éveillée (et un œil ouvert)
Combien de dents a un adulte ? | 32
Quel est le plus grand océan du monde ? | L'océan Pacifique
Combien de bosses a un dromadaire ? | Une seule
Quelle planète est la plus proche du Soleil ? | Mercure
De quelle couleur est la peau de l'ours polaire, sous ses poils ? | Noire
Combien d'heures dort un koala par jour ? | Environ 20 heures
Où se trouve le cœur de la crevette ? | Dans sa tête
Quel est l'animal le plus rapide sur terre ? | Le guépard
Combien de pattes a un insecte ? | Six
Avec quoi les papillons sentent-ils le goût des aliments ? | Avec leurs pattes
De quelle couleur est le ciel de Mars au coucher du soleil ? | Bleu
Combien de joueurs a une équipe de football sur le terrain ? | Onze
Combien de couleurs compte-t-on dans l'arc-en-ciel ? | Sept
Quel animal dort la tête en bas ? | La chauve-souris
Quelle est la plus haute montagne du monde ? | L'Everest
Combien de jours y a-t-il dans une année bissextile ? | 366
De quoi est faite la corne du rhinocéros ? | De kératine, comme nos ongles
Comment s'appelle le bébé du kangourou ? | Un joey
Quel légume fait pleurer quand on le coupe ? | L'oignon
Quel animal est le symbole de la France ? | Le coq
Combien de bras a une pieuvre ? | Huit
Dans quel hémisphère vivent les manchots ? | L'hémisphère Sud
De quelle couleur est la sueur de l'hippopotame ? | Rouge orangé
Pourquoi les abeilles dansent-elles ? | Pour montrer aux autres où trouver des fleurs
Comment s'appelle le cri de l'éléphant ? | Il barrit
Comment s'appelle le cri de la grenouille ? | Elle coasse
Comment s'appelle le cri du hibou ? | Il hulule
Quel animal peut changer de couleur pour se cacher ? | Le caméléon
Combien de cœurs possède une pieuvre ? | Trois
Quelle forme ont les crottes du wombat ? | Des cubes
Quel animal a des empreintes digitales presque comme les nôtres ? | Le koala
Quel est l'animal national de l'Écosse ? | La licorne
Quel grand animal ne peut pas sauter ? | L'éléphant
Pourquoi les flamants roses sont-ils roses ? | À cause de ce qu'ils mangent
Que veut dire « LEGO » en danois ? | « Joue bien »
`);

/* ----- Version Extrême : humour trash et faits dégoûtants, mais vrais (18 ans et plus) ----- */
const Q_EXTREME = lignesQ(`
Qu'utilisaient les Romains pour se blanchir les dents ? | De l'urine
Quel ingrédient étonnant vendait-on en pharmacie en Europe jusqu'au XVIIIe siècle ? | De la poudre de momie
Combien de fois un humain pète-t-il en moyenne par jour ? | Entre 10 et 20 fois
Quel précieux ingrédient de parfumerie vient des intestins du cachalot ? | L'ambre gris
Quel fromage de Sardaigne contient des larves vivantes ? | Le casu marzu
D'où vient le castoréum, longtemps utilisé comme arôme de vanille ? | De glandes près de l'anus du castor
Quel président français est mort à l'Élysée en galante compagnie ? | Félix Faure
Sur quoi le roi Henri III était-il assis quand il a été poignardé ? | Sur sa chaise percée (ses toilettes)
Comment est fabriqué le café « kopi luwak », l'un des plus chers du monde ? | Avec des grains mangés puis rejetés dans les crottes d'une civette
Par où respire le concombre de mer ? | Par l'anus
Quelle substance contenait la toute première recette du Coca-Cola ? | De la cocaïne (feuilles de coca)
Quelle est la plus grande cellule du corps humain ? | L'ovule
Quelle odeur dégage la Rafflesia, la plus grande fleur du monde ? | Celle de la viande pourrie
Quel animal mange une partie de ses propres crottes pour mieux digérer ? | Le lapin
Comment s'appelle la peur des nombrils ? | L'omphalophobie
Combien de litres de salive produit-on environ chaque jour ? | Entre 1 et 1,5 litre
Quel petit crustacé a le pénis le plus long par rapport à la taille de son corps ? | La balane
Quel insecte peut survivre plusieurs jours sans sa tête ? | Le cafard
Que désignait le « vomitorium » des Romains ? | Une sortie d'amphithéâtre
Quel fruit est interdit dans les transports de Singapour à cause de son odeur ? | Le durian
Quel empereur romain aurait voulu faire de son cheval un consul ? | Caligula
Quelle forme ont les crottes du wombat ? | Des cubes
Combien de temps a duré la guerre la plus courte de l'histoire, en 1896 ? | Environ 38 minutes
Quel a été le premier objet vendu sur eBay ? | Un pointeur laser cassé
Quel mâle accouche à la place de la femelle ? | L'hippocampe
`);

/* Les boîtes, leur couleur et leurs questions */
const PAQUETS = {
  original: { questions: Q_ORIGINAL, couleur: '#3E8EDE' },
  petit:    { questions: Q_PETIT,    couleur: '#2BB673' },
  extreme:  { questions: Q_EXTREME,  couleur: '#E53935' }
};
let QUESTIONS = Q_ORIGINAL;
function utiliserBoite(b) { QUESTIONS = (PAQUETS[b] || PAQUETS.original).questions; }
