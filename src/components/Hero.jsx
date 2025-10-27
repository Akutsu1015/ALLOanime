import { Link } from 'react-router-dom';
import { Play, Info } from 'lucide-react';

const Hero = ({ anime }) => {
  if (!anime) return null;

  return (
    <div className="relative h-[70vh] md:h-[80vh] w-full overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={anime.banner}
          alt={anime.title}
          className="w-full h-full object-cover"
        />
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
        <div className="max-w-2xl space-y-6 animate-fade-in">
          {/* Badge */}
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 bg-red-500 text-white text-sm font-semibold rounded">
              {anime.status}
            </span>
            <span className="text-gray-300 text-sm">
              {anime.year}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">
            {anime.title}
          </h1>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-4 text-gray-300">
            <div className="flex items-center space-x-2">
              <span className="text-yellow-400">★</span>
              <span className="font-semibold">{anime.rating}</span>
            </div>
            <span>•</span>
            <span>{anime.episodes} épisodes</span>
            <span>•</span>
            <span>{anime.duration}</span>
          </div>

          {/* Description */}
          <p className="text-lg text-gray-300 leading-relaxed">
            {anime.longDescription}
          </p>

          {/* Categories */}
          <div className="flex flex-wrap gap-2">
            {(anime.categories || anime.category || []).map((cat, index) => (
              <span 
                key={index}
                className="px-3 py-1 bg-gray-800/80 backdrop-blur-sm text-gray-200 rounded-full text-sm"
              >
                {cat}
              </span>
            ))}
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-4 pt-4">
            <Link
              to={`/watch/${anime.id}`}
              className="flex items-center space-x-2 px-8 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors shadow-lg hover:shadow-xl"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Regarder</span>
            </Link>
            <Link
              to={`/anime/${anime.id}`}
              className="flex items-center space-x-2 px-8 py-3 bg-gray-800/80 backdrop-blur-sm hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors"
            >
              <Info className="w-5 h-5" />
              <span>Plus d'infos</span>
            </Link>
          </div>

          {/* Languages */}
          {(anime.languages && anime.languages.length > 0) && (
            <div className="flex items-center space-x-3">
              <span className="text-gray-400 text-sm">Disponible en:</span>
              {anime.languages.map((lang, index) => (
                <span 
                  key={index}
                  className="px-3 py-1 bg-red-500/20 text-red-400 rounded font-semibold text-sm"
                >
                  {lang}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Hero;
