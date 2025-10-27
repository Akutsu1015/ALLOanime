import { Link } from 'react-router-dom';
import { Star, Clock, PlayCircle } from 'lucide-react';

const AnimeCard = ({ anime }) => {
  // Gérer les catégories (peut être un array ou une string)
  const categories = Array.isArray(anime.categories) 
    ? anime.categories 
    : anime.category 
      ? (Array.isArray(anime.category) ? anime.category : [anime.category])
      : [];

  // Gérer les langues (peut être un array ou une string)
  const languages = Array.isArray(anime.languages) 
    ? anime.languages 
    : anime.languages 
      ? [anime.languages]
      : ['VF'];

  // Mapper le statut
  const statusMap = {
    'ongoing': 'En cours',
    'completed': 'Terminé',
    'upcoming': 'À venir'
  };
  const displayStatus = statusMap[anime.status] || anime.status || 'En cours';

  return (
    <Link 
      to={`/anime/${anime.id}`}
      className="group relative bg-gray-900 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative aspect-[2/3] overflow-hidden bg-gray-800">
        <img
          src={anime.image || '/placeholder-anime.jpg'}
          alt={anime.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x450/1f2937/ffffff?text=' + encodeURIComponent(anime.title);
          }}
        />
        
        {/* Overlay au survol */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute inset-0 flex items-center justify-center">
            <PlayCircle className="w-16 h-16 text-white opacity-90" />
          </div>
        </div>

        {/* Badge de statut */}
        <div className="absolute top-2 right-2">
          <span className={`px-2 py-1 text-xs font-semibold rounded ${
            anime.status === 'ongoing' 
              ? 'bg-green-500 text-white' 
              : anime.status === 'completed'
              ? 'bg-blue-500 text-white'
              : 'bg-purple-500 text-white'
          }`}>
            {displayStatus}
          </span>
        </div>

        {/* Note */}
        {anime.rating > 0 && (
          <div className="absolute top-2 left-2 flex items-center space-x-1 bg-black/70 backdrop-blur-sm px-2 py-1 rounded">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-white text-sm font-semibold">{anime.rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* Informations */}
      <div className="p-4">
        <h3 className="text-white font-semibold text-lg mb-2 line-clamp-1 group-hover:text-red-500 transition-colors">
          {anime.title}
        </h3>
        
        <p className="text-gray-400 text-sm mb-3 line-clamp-2">
          {anime.description}
        </p>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>{anime.episodes} épisode{anime.episodes > 1 ? 's' : ''}</span>
          </div>
          <span>{anime.year}</span>
        </div>

        {/* Catégories */}
        {categories.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {categories.slice(0, 3).map((cat, index) => (
              <span 
                key={index}
                className="px-2 py-1 text-xs bg-gray-800 text-gray-300 rounded"
              >
                {cat}
              </span>
            ))}
          </div>
        )}

        {/* Langues disponibles */}
        {languages.length > 0 && (
          <div className="mt-3 flex gap-2">
            {languages.map((lang, index) => (
              <span 
                key={index}
                className="px-2 py-1 text-xs bg-red-500/20 text-red-400 rounded font-semibold"
              >
                {lang.toUpperCase()}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
};

export default AnimeCard;
