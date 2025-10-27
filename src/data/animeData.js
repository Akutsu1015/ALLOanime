// Données de démonstration pour les animés
export const categories = [
  'Action',
  'Aventure',
  'Comédie',
  'Drame',
  'Fantasy',
  'Romance',
  'Science-Fiction',
  'Thriller',
  'Horreur',
  'Mystère',
  'Slice of Life',
  'Sport',
  'Surnaturel',
  'Mecha'
];

export const animes = [
  {
    id: 1,
    title: 'Dragon Quest',
    titleVO: 'Dragon Quest',
    description: 'Un jeune guerrier part à l\'aventure pour sauver le monde des ténèbres et découvrir son véritable destin.',
    longDescription: 'Dans un monde menacé par les forces du mal, un jeune guerrier nommé Dai doit rassembler ses compagnons et maîtriser ses pouvoirs légendaires pour affronter le Seigneur des Ténèbres. Cette épopée épique mêle action, amitié et découverte de soi dans un univers fantasy captivant.',
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1920&h=600&fit=crop',
    rating: 4.5,
    year: 2023,
    episodes: 24,
    duration: '24 min',
    category: ['Action', 'Aventure', 'Fantasy'],
    languages: ['FR', 'VO'],
    status: 'En cours',
    trailer: 'https://example.com/trailer1.mp4'
  },
  {
    id: 2,
    title: 'Héros Académique',
    titleVO: 'Academic Heroes',
    description: 'Dans un monde où 80% de la population a des super-pouvoirs, un jeune garçon sans pouvoir rêve de devenir le plus grand héros.',
    longDescription: 'Izuku Midoriya est né sans super-pouvoir dans un monde où c\'est devenu la norme. Mais cela ne l\'empêche pas de rêver de devenir un héros comme son idole All Might. Sa rencontre avec le symbole de la paix va changer sa vie à jamais et lui donner une chance de réaliser son rêve.',
    image: 'https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=1920&h=600&fit=crop',
    rating: 4.8,
    year: 2023,
    episodes: 36,
    duration: '24 min',
    category: ['Action', 'Comédie', 'Surnaturel'],
    languages: ['FR', 'VO'],
    status: 'En cours',
    trailer: 'https://example.com/trailer2.mp4'
  },
  {
    id: 3,
    title: 'Chasseur de Démons',
    titleVO: 'Demon Slayer',
    description: 'Un jeune garçon devient chasseur de démons après que sa famille soit massacrée et sa sœur transformée en démon.',
    longDescription: 'Tanjiro Kamado mène une vie paisible avec sa famille jusqu\'au jour où des démons attaquent sa maison. Sa famille est massacrée et sa petite sœur Nezuko est transformée en démon. Déterminé à venger sa famille et à sauver sa sœur, Tanjiro se lance dans un périlleux voyage pour devenir chasseur de démons.',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1920&h=600&fit=crop',
    rating: 4.9,
    year: 2022,
    episodes: 26,
    duration: '24 min',
    category: ['Action', 'Fantasy', 'Drame'],
    languages: ['FR', 'VO'],
    status: 'Terminé',
    trailer: 'https://example.com/trailer3.mp4'
  },
  {
    id: 4,
    title: 'L\'Attaque des Titans',
    titleVO: 'Attack on Titan',
    description: 'L\'humanité vit recluse derrière d\'immenses murailles pour se protéger des Titans, des créatures géantes mangeuses d\'hommes.',
    longDescription: 'Il y a plus d\'un siècle, l\'humanité a été presque entièrement décimée par des créatures géantes appelées Titans. Les survivants se sont réfugiés derrière trois murailles concentriques. Eren Yeager rêve de voir le monde extérieur, mais quand un Titan colossal détruit sa ville, il jure de les exterminer tous.',
    image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=1920&h=600&fit=crop',
    rating: 4.9,
    year: 2023,
    episodes: 28,
    duration: '24 min',
    category: ['Action', 'Drame', 'Mystery'],
    languages: ['FR', 'VO'],
    status: 'En cours',
    trailer: 'https://example.com/trailer4.mp4'
  },
  {
    id: 5,
    title: 'One Punch Man',
    titleVO: 'One Punch Man',
    description: 'Un super-héros tellement puissant qu\'il peut vaincre n\'importe quel ennemi d\'un seul coup de poing.',
    longDescription: 'Saitama est un héros qui a entraîné son corps à la perfection au point de pouvoir vaincre n\'importe quel adversaire d\'un seul coup de poing. Maintenant, il s\'ennuie car plus aucun combat ne représente un défi pour lui. Il cherche désespérément un adversaire à sa hauteur.',
    image: 'https://images.unsplash.com/photo-1618336753974-aae8e04506aa?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1618336753974-aae8e04506aa?w=1920&h=600&fit=crop',
    rating: 4.7,
    year: 2022,
    episodes: 24,
    duration: '24 min',
    category: ['Action', 'Comédie', 'Surnaturel'],
    languages: ['FR', 'VO'],
    status: 'Terminé',
    trailer: 'https://example.com/trailer5.mp4'
  },
  {
    id: 6,
    title: 'Naruto Legends',
    titleVO: 'Naruto Legends',
    description: 'Un jeune ninja rêve de devenir le chef de son village et de gagner la reconnaissance de tous.',
    longDescription: 'Naruto Uzumaki est un jeune ninja hyperactif qui rêve de devenir Hokage, le ninja le plus puissant et respecté de son village. Orphelin et rejeté par les villageois, il devra surmonter de nombreuses épreuves et se faire des amis précieux pour réaliser son rêve.',
    image: 'https://images.unsplash.com/photo-1613376023733-0a73315d9b06?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1613376023733-0a73315d9b06?w=1920&h=600&fit=crop',
    rating: 4.6,
    year: 2023,
    episodes: 48,
    duration: '24 min',
    category: ['Action', 'Aventure', 'Comédie'],
    languages: ['FR', 'VO'],
    status: 'En cours',
    trailer: 'https://example.com/trailer6.mp4'
  },
  {
    id: 7,
    title: 'Death Note',
    titleVO: 'Death Note',
    description: 'Un lycéen trouve un cahier surnaturel qui permet de tuer quiconque dont on écrit le nom dedans.',
    longDescription: 'Light Yagami est un brillant lycéen qui découvre un mystérieux cahier noir. Toute personne dont le nom est écrit dans ce Death Note meurt. Light décide d\'utiliser ce pouvoir pour créer un monde sans criminels, mais un détective mystérieux connu sous le nom de L se lance à sa poursuite.',
    image: 'https://images.unsplash.com/photo-1574285013029-29296a71930e?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1574285013029-29296a71930e?w=1920&h=600&fit=crop',
    rating: 4.9,
    year: 2021,
    episodes: 37,
    duration: '24 min',
    category: ['Thriller', 'Mystery', 'Surnaturel'],
    languages: ['FR', 'VO'],
    status: 'Terminé',
    trailer: 'https://example.com/trailer7.mp4'
  },
  {
    id: 8,
    title: 'Sword Art Online',
    titleVO: 'Sword Art Online',
    description: 'Des milliers de joueurs se retrouvent piégés dans un jeu vidéo de réalité virtuelle où la mort dans le jeu signifie la mort dans la réalité.',
    longDescription: 'En 2022, un MMORPG en réalité virtuelle, Sword Art Online, est lancé. Les joueurs découvrent rapidement qu\'ils ne peuvent plus se déconnecter et que s\'ils meurent dans le jeu, ils meurent pour de vrai. Kirito, un joueur solo, doit survivre et vaincre les 100 niveaux du jeu pour libérer tous les joueurs.',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1920&h=600&fit=crop',
    rating: 4.4,
    year: 2022,
    episodes: 25,
    duration: '24 min',
    category: ['Action', 'Aventure', 'Romance', 'Science-Fiction'],
    languages: ['FR', 'VO'],
    status: 'Terminé',
    trailer: 'https://example.com/trailer8.mp4'
  },
  {
    id: 9,
    title: 'Tokyo Ghoul',
    titleVO: 'Tokyo Ghoul',
    description: 'Un étudiant se transforme en demi-goule après une greffe d\'organes et doit apprendre à vivre entre deux mondes.',
    longDescription: 'Ken Kaneki est un étudiant ordinaire jusqu\'au jour où il est attaqué par une goule, une créature qui se nourrit de chair humaine. Suite à cet incident, il subit une greffe qui le transforme en demi-goule. Il doit maintenant apprendre à vivre dans ce nouveau monde tout en cachant sa véritable nature.',
    image: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=1920&h=600&fit=crop',
    rating: 4.5,
    year: 2021,
    episodes: 24,
    duration: '24 min',
    category: ['Action', 'Drame', 'Horreur', 'Surnaturel'],
    languages: ['FR', 'VO'],
    status: 'Terminé',
    trailer: 'https://example.com/trailer9.mp4'
  },
  {
    id: 10,
    title: 'Fullmetal Alchemist',
    titleVO: 'Fullmetal Alchemist',
    description: 'Deux frères alchimistes cherchent la Pierre Philosophale pour retrouver leurs corps après une transmutation ratée.',
    longDescription: 'Edward et Alphonse Elric ont tenté de ramener leur mère à la vie grâce à l\'alchimie, mais l\'expérience a échoué. Edward a perdu un bras et une jambe, tandis qu\'Alphonse a perdu tout son corps, son âme étant liée à une armure. Les deux frères partent à la recherche de la Pierre Philosophale pour retrouver leurs corps.',
    image: 'https://images.unsplash.com/photo-1601814933824-fd0b574dd592?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1601814933824-fd0b574dd592?w=1920&h=600&fit=crop',
    rating: 4.9,
    year: 2022,
    episodes: 64,
    duration: '24 min',
    category: ['Action', 'Aventure', 'Drame', 'Fantasy'],
    languages: ['FR', 'VO'],
    status: 'Terminé',
    trailer: 'https://example.com/trailer10.mp4'
  },
  {
    id: 11,
    title: 'Spy x Family',
    titleVO: 'Spy x Family',
    description: 'Un espion, une télépathe et une assassine forment une fausse famille pour accomplir leurs missions secrètes.',
    longDescription: 'Pour accomplir sa mission, l\'espion Twilight doit former une famille. Il adopte Anya, une jeune fille télépathe, et épouse Yor, une tueuse à gages. Aucun d\'eux ne connaît les secrets des autres. Ensemble, ils forment une famille dysfonctionnelle mais attachante tout en accomplissant leurs missions respectives.',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1920&h=600&fit=crop',
    rating: 4.8,
    year: 2023,
    episodes: 25,
    duration: '24 min',
    category: ['Action', 'Comédie', 'Slice of Life'],
    languages: ['FR', 'VO'],
    status: 'En cours',
    trailer: 'https://example.com/trailer11.mp4'
  },
  {
    id: 12,
    title: 'Jujutsu Kaisen',
    titleVO: 'Jujutsu Kaisen',
    description: 'Un lycéen devient l\'hôte d\'un démon puissant et rejoint une école de sorciers pour combattre les malédictions.',
    longDescription: 'Yuji Itadori est un lycéen doté d\'une force physique exceptionnelle. Lorsqu\'il avale accidentellement un doigt maudit appartenant au Roi des Fléaux, il devient son hôte. Recruté par l\'école de sorcellerie de Tokyo, il doit apprendre à maîtriser ses nouveaux pouvoirs tout en luttant contre les malédictions qui menacent l\'humanité.',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500&h=750&fit=crop',
    banner: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1920&h=600&fit=crop',
    rating: 4.8,
    year: 2023,
    episodes: 24,
    duration: '24 min',
    category: ['Action', 'Fantasy', 'Surnaturel'],
    languages: ['FR', 'VO'],
    status: 'En cours',
    trailer: 'https://example.com/trailer12.mp4'
  }
];

// Fonction pour obtenir des animés par catégorie
export const getAnimesByCategory = (category) => {
  if (category === 'Tous') return animes;
  return animes.filter(anime => anime.category.includes(category));
};

// Fonction pour rechercher des animés
export const searchAnimes = (query) => {
  const lowerQuery = query.toLowerCase();
  return animes.filter(anime => 
    anime.title.toLowerCase().includes(lowerQuery) ||
    anime.titleVO.toLowerCase().includes(lowerQuery) ||
    anime.description.toLowerCase().includes(lowerQuery)
  );
};

// Fonction pour obtenir les animés tendance (top rated)
export const getTrendingAnimes = () => {
  return [...animes].sort((a, b) => b.rating - a.rating).slice(0, 6);
};

// Fonction pour obtenir les nouveautés
export const getNewReleases = () => {
  return [...animes].sort((a, b) => b.year - a.year).slice(0, 6);
};

// Fonction pour obtenir un animé par ID
export const getAnimeById = (id) => {
  return animes.find(anime => anime.id === parseInt(id));
};
