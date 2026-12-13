/* =====================================================================
   LES QUESTIONS DE JUDUKU (en français), rangées par « boîte »
   Une ligne = une question. Pour en ajouter, ajoutez simplement des lignes
   dans la bonne liste. Les téléphones réglés dans une autre langue les
   traduisent automatiquement.
   Questions écrites pour ce jeu (ce ne sont pas celles des boîtes officielles).
   ===================================================================== */
const lignesQ = t => t.trim().split('\n').map(s => s.trim()).filter(Boolean);

/* ----- L'Original : la base, décalé et un peu osé ----- */
const Q_ORIGINAL = lignesQ(`
Un truc que tu n'oserais jamais dire à ta mère
Le pire endroit pour tomber en panne d'essence
Ce que tu ferais si tu étais invisible pendant une heure
Invente un parfum de glace dégoûtant
Le prénom de ton futur poisson rouge
Ce que ton chat pense vraiment de toi
Une excuse pour quitter un mariage avant le dessert
Le titre de ton autobiographie
Ce que tu cacherais en premier si la police débarquait chez toi
La pire phrase pour commencer un discours de mariage
Une chose que tout le monde fait mais que personne n'avoue
Ce qu'on trouverait dans ton historique de recherche
Le pire cadeau à offrir à une belle-mère
Une phrase qu'on ne veut jamais entendre chez le dentiste
Ton super-pouvoir le plus inutile
Ce que tu dirais à ton ex si tu le croisais demain
Le pire nom pour un bateau
Le slogan de ta campagne pour devenir maire
Ce que tu emporterais sur une île déserte, à part ton téléphone
La pire chose à dire juste après un premier baiser
Le métier que tu ferais si tu étais un chien
Ce que tu crierais en sautant en parachute
Une raison débile de démissionner
Le pire endroit pour éternuer
Un truc que tu fais quand tu es seul chez toi
Le nom de ton groupe de rock
Ce que tu ne prêterais jamais, même à ton meilleur ami
La pire chose à trouver dans son lit
Ce que tu dirais à 3 heures du matin à un chauffeur de taxi
Le pire mot de passe possible
Une chose à ne jamais dire à un policier
Le pire endroit pour un premier rendez-vous
Si ta vie était un film, son titre serait…
Ce que pense ton voisin quand il entend ta musique
La pire odeur dans une voiture
Ce que tu ferais avec un million d'euros à dépenser en 24 heures
La pire chanson pour un enterrement
La première chose que tu fais en te réveillant
Ce que tu dirais en recevant un Oscar
La pire chose à faire dans un ascenseur bondé
Une phrase de ta mère que tu ne supportes plus
Le truc le plus bizarre que tu aies déjà mangé
Le pire nom pour un restaurant
Le plus gros mensonge que tu aies raconté
Ce que tu mets en premier dans ta valise
La pire excuse pour arriver en retard
Le pire endroit pour faire une sieste
Le prénom que tu détestes le plus
Le pire cadeau d'anniversaire que tu aies reçu
Ce que tu ferais si tu te réveillais dans le corps de ton patron
Un truc gênant que tu as fait après quelques verres
La pire phrase de drague
Une habitude franchement dégoûtante
Le premier truc que tu achèterais si tu devenais riche
Ce que tu penses vraiment du joueur suivant
Le pire boulot du monde
Une chose qu'il ne faut jamais taper sur Google
Une chose que tu n'as jamais avouée à tes parents
Le pire surnom qu'on pourrait te donner
Le pire menu de Noël
Ta première décision si tu étais président pour une journée
Le pire moment pour avoir un fou rire
Ce qu'il y a dans ta table de nuit
Le pire endroit pour se faire larguer
Une phrase qui fait fuir un rencard
La pire musique pour faire du sport
Ce que tu dirais au Père Noël s'il existait
L'animal que tu aimerais être, et pourquoi
Le pire endroit pour perdre son maillot de bain
Ce que tu ferais coincé une nuit dans un supermarché
La pire chose à dire à un enterrement
La règle que tu imposerais au monde entier
Une chose que tu fais en cachette au travail
Ce qui t'énerve le plus chez les autres conducteurs
Le dernier mensonge que tu as dit
Ce que tu ne mangerais jamais, même pour 1000 euros
Le pire endroit pour un pique-nique
La phrase qu'on entend beaucoup trop en soirée
Ce que tu sauverais si ta maison brûlait
Ton talent caché le plus nul
La pire activité pour un enterrement de vie de jeune fille
Ce que tu dis quand tu rates une marche
Le métier le plus surcoté
Le film qui te fait pleurer à chaque fois
Le pire endroit pour avoir une envie pressante
La phrase de ton patron que tu ne supportes plus
Ce que tu ferais si tu étais le dernier humain sur Terre
La pire idée de cadeau pour la fête des pères
Le titre d'un film coquin sur les impôts
Une chose à ne jamais faire au premier rendez-vous
Le pire emoji à envoyer à sa grand-mère
Une chose à ne jamais dire à son coiffeur
Le pire endroit pour se réveiller après une soirée
Ce que fait ton chien quand tu n'es pas là
Le meilleur moyen de se faire virer en une journée
Le pire parfum de bonbon
La chose la plus chère que tu aies cassée
Le pire endroit pour une demande en mariage
Ce que tu ferais avec une machine à remonter le temps
Le pire nom pour un chat
Le pire moment pour que ton téléphone sonne
Une chose qui ne doit jamais tomber dans une piscine
Le pire conseil que tu aies reçu
Ton plaisir coupable
Ce que tu ferais si tu gagnais au loto demain matin
La pire chose à dire à son médecin
Le pire déguisement pour une soirée chic
Un mot que tu prononces toujours mal
Ce que tu dirais à ton toi de 15 ans
La pire chose à faire pendant un entretien d'embauche
Le pire nom pour un parfum
Ce que tu caches au fond de ton frigo
La pire excuse pour ne pas rendre de l'argent prêté
Le pire endroit pour un tatouage
Ta phrase culte quand tu as bu un verre de trop
Ce que tu détestes faire mais que tu fais quand même
Le pire thème pour une soirée déguisée
Le pire moment pour croiser son patron
`);

/* ----- La Fesse Cachée : la version humour noir ----- */
const Q_FESSE = lignesQ(`
Cite 3 choses à ne surtout pas dire à un enterrement
Cite 3 façons ridicules de mourir
Donne 3 raisons de ne pas aller à l'enterrement de ta belle-mère
Cite 3 choses que tu mettrais dans le cercueil de ton pire ennemi
Trouve 3 excuses pour ne pas donner un rein à ton frère
Cite 3 phrases à graver sur ta pierre tombale
Cite 3 trucs que tu ferais si tu devenais un fantôme
Cite 3 choses que ton chien pense de ta famille
Donne 3 raisons de ne jamais avoir d'enfants
Donne 3 conseils nuls pour réussir son divorce
Cite 3 phrases qu'on ne veut pas entendre de la bouche d'un chirurgien
Cite 3 façons de rendre un mariage très gênant
Trouve 3 excuses pour ne pas rendre visite à mamie
Cite 3 choses à faire avant la fin du monde
Cite 3 phrases pour annoncer une mauvaise nouvelle avec le sourire
Cite 3 choses que tu vendrais pour payer ton loyer
Donne 3 raisons de détester Noël
Cite 3 objets à cacher avant l'arrivée de tes beaux-parents
Cite 3 phrases pour se débarrasser d'un collègue pénible
Cite 3 manières de gâcher un anniversaire
Cite 3 choses que tu dirais à ton patron le jour de ta démission
Donne 3 raisons de ne pas répondre au téléphone quand ta mère appelle
Cite 3 moyens de te venger de ton ex sans finir en prison
Cite 3 phrases à ne jamais dire à une femme enceinte
Cite 3 choses à ne jamais dire à un pilote d'avion
Cite 3 objets qu'on ne devrait jamais offrir à un enfant
Trouve 3 excuses pour rater le baptême de ton neveu
Cite 3 choses que la Mort fait pendant ses vacances
Cite 3 trucs que tu ferais en te réveillant à la morgue
Trouve 3 excuses pour avoir oublié l'anniversaire de ta mère
Cite 3 façons originales de se faire licencier
Cite 3 pires noms pour une entreprise de pompes funèbres
Cite 3 choses étranges que ton testament pourrait contenir
Cite 3 choses que tu léguerais à ton pire ennemi
Donne 3 raisons de quitter une soirée en courant
Cite 3 choses qu'on ne dit pas à un enfant qui pleure
Donne 3 raisons de se faire renvoyer d'une maison de retraite
Cite 3 trucs qui feraient pleurer un clown
Trouve 3 excuses pour ne pas aller voir un ami à l'hôpital
Cite 3 pires slogans pour des pompes funèbres
Cite 3 choses que tu dirais au diable en arrivant en enfer
Cite 3 choses que Dieu doit regretter d'avoir créées
Cite 3 phrases pour rompre par SMS
Donne 3 raisons de ne pas adopter un chat
Cite 3 choses à faire pendant une minute de silence
Cite 3 pires endroits pour mourir
Donne 3 raisons de ne jamais prêter sa voiture
Cite 3 choses que tu dirais en te réveillant d'un coma de 20 ans
Cite 3 choses que ta grand-mère cache dans son sac
Cite 3 phrases pour consoler quelqu'un… très mal
Cite 3 choses que ton futur fantôme ferait à tes voisins
Cite 3 cadeaux pour quelqu'un que tu détestes
Cite 3 choses à dire au prêtre pendant ta confession
Cite 3 trucs qu'un vampire commande au restaurant
Cite 3 choses qui font peur aux zombies
`);

/* ----- Le Vice Ultime : soirées, vacances, plage et amis ----- */
const Q_VICE = lignesQ(`
Cite 3 jeux à boire
Cite 3 choses que tu fais toujours en vacances
Trouve 3 excuses pour rentrer à 6 heures du matin
Cite 3 trucs indispensables à emporter à la plage
Cite 3 cocktails
Cite 3 phrases de drague à la plage
Cite 3 choses qu'on fait en boîte de nuit
Cite 3 trucs qui arrivent toujours en camping
Cite 3 destinations pour faire la fête
Cite 3 choses à ne pas faire après 5 verres
Cite 3 trucs qui sentent l'été
Donne 3 raisons de rater son avion
Cite 3 choses qu'on oublie toujours dans sa valise
Cite 3 surnoms pour un pote qui a trop bu
Cite 3 trucs qu'on fait dans un jacuzzi
Cite 3 chansons à hurler en soirée
Cite 3 choses qu'on regrette le lendemain d'une fête
Cite 3 gages pour celui qui perd au beer-pong
Cite 3 trucs à faire sur un yacht
Cite 3 façons d'aborder quelqu'un au bar
Cite 3 remèdes contre la gueule de bois
Cite 3 endroits insolites pour un bisou
Cite 3 trucs qu'on trouve dans la valise d'un enterrement de vie de garçon
Cite 3 sports de plage
Cite 3 photos de vacances à ne pas poster
Trouve 3 excuses pour ne pas partager sa chambre d'hôtel
Cite 3 phrases qu'on entend à 4 heures du matin
Cite 3 trucs qu'on fait en after
Cite 3 choses à dire au videur pour entrer
Cite 3 souvenirs de vacances honteux
Cite 3 façons d'échapper à sa tournée
Cite 3 trucs qui gâchent une journée à la plage
Cite 3 accessoires indispensables pour une soirée
Cite 3 choses qu'on fait en road trip
Cite 3 erreurs de touriste
Cite 3 choses qu'on fait en maillot de bain
Donne 3 raisons de se faire virer d'un club de vacances
Cite 3 boissons pour bien commencer la soirée
Cite 3 trucs qu'on fait au bord d'une piscine
Cite 3 phrases pour finir la soirée chez quelqu'un
Cite 3 façons de dire que tu as trop bu sans le dire
Cite 3 trucs à faire pendant une canicule
Trouve 3 excuses pour ne pas aller à l'apéro
Cite 3 pires colocataires de vacances
Cite 3 objets gonflables
Cite 3 trucs qu'on dit pour draguer le serveur
Cite 3 façons ratées de bronzer
Cite 3 choses à faire avec une bouteille vide
Cite 3 choses qui arrivent toujours au mariage d'un pote
Cite 3 trucs qu'on fait dans un taxi en rentrant de soirée
`);

/* ----- Révélations Explosives : séduction, rendez-vous et confidences ----- */
const Q_REVELATIONS = lignesQ(`
Cite 3 choses que tu vérifies avant un premier rendez-vous
Donne 3 façons de te faire inviter à dîner
Cite 3 mensonges qu'on écrit sur une appli de rencontre
Cite 3 signes que ton rencard s'ennuie
Cite 3 choses qui te font craquer chez quelqu'un
Cite 3 choses qui te refroidissent immédiatement
Cite 3 secrets que tes parents ne doivent jamais connaître
Cite 3 messages à ne jamais envoyer à ton ex
Cite 3 phrases pour faire une déclaration
Trouve 3 excuses pour annuler un rendez-vous à la dernière minute
Cite 3 endroits parfaits pour un premier baiser
Cite 3 surnoms d'amoureux ridicules
Cite 3 trucs que tu caches dans ton téléphone
Cite 3 choses que tu regardes sur les réseaux de ton crush
Cite 3 manières de faire comprendre que tu es célibataire
Donne 3 raisons de se faire ghoster
Cite 3 mensonges pour sortir d'une conversation gênante
Cite 3 trucs bizarres que tu fais quand tu es seul
Cite 3 erreurs de premier rendez-vous
Cite 3 réponses quand on te demande combien d'ex tu as eus
Cite 3 choses qui te rendent jaloux
Cite 3 moments gênants vécus pendant un rendez-vous
Cite 3 idées de rendez-vous à petit budget
Cite 3 choses qui se passent quand on rencontre la belle-famille
Cite 3 indices qu'un pote est amoureux
Cite 3 phrases qu'on dit quand on se fait surprendre
Cite 3 secrets de beauté que tu n'avoues pas
Cite 3 choses que tu as cherchées sur Google en cachette
Cite 3 phrases pour rompre en douceur
Donne 3 raisons de retourner avec son ex
Cite 3 aveux qu'on fait après deux verres
Cite 3 choses qu'on fait pour se faire remarquer
Cite 3 messages qu'on envoie à 2 heures du matin
Cite 3 choses que tu fais pour plaire à quelqu'un
Cite 3 critères non négociables chez un partenaire
Cite 3 façons de dire « je t'aime » sans le dire
Cite 3 choses gênantes que ta mère a dites à un de tes ex
Cite 3 choses qu'on cache dans sa chambre quand quelqu'un monte
Cite 3 trucs qui te font rougir
Cite 3 mauvais endroits pour faire une déclaration
Cite 3 choses qu'on ne dit jamais au premier rendez-vous
Cite 3 signes que ce n'est pas le grand amour
Cite 3 choses que tu as faites pour impressionner quelqu'un
Cite 3 révélations qu'on fait à sa meilleure amie
Cite 3 choses qui t'ont fait rompre
`);

/* ----- Pride Edition : culture et humour LGBTQIA+ ----- */
const Q_PRIDE = lignesQ(`
Cite 3 icônes de la culture LGBTQIA+
Cite 3 chansons à mettre à fond pendant la Marche des fiertés
Cite 3 choses qu'on voit sur un char de la Pride
Cite 3 drag queens célèbres
Cite 3 films ou séries LGBTQIA+ cultes
Cite 3 accessoires indispensables pour la Pride
Cite 3 façons spectaculaires de faire son coming out
Cite 3 phrases pour répondre au tonton pénible au repas de famille
Invente 3 noms de scène de drag queen
Cite 3 villes où la fête est la plus queer
Cite 3 clichés sur les gays qui sont complètement faux
Cite 3 clichés sur les lesbiennes qui sont complètement faux
Cite 3 couleurs du drapeau arc-en-ciel
Cite 3 trucs qu'on fait en after de la Pride
Cite 3 artistes adorés par la communauté
Cite 3 répliques classe pour remballer un homophobe
Cite 3 premiers rendez-vous queer idéaux
Cite 3 choses qu'on trouve dans le sac d'une drag queen
Cite 3 mots d'argot queer
Cite 3 pires phrases d'accroche sur une appli de rencontre
Donne 3 raisons d'aimer la Pride
Cite 3 noms pour un bar LGBTQIA+
Cite 3 choses à crier pendant un défilé de drag
Cite 3 tenues pour un brunch du dimanche
Cite 3 questions à ne jamais poser à une personne trans
Cite 3 célébrités alliées de la communauté
Cite 3 conseils pour réussir un voguing
Cite 3 questions gênantes qu'on pose à un couple de même sexe
Cite 3 divas de la chanson
Cite 3 choses qu'on fait pendant le mois des fiertés
Cite 3 drapeaux des fiertés
Cite 3 émissions de téléréalité que la communauté adore
`);

/* ----- Judukids : pour les enfants (dès 8 ans) ----- */
const Q_KIDS = lignesQ(`
Cite 3 animaux qui font peur
Cite 3 choses qu'on met dans un cartable
Trouve 3 excuses pour ne pas ranger ta chambre
Cite 3 super-pouvoirs que tu aimerais avoir
Cite 3 desserts au chocolat
Cite 3 dessins animés
Cite 3 choses à faire quand il pleut
Cite 3 métiers que tu aimerais faire plus tard
Cite 3 choses qu'on trouve à la plage
Cite 3 jeux de la récré
Invente 3 noms pour un dragon
Cite 3 choses qui font rire
Cite 3 légumes que tu n'aimes pas
Cite 3 choses qu'on fait à Noël
Cite 3 animaux qui vivent dans la mer
Cite 3 choses qu'un robot pourrait faire à ta place
Donne 3 raisons de rester au lit le matin
Cite 3 choses qu'on emporte en vacances
Cite 3 sports
Cite 3 choses qui volent
Invente 3 noms rigolos pour un chien
Cite 3 choses qu'on fait à un anniversaire
Cite 3 fruits
Cite 3 choses qu'on trouve dans une cuisine
Cite 3 choses qu'un pirate a sur son bateau
Cite 3 choses magiques qu'une fée pourrait faire
Cite 3 bêtises que tu as déjà faites
Cite 3 choses qui font du bruit la nuit
Cite 3 animaux de la ferme
Cite 3 choses qu'on trouve dans l'espace
Cite 3 couleurs de l'arc-en-ciel
Cite 3 choses qu'on fait au parc
Cite 3 choses que tu ferais si tu étais invisible
Cite 3 choses rondes
Cite 3 monstres
Cite 3 choses que tu achèterais avec 10 euros
Cite 3 choses qu'on fait à la piscine
Cite 3 phrases que les parents disent tout le temps
Cite 3 choses gluantes
Cite 3 choses qu'on trouve dans un château fort
Invente 3 noms pour un hamster
Cite 3 choses qu'on mange au petit-déjeuner
Cite 3 animaux qu'on voit au zoo
Cite 3 choses que tu demanderais au Père Noël
Donne 3 raisons d'aimer l'école
Cite 3 choses qui piquent
Cite 3 véhicules
Cite 3 choses qu'on met dans une soupe de sorcière
Cite 3 choses qu'on trouve dans une forêt
Cite 3 chansons que tu connais par cœur
`);

/* Les boîtes du jeu, avec leur couleur. « adulte » = cartes coquines autorisées */
const PAQUETS = {
  original:    { questions: Q_ORIGINAL,    couleur: '#FF5A1F', adulte: true },
  fesse:       { questions: Q_FESSE,       couleur: '#E0122E', adulte: true },
  vice:        { questions: Q_VICE,        couleur: '#00B3A6', adulte: true },
  revelations: { questions: Q_REVELATIONS, couleur: '#9B3DFF', adulte: true },
  pride:       { questions: Q_PRIDE,       couleur: '#FF3D7F', adulte: true },
  kids:        { questions: Q_KIDS,        couleur: '#2E9BFF', adulte: false }
};
/* La liste de questions de la boîte en cours (changée quand on choisit une autre boîte) */
let QUESTIONS = Q_ORIGINAL;
function utiliserBoite(b) {
  const P = PAQUETS[b] || PAQUETS.original;
  QUESTIONS = P.questions;
  document.documentElement.style.setProperty('--orange', P.couleur); // la couleur du jeu suit la boîte
}
