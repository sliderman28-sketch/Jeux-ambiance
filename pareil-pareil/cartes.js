/* =====================================================================
   PAREIL PAREIL — les paquets de cartes (une ligne = une carte)
   et les cartes Flash (4 thèmes à enchaîner, séparés par « | »)
   ===================================================================== */
const lignes = t => t.trim().split('\n').map(s => s.trim()).filter(Boolean);

const PAQUETS = {
  famille: { nom: 'Tout public', cartes: lignes(`
Une couleur
Un fruit
Un animal de la ferme
Un truc qu'on trouve dans une cuisine
Un super-héros
Un sport avec un ballon
Un légume que les enfants détestent
Une capitale européenne
Un instrument de musique
Un dessert
Un métier de rêve quand on est petit
Un jouet
Un animal de la savane
Une fête de l'année
Un truc qu'on emporte à la plage
Un animal qui fait peur
Une partie du visage
Un moyen de transport
Un fromage
Un truc rond
Un truc qui colle
Une matière à l'école
Un objet dans une trousse
Un truc qu'on trouve dans un frigo
Un conte de fées
Un dinosaure
Une boisson chaude
Un vêtement d'hiver
Un truc qui pique
Une planète
Un truc jaune
Un bonbon
Un parfum de glace
Un plat du dimanche
Un oiseau
Un truc qu'on trouve dans une salle de bain
Une forme géométrique
Un insecte
Un truc qui fait du bruit la nuit
Un mot qui rime avec « mouton »
Un truc qu'on mange au petit-déjeuner
Un animal de la mer
`)},
  amis: { nom: 'Entre potes', cartes: lignes(`
Le pire cadeau d'anniversaire
Une excuse bidon pour ne pas venir à une soirée
Le pire endroit pour un premier rendez-vous
Une raison de rompre
Le pire surnom amoureux
Un truc qu'on ne prête jamais
Une phrase typique de belle-mère
Un truc qu'on regrette le lendemain de soirée
Le pire prénom pour un bébé
Un mensonge qu'on met sur son CV
Le pire tatouage
Un truc qu'on fait en cachette
Un truc gênant à oublier chez quelqu'un
Le pire moment pour avoir le hoquet
Un truc qu'on fait seul dans sa voiture
La pire odeur dans un ascenseur
Un truc qu'on dit pour raccrocher d'un appel interminable
Le cocktail de la soirée
Une chanson à hurler au karaoké
Un truc qu'on fait aux toilettes avec son téléphone
La pire chose à dire à un mariage
Un truc qu'on pique à l'hôtel
Une excuse pour être en retard au boulot
Le pire job d'été
Un truc qu'on fait quand personne ne regarde
Le pire cadeau de Noël de tata
Ce qu'on dit quand on a oublié le prénom de quelqu'un
Un défaut insupportable chez un coloc
Le pire sujet de conversation au dîner
Ce qu'on commande au kebab à 3 h du matin
Un truc qu'on cache quand les parents débarquent
Le pire endroit pour s'endormir
La phrase qu'on rêve de dire au patron en partant
La pire activité pour un enterrement de vie de garçon
Le premier truc qu'on fait en rentrant de soirée
`)},
  pop: { nom: 'Culture pop', cartes: lignes(`
Un chanteur français
Une chanteuse française
Un film culte français
Un humoriste français
Une émission de télé
Un footballeur français
Un plat typiquement français
Une marque de voiture française
Un personnage de dessin animé
Une ville de France
Un tube de l'été
Une région de France
Un fromage qui pue
Une chanson de mariage
Un jeu vidéo culte
Une série télé
Une viennoiserie
Une enseigne de supermarché
Un acteur français
Un monument de Paris
Un personnage de Disney
Un jeu de société
Un réseau social
Une appli qu'on ouvre 50 fois par jour
Un rappeur français
Un dessin animé des années 90
Une émission de télé-réalité
Un héros de bande dessinée
Un plat de cantine
Une boisson de soirée
Un sport des Jeux olympiques
Une chanson pour faire danser mamie
Un personnage de Harry Potter
Une marque de bonbons
`)},
  jurons: { nom: 'Jurons & expressions', cartes: lignes(`
Complète : « Bordel de… »
Complète : « Nom d'un… »
Complète : « Sacré… »
Complète : « Mille… »
Complète : « Espèce de… »
Complète : « Purée de… »
Complète : « Putain de… »
Complète : « Fais pas ton… »
Complète : « Il pleut comme… »
Complète : « Avoir un poil dans la… »
Complète : « Bête comme… »
Un juron quand on se cogne le petit orteil
Ce qu'on crie en marchant sur un Lego
Un juron de grand-mère
Une insulte mignonne
Un faux gros mot pour les enfants
Ce qu'on dit quand le Wi-Fi coupe
Ce que crie un automobiliste énervé
Un mot pour dire « argent »
Un mot pour dire « bourré »
Un mot pour dire « fatigué »
Un mot pour dire « c'est nul »
Une expression pour dire « je m'en fiche »
Une expression pour dire « il fait super froid »
Ce qu'on dit quand la tartine tombe côté beurre
Ce qu'on dit quand on rate le bus
Un juron du Sud
Un juron québécois
Un mot en verlan
Une expression de jeune que les parents ne comprennent pas
Ce que hurle papa devant le match
Ce qu'on marmonne en montant un meuble en kit
Une expression avec le mot « merde »
Ce qu'on dit en se brûlant avec le café
Le mot qui suit « Oh… » quand on fait une bêtise
`)},
  absurde: { nom: 'Absurde', cartes: lignes(`
Le nom d'un hamster
Un super-pouvoir complètement nul
Un truc à ne jamais mettre au micro-ondes
Ce que pense ton chat de toi
Un truc qu'on trouve dans le sac d'une mamie
Le nom d'un cheval de course
Une arme pour survivre aux zombies
Le prénom d'un mouton
Un truc qu'un mouton rêve de faire
Une odeur de bougie qui ne devrait pas exister
Un goût de chips bizarre
Ce que dit un poisson rouge
Un objet à emporter sur une île déserte
Le pire nom pour un restaurant
La première question d'un extraterrestre
Un animal qu'on voudrait comme chauffeur
Un truc qui irait mieux avec des paillettes
La pire saveur de glace
Un nom de groupe de rock pour papis
Ce que fait un fantôme le dimanche
Un truc qu'on dit à son frigo
Le pire cadeau pour un mouton
Un légume qui ferait un bon super-héros
Un mot qui fait rire sans raison
`)}
};

/* Les cartes Flash : 4 thèmes à enchaîner du tac au tac (séparés par « | ») */
const FLASH = lignes(`
Un chiffre de 1 à 5 | Une couleur du drapeau français | Un jour du week-end | Un animal à rayures
Une boisson | Un fruit rouge | Un mois d'été | Un sport d'hiver
Un prénom en A | Un pays qui commence par F | Une voyelle | Un animal de compagnie
Un truc froid | Un truc chaud | Un truc mou | Un truc dur
Une partie du corps | Un vêtement | Une chaussure | Un chapeau
Un dessert au chocolat | Une sauce | Une épice | Un légume vert
Un juron court | Un mot doux | Un cri d'animal | Un bruit de bouche
Une note de musique | Un signe du zodiaque | Une saison | Une planète
Une ville du Sud | Un fleuve français | Une montagne | Une île
Une marque de téléphone | Un réseau social | Un emoji | Une appli de musique
Un truc dans un sac à main | Un truc dans une voiture | Un truc dans un jardin | Un truc dans un grenier
Un super-héros | Un méchant de film | Un sorcier | Une princesse
Un mot anglais | Un mot espagnol | Un mot italien | Un mot allemand
Un jeu de cartes | Un jeu de cour de récré | Un jeu de plage | Un jeu de soirée
Un plat au fromage | Un plat italien | Un plat asiatique | Un plat de fête
`).map(l => l.split('|').map(s => s.trim()));

if (typeof window !== 'undefined') { window.PAQUETS = PAQUETS; window.FLASH = FLASH; }
if (typeof module !== 'undefined') module.exports = { PAQUETS, FLASH };
