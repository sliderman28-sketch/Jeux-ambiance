/* =====================================================================
   LES QUESTIONS DE JUDUKU (en français)
   Une ligne = une question. Pour en ajouter, ajoutez simplement des lignes.
   Les téléphones réglés dans une autre langue les traduisent automatiquement.
   Questions écrites pour ce jeu (ce ne sont pas celles de la boîte officielle).
   ===================================================================== */
const QUESTIONS = `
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
`.trim().split('\n').map(s => s.trim()).filter(Boolean);
