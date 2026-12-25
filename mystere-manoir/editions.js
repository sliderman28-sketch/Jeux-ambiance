/* =====================================================================
   MYSTÈRE AU MANOIR — les éditions (les décors de l'enquête)
   Chaque édition a : 6 suspects (avec une couleur et un emoji), 6 armes
   (ou objets), 9 pièces rangées en 3 lignes de 3 sur le plateau.
   Les pièces des 4 coins (n° 0, 2, 6 et 8) sont reliées en diagonale
   par des passages secrets : 0 ↔ 8 et 2 ↔ 6.
   Tous les noms sont inventés pour ce jeu.
   ===================================================================== */
window.EDITIONS = {
  manoir: {
    nom: 'Le Manoir', ico: '🕯️', titre: 'MYSTÈRE AU MANOIR', fond: '#2b2140', sol: '#e9dcc0',
    intro: 'Le vieux Lord Ashby a été retrouvé sans vie dans son manoir. Qui ? Avec quoi ? Où ?',
    verbe: 'a commis le crime', mots: { s: 'Suspect', a: 'Arme', l: 'Pièce' },
    suspects: [
      { n: 'Duchesse Carmin', e: '👒', c: '#d62839' }, { n: 'Major Safran', e: '🎖️', c: '#e9b10a' },
      { n: 'Madame Ivoire', e: '🧤', c: '#efe7d6' }, { n: 'Abbé Sauge', e: '📿', c: '#3f8f4f' },
      { n: 'Lady Céleste', e: '💎', c: '#3a86ff' }, { n: 'Professeur Prune', e: '🎓', c: '#8e44ad' }],
    armes: [{ n: 'Pistolet de duel', e: '🔫' }, { n: 'Fiole de poison', e: '🧪' }, { n: 'Statuette en bronze', e: '🗿' },
      { n: 'Cordelière', e: '🪢' }, { n: 'Canne-épée', e: '🦯' }, { n: 'Pique-feu', e: '🔥' }],
    lieux: [{ n: 'Hall d’entrée', e: '🚪' }, { n: 'Bibliothèque', e: '📚' }, { n: 'Salle de bal', e: '💃' },
      { n: 'Bureau', e: '🖋️' }, { n: 'Salon', e: '🛋️' }, { n: 'Salle à manger', e: '🍽️' },
      { n: 'Serre', e: '🌿' }, { n: 'Cuisine', e: '🍳' }, { n: 'Cave à vin', e: '🍷' }]
  },
  croisiere: {
    nom: 'Croisière fatale', ico: '🚢', titre: 'CROISIÈRE FATALE', fond: '#0b3954', sol: '#d9eef7',
    intro: 'En pleine mer, l’armateur du paquebot a disparu par-dessus bord. Personne ne peut quitter le navire…',
    verbe: 'a commis le crime', mots: { s: 'Suspect', a: 'Arme', l: 'Lieu' },
    suspects: [
      { n: 'Capitaine Marine', e: '⚓', c: '#1d3557' }, { n: 'Chanteuse Rubis', e: '🎤', c: '#e63946' },
      { n: 'Milliardaire Doré', e: '💰', c: '#f4a261' }, { n: 'Docteur Menthe', e: '🩺', c: '#2a9d8f' },
      { n: 'Comtesse Lilas', e: '🪭', c: '#b185db' }, { n: 'Steward Perle', e: '🍸', c: '#e0e0e0' }],
    armes: [{ n: 'Bouée plombée', e: '🛟' }, { n: 'Corde d’amarrage', e: '🪢' }, { n: 'Coupe-papier', e: '🗡️' },
      { n: 'Somnifère', e: '💊' }, { n: 'Harpon', e: '🔱' }, { n: 'Bouteille de champagne', e: '🍾' }],
    lieux: [{ n: 'Pont supérieur', e: '🌅' }, { n: 'Piscine', e: '🏊' }, { n: 'Casino', e: '🎰' },
      { n: 'Salle de bal', e: '💃' }, { n: 'Restaurant', e: '🍽️' }, { n: 'Cabine de luxe', e: '🛏️' },
      { n: 'Salle des machines', e: '⚙️' }, { n: 'Infirmerie', e: '🏥' }, { n: 'Cale', e: '📦' }]
  },
  train: {
    nom: 'L’Express de minuit', ico: '🚂', titre: 'L’EXPRESS DE MINUIT', fond: '#3b1f1f', sol: '#f1e3cf',
    intro: 'Un collectionneur de diamants n’est jamais arrivé à destination. Le train n’a pas fait d’arrêt…',
    verbe: 'a commis le crime', mots: { s: 'Suspect', a: 'Arme', l: 'Voiture' },
    suspects: [
      { n: 'Contrôleur Ébène', e: '🎫', c: '#3a3a3a' }, { n: 'Baronne Grenat', e: '🦚', c: '#9b2226' },
      { n: 'Écrivain Ocre', e: '✒️', c: '#bb9457' }, { n: 'Espionne Azur', e: '🕶️', c: '#0077b6' },
      { n: 'Chef Pistache', e: '👨‍🍳', c: '#90be6d' }, { n: 'Princesse Opale', e: '👑', c: '#f1c0e8' }],
    armes: [{ n: 'Valise lourde', e: '🧳' }, { n: 'Lanterne', e: '🏮' }, { n: 'Écharpe en soie', e: '🧣' },
      { n: 'Thé empoisonné', e: '🫖' }, { n: 'Couteau à pain', e: '🔪' }, { n: 'Canne en argent', e: '🦯' }],
    lieux: [{ n: 'Locomotive', e: '🚂' }, { n: 'Wagon-restaurant', e: '🍷' }, { n: 'Wagon-lit', e: '🛌' },
      { n: 'Salon panoramique', e: '🌄' }, { n: 'Bar', e: '🍸' }, { n: 'Fourgon à bagages', e: '📦' },
      { n: 'Compartiment de luxe', e: '💺' }, { n: 'Cuisine du train', e: '🍳' }, { n: 'Quai de la gare', e: '🚉' }]
  },
  cinema: {
    nom: 'Studio de cinéma', ico: '🎬', titre: 'COUPEZ ! MEURTRE AU STUDIO', fond: '#1b1b2f', sol: '#f6e7cb',
    intro: 'Le grand producteur s’est effondré pendant le tournage. Silence… on enquête !',
    verbe: 'a commis le crime', mots: { s: 'Suspect', a: 'Arme', l: 'Plateau' },
    suspects: [
      { n: 'Réalisatrice Indigo', e: '🎬', c: '#3d348b' }, { n: 'Star Vermillon', e: '⭐', c: '#f94144' },
      { n: 'Cascadeur Kaki', e: '🤸', c: '#6a994e' }, { n: 'Maquilleuse Corail', e: '💄', c: '#ff8fa3' },
      { n: 'Agent Or', e: '💼', c: '#e9c46a' }, { n: 'Scénariste Gris', e: '📝', c: '#8d99ae' }],
    armes: [{ n: 'Projecteur', e: '🔦' }, { n: 'Bobine de film', e: '🎞️' }, { n: 'Trophée doré', e: '🏆' },
      { n: 'Câble électrique', e: '🔌' }, { n: 'Pistolet d’accessoire', e: '🔫' }, { n: 'Perche à micro', e: '🎙️' }],
    lieux: [{ n: 'Plateau de tournage', e: '🎥' }, { n: 'Loge de la star', e: '🪞' }, { n: 'Salle de montage', e: '🖥️' },
      { n: 'Cantine', e: '🥪' }, { n: 'Atelier costumes', e: '👗' }, { n: 'Décor western', e: '🤠' },
      { n: 'Salle de projection', e: '🍿' }, { n: 'Bureau du producteur', e: '💼' }, { n: 'Tapis rouge', e: '🌟' }]
  },
  chateau: {
    nom: 'Château maudit', ico: '🏰', titre: 'LE CHÂTEAU MAUDIT', fond: '#2d2a32', sol: '#ddd3c0',
    intro: 'Le vieux seigneur a été trouvé figé au pied de son trône. Un traître se cache dans le château…',
    verbe: 'a commis le crime', mots: { s: 'Suspect', a: 'Arme', l: 'Salle' },
    suspects: [
      { n: 'Prince Pourpre', e: '🤴', c: '#6a040f' }, { n: 'Dame Neige', e: '❄️', c: '#e0fbfc' },
      { n: 'Chevalier Acier', e: '🛡️', c: '#6c757d' }, { n: 'Bouffon Bariolé', e: '🃏', c: '#ffbe0b' },
      { n: 'Sorcière Émeraude', e: '🔮', c: '#2d6a4f' }, { n: 'Ménestrel Cuivre', e: '🎻', c: '#b5651d' }],
    armes: [{ n: 'Épée rouillée', e: '🗡️' }, { n: 'Arbalète', e: '🏹' }, { n: 'Hache', e: '🪓' },
      { n: 'Potion verte', e: '🧪' }, { n: 'Masse d’armes', e: '🔨' }, { n: 'Bougie maudite', e: '🕯️' }],
    lieux: [{ n: 'Salle du trône', e: '🪑' }, { n: 'Donjon', e: '⛓️' }, { n: 'Chapelle', e: '⛪' },
      { n: 'Cuisines', e: '🍖' }, { n: 'Grande salle', e: '🍗' }, { n: 'Écuries', e: '🐴' },
      { n: 'Tour de guet', e: '🗼' }, { n: 'Salle d’armes', e: '⚔️' }, { n: 'Crypte', e: '⚰️' }]
  },
  station: {
    nom: 'Station spatiale', ico: '🛰️', titre: 'ALERTE SUR LA STATION', fond: '#0d1b2a', sol: '#dbe7f2',
    intro: 'À 400 km au-dessus de la Terre, le chef de la station ne répond plus. Le coupable est à bord…',
    verbe: 'a commis le crime', mots: { s: 'Suspect', a: 'Arme', l: 'Module' },
    suspects: [
      { n: 'Commandante Nova', e: '🧑‍🚀', c: '#ff6d00' }, { n: 'Ingénieur Cobalt', e: '🔧', c: '#0353a4' },
      { n: 'Docteure Lime', e: '🧬', c: '#80b918' }, { n: 'Androïde Chrome', e: '🤖', c: '#adb5bd' },
      { n: 'Pilote Magenta', e: '🚀', c: '#d00070' }, { n: 'Botaniste Jade', e: '🌱', c: '#00a896' }],
    armes: [{ n: 'Pistolet laser', e: '🔫' }, { n: 'Câble d’alimentation', e: '🔌' }, { n: 'Bouteille d’oxygène', e: '🧯' },
      { n: 'Seringue', e: '💉' }, { n: 'Tournevis sonique', e: '🪛' }, { n: 'Cristal radioactif', e: '💠' }],
    lieux: [{ n: 'Poste de pilotage', e: '🕹️' }, { n: 'Observatoire', e: '🔭' }, { n: 'Laboratoire', e: '🧪' },
      { n: 'Serre hydroponique', e: '🌿' }, { n: 'Réfectoire', e: '🍱' }, { n: 'Dortoirs', e: '🛏️' },
      { n: 'Sas d’accès', e: '🚪' }, { n: 'Salle des machines', e: '⚙️' }, { n: 'Infirmerie', e: '🩹' }]
  },
  halloween: {
    nom: 'Nuit d’Halloween', ico: '🎃', titre: 'NUIT D’HALLOWEEN', fond: '#1a0f2e', sol: '#f4e1c1',
    intro: 'Le gardien du manoir hanté a été retrouvé tout pâle… plus pâle encore que d’habitude !',
    verbe: 'a fait le coup', mots: { s: 'Suspect', a: 'Arme', l: 'Lieu' },
    suspects: [
      { n: 'Comte Minuit', e: '🧛', c: '#590d22' }, { n: 'Sorcière Citrouille', e: '🧙', c: '#f77f00' },
      { n: 'Fantôme Brume', e: '👻', c: '#f8f9fa' }, { n: 'Zombie Moisi', e: '🧟', c: '#606c38' },
      { n: 'Loup Poilu', e: '🐺', c: '#7f5539' }, { n: 'Squelette Osseux', e: '💀', c: '#b8b8b8' }],
    armes: [{ n: 'Balai volant', e: '🧹' }, { n: 'Pieu en bois', e: '🪵' }, { n: 'Toile d’araignée', e: '🕸️' },
      { n: 'Potion bouillonnante', e: '🧪' }, { n: 'Citrouille lourde', e: '🎃' }, { n: 'Os pointu', e: '🦴' }],
    lieux: [{ n: 'Cimetière', e: '🪦' }, { n: 'Crypte', e: '⚰️' }, { n: 'Grenier aux chauves-souris', e: '🦇' },
      { n: 'Bibliothèque', e: '📚' }, { n: 'Salle de bal', e: '💃' }, { n: 'Laboratoire', e: '⚗️' },
      { n: 'Jardin aux citrouilles', e: '🌕' }, { n: 'Cuisine', e: '🍲' }, { n: 'Cabane abandonnée', e: '🏚️' }]
  },
  noel: {
    nom: 'Mystère de Noël', ico: '🎄', titre: 'QUI A VOLÉ LES CADEAUX ?', fond: '#123d2a', sol: '#fbf3e4', doux: true,
    intro: 'La nuit du 24, la hotte du Père Noël est vide ! Qui a volé les cadeaux, avec quoi, et où les a-t-il cachés ?',
    verbe: 'a volé les cadeaux', mots: { s: 'Suspect', a: 'Objet', l: 'Endroit' },
    suspects: [
      { n: 'Lutin Farceur', e: '🧝', c: '#2a9d8f' }, { n: 'Renne Tornade', e: '🦌', c: '#8d5524' },
      { n: 'Bonhomme Givré', e: '⛄', c: '#d8f3ff' }, { n: 'Mère Noël', e: '🤶', c: '#c1121f' },
      { n: 'Pingouin Glaçon', e: '🐧', c: '#1d3557' }, { n: 'Ours Polaire', e: '🐻‍❄️', c: '#f1faee' }],
    armes: [{ n: 'Sac à jouets', e: '🎒' }, { n: 'Traîneau', e: '🛷' }, { n: 'Sucre d’orge', e: '🍭' },
      { n: 'Ruban magique', e: '🎀' }, { n: 'Boule de neige', e: '❄️' }, { n: 'Clochette', e: '🔔' }],
    lieux: [{ n: 'Atelier des lutins', e: '🔨' }, { n: 'Écurie des rennes', e: '🐾' }, { n: 'Cuisine à biscuits', e: '🍪' },
      { n: 'Salon du sapin', e: '🎄' }, { n: 'Bureau des lettres', e: '✉️' }, { n: 'Entrepôt des cadeaux', e: '🎁' },
      { n: 'Patinoire', e: '⛸️' }, { n: 'Cheminée', e: '🔥' }, { n: 'Chambre du Père Noël', e: '🛏️' }]
  },
  junior: {
    nom: 'Junior · Le gâteau disparu', ico: '🍰', titre: 'QUI A MANGÉ LE GÂTEAU ?', fond: '#3a2a5d', sol: '#fff6e0', doux: true, junior: true,
    intro: 'Le beau gâteau d’anniversaire a disparu ! Qui l’a mangé, avec quoi, et dans quelle pièce ?',
    verbe: 'a mangé le gâteau', mots: { s: 'Gourmand', a: 'Objet', l: 'Pièce' },
    suspects: [
      { n: 'Renard Malin', e: '🦊', c: '#f3722c' }, { n: 'Chat Gourmand', e: '🐱', c: '#f9c74f' },
      { n: 'Lapin Pressé', e: '🐰', c: '#f8f9fa' }, { n: 'Ours Dodu', e: '🐻', c: '#9c6644' },
      { n: 'Souris Grise', e: '🐭', c: '#adb5bd' }, { n: 'Hibou Savant', e: '🦉', c: '#6d597a' }],
    armes: [{ n: 'Cuillère', e: '🥄' }, { n: 'Fourchette', e: '🍴' }, { n: 'Pelle à tarte', e: '🥧' },
      { n: 'Paille', e: '🥤' }, { n: 'Baguettes', e: '🥢' }, { n: 'Ses pattes', e: '🐾' }],
    lieux: [{ n: 'Jardin', e: '🌻' }, { n: 'Cuisine', e: '🍳' }, { n: 'Cabane', e: '🛖' },
      { n: 'Salon', e: '🛋️' }, { n: 'Chambre', e: '🧸' }, { n: 'Grenier', e: '🕸️' },
      { n: 'Piscine', e: '🏊' }, { n: 'Garage', e: '🚗' }, { n: 'Potager', e: '🥕' }]
  }
};
