/* =====================================================================
   THÈMES ET LETTRES DE SPEED BAC (les 3 boîtes)
   Ce fichier ne contient que des listes : une ligne = un thème.
   Pour ajouter un thème, ajoutez simplement une ligne dans la bonne liste.
   ===================================================================== */
const lignes = t => t.trim().split('\n').map(s => s.trim()).filter(Boolean);

const VERSIONS = {
  classique: { nom: 'Classique', themes: lignes(`
C'est mou
Un loisir de grand-père
Ça finit en « -ette »
Ça se mange avec les doigts
Ça fait peur aux enfants
Un truc qu'on trouve dans un sac à main
Un prénom de chien
Ça colle
Ça brille
Ça sent mauvais
Un métier qui n'existe plus
Une excuse pour ne pas faire de sport
Ça se gonfle
Ça se plie
On le trouve au fond du frigo
Un truc qu'on perd tout le temps
Ça fait du bruit
Ça pique
Un cadeau nul
Une marque connue
Ça se porte sur la tête
Un mot qui fait rire
Ça roule
Ça vole
Ça flotte
On le fait sous la douche
Un super-pouvoir
Un animal qu'on n'aimerait pas croiser
Ça se boit chaud
Un pays où on rêve d'aller
Un plat de cantine
Ça a des pattes
Un mot anglais qu'on dit tout le temps
Un truc qu'on fait en vacances
Ça se casse facilement
Un truc de mamie
Un prénom démodé
Une star
Ça finit en « -ion »
Ça se range dans un placard
Un truc qu'on trouve à la plage
Un sport
Une ville
Un personnage de fiction
Ça se mange au petit-déjeuner
Un objet de la salle de bain
Un mot de plus de 10 lettres
Un truc qu'on fait le dimanche
Ça fait mal
Un truc qu'on dit au téléphone
Un instrument de musique
Une boisson
Ça tient dans une poche
Une chose qui coûte cher
Un truc gratuit
Ça se fait à deux
C'est rond
Un défaut
Une qualité
Un vêtement
C'est vert
C'est rouge
Ça a des roues
Une appli
Un truc qu'on fait en cachette
Un truc qu'on oublie toujours
Un jeu
Une émission de télé
Un film
Un chanteur ou une chanteuse
Ça fait rêver
Ça fond
Ça se lave
Ça pousse
Un insecte
Une partie du corps
Un mot gentil
Un plat qui tache
Un objet de bureau
Une matière à l'école
Ça se trouve dans l'espace
Un truc qu'on collectionne
Un dessert
Un truc de Noël
Ça fait dormir
Ça réveille
Un truc qu'on emprunte et qu'on ne rend jamais
Un métier dangereux
Une fête
Ça se gratte
Ça se fait en voiture
Ça a des boutons
C'est fragile
Ça clignote
Ça se mange froid
Un truc de geek
Une odeur agréable
Un truc qui énerve
Ça se jette
Un truc de bricoleur
Ça a un bouchon
`)},
  carnage: { nom: 'Le Carnage', themes: lignes(`
C'est long et dur
On y va sans les enfants
Ça ferait du bien à mon voisin de droite
Ce qu'on cache à sa mère
Une excuse pour ne pas rentrer
Ça se fait dans le noir
Un truc qu'on trouve dans la table de nuit
Ça se suce
Ça mouille
Ça ne rentre pas
Ça gicle
On le fait à quatre pattes
Un truc qu'on avale sans mâcher
Un truc qu'on fait bourré
Une raison de se faire virer
Une phrase de rupture
Le pire endroit pour un premier baiser
Un mensonge à son patron
Le remède contre la gueule de bois
Un truc qu'on pique au boulot
Une excuse pour éviter un câlin
Un surnom pour son ex
Ça sent sous les bras
Ça se rase
Une façon débile de mourir
Ce qu'on met dans le cercueil
Ce qu'on dit à un enterrement
Une raison d'aller en prison
Ce que ta belle-mère pense de toi
Ce qu'on ne dit pas au premier rendez-vous
Le pire cadeau de Saint-Valentin
Un mot pour dire « bourré »
Une insulte
Un juron
Ça vibre
Ça se met dans la bouche
Ça a des poils
Ça se fait au lit (à part dormir)
Ce qu'on fait aux toilettes en plus
Le pire bruit pendant un dîner
Ce qu'on fait en douce au bureau
Ce qu'on trouve dans ton historique
Le pire tatouage
Un truc qu'on regrette le lendemain
Ça se boit cul sec
Ça fait boum
Ça dépasse
C'est gros
C'est petit et décevant
Un truc qu'on fait à poil
On le fait sous la couette
Ça ne se partage pas
Ça s'enfile
Ça se tripote
Le pire endroit pour avoir la diarrhée
Un truc qui finit aux urgences
Une excuse pour un suçon
Ça se lèche
Le métier de ton ex aujourd'hui
Ce que tu dirais au juge
Le titre de ta sextape
Un prénom de stripteaseur
Ce que le chien a mangé
Ça se mange en cachette
Le pire moment pour péter
Ça pue après une soirée
Ça te ferait divorcer
Une raison de ne pas inviter tonton
Une phrase de dragueur lourd
Un truc qu'on fait dans un ascenseur
Ça transpire
Ça claque
Ça s'attache
Un accessoire de soirée coquine
Ce que tu caches dans ta valise
Ce que la voisine entend à travers le mur
Ça se fait au camping
Un truc d'enterrement de vie de garçon
Ça te fait vomir
Un mot qui fait rougir mamie
Le pire prénom pour un bébé
Un truc qu'on fait en douce à un mariage
Ce que tu dis à 4 h du matin
Une raison de se faire larguer
Ça se secoue
Ça gonfle quand on le touche
Ce qui t'a mis en PLS
Ce qu'on trouve sous le lit d'un ado
Une vengeance contre son ex
La pire chose à dire au lit
Une odeur de lendemain de soirée
Ce qu'on fait avec une banane (à part la manger)
`)},
  kids: { nom: 'Kids', themes: lignes(`
Un animal
Un animal de la ferme
Un fruit
Un légume
Une couleur
Un jouet
Un dessin animé
Un super-héros
Une princesse ou un prince
Un prénom
Un métier
Quelque chose dans le cartable
Quelque chose dans la cuisine
Un vêtement
Un sport
Un moyen de transport
Ça vole
Ça nage
Ça pique
C'est tout doux
C'est sucré
C'est froid
Ça fait du bruit
Une partie du corps
Un dessert
Un bonbon
Quelque chose dans la chambre
Un objet de l'école
Un pays
Une ville
Un animal de la jungle
Un animal de la mer
Un insecte
Un oiseau
Une fleur
Un instrument de musique
Une forme
C'est rond
C'est jaune
C'est rouge
C'est vert
Un métier rigolo
Un monstre
Un personnage de conte
Un truc qu'on trouve à la plage
Un truc qu'on trouve au parc
Un jeu de la récré
Quelque chose pour le goûter
Ça sent bon
Ça sent mauvais
C'est magique
Un truc qu'on fait le matin
Un truc qu'on fait avant de dormir
Un cadeau de Noël
Quelque chose dans le ciel
Une boisson
Un mot qui fait rire
Un animal qu'on peut avoir à la maison
C'est très grand
C'est tout petit
Ça roule
Ça brille
Ça colle
Ça se mange avec une cuillère
Quelque chose dans la salle de bain
Ça a des roues
Un endroit pour les vacances
Un mot doux
Une fête
Un truc qu'on dessine
Quelque chose dans le jardin
Un animal du zoo
C'est mouillé
Quelque chose dans le frigo
Ça fait peur
Un nom de chat
Un nom de chien
On le porte l'hiver
On le porte l'été
Un truc de pirate
Un truc de sorcière
Un véhicule de secours
Ça a des ailes
Ça saute
Un légume que tu n'aimes pas
Quelque chose au supermarché
Un cri d'animal
Ça se lave
Un truc de chevalier
`)}
};

/* Les lettres et leurs éclairs (difficulté) :
   1 éclair = lettre facile, 2 = moyenne, 3 = difficile.
   « poids » = combien de fois la lettre revient dans la pioche. */
const LETTRES = [
  ...'ABCDLMPRST'.split('').map(l => ({ l, e: 1, poids: 4 })),
  ...'EFGHIJNOUV'.split('').map(l => ({ l, e: 2, poids: 3 })),
  ...'KQWXYZ'.split('').map(l => ({ l, e: 3, poids: 1 }))
];
