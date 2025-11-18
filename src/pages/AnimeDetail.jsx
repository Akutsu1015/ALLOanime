import { useParams, Link, useNavigate } from 'react-router-dom';
import { Loader } from 'lucide-react';
import { useAnime } from '../hooks/useAnimes';
import { Play, Star, Clock, Calendar, TrendingUp, ChevronLeft } from 'lucide-react';
import AnimeCard from '../components/AnimeCard';

const AnimeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { anime, loading, error } = useAnime(id);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-16 h-16 text-red-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Chargement...</p>
        </div>
      </div>
    );
  }

  if (error || !anime) {
    return (
      <div className="min-h-screen pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Animé non trouvé</h2>
          <Link to="/" className="text-red-500 hover:text-red-400">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  // Gérer les catégories
  const categories = Array.isArray(anime.categories) ? anime.categories : [];
  const videos = anime.videos || [];

  return (
    <div className="min-h-screen">
      {/* Banner with Backdrop */}
      <div className="relative h-[60vh] md:h-[70vh]">
        <div className="absolute inset-0">
          <img
            src={anime.banner}
            alt={anime.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
        </div>

        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-24 left-4 md:left-8 z-10 flex items-center space-x-2 px-4 py-2 bg-black/50 hover:bg-black/70 backdrop-blur-sm rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
          <span className="text-white">Retour</span>
        </button>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-48 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Poster */}
          <div className="md:col-span-1">
            <div className="sticky top-24">
              <img
                src={anime.image}
                alt={anime.title}
                className="w-full rounded-xl shadow-2xl"
              />
            </div>
          </div>

          {/* Details */}
          <div className="md:col-span-2 space-y-6">
            {/* Title and Status */}
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <span className={`px-3 py-1 text-sm font-semibold rounded ${
                  anime.status === 'En cours' 
                    ? 'bg-green-500 text-white' 
                    : 'bg-blue-500 text-white'
                }`}>
                  {anime.status}
                </span>
                <span className="text-gray-400">{anime.year}</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white">
                {anime.title}
              </h1>
              <p className="text-xl text-gray-400">{anime.titleVO}</p>
            </div>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-6 text-gray-300">
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                <span className="font-semibold text-lg">{anime.rating}</span>
                <span className="text-gray-500">/5</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5" />
                <span>{anime.episodes} épisodes • {anime.duration}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>{anime.year}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4">
              <Link
                to={`/watch/${anime.id}`}
                className="flex items-center space-x-2 px-8 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors shadow-lg hover:shadow-xl"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Regarder maintenant</span>
              </Link>
              <button className="px-8 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors">
                + Ma liste
              </button>
            </div>

            {/* Languages */}
            <div className="space-y-2">
              <h3 className="text-white font-semibold">Langues disponibles</h3>
              <div className="flex gap-2">
                {anime.languages.map((lang) => (
                  <span 
                    key={lang}
                    className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg font-semibold"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <h3 className="text-white font-semibold text-xl">Synopsis</h3>
              <p className="text-gray-300 text-lg leading-relaxed">
                {anime.longDescription}
              </p>
            </div>

            {/* Categories */}
            <div className="space-y-3">
              <h3 className="text-white font-semibold text-xl">Catégories</h3>
              <div className="flex flex-wrap gap-2">
                {anime.category.map((cat) => (
                  <Link
                    key={cat}
                    to={`/categories?cat=${cat}`}
                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg transition-colors"
                  >
                    {cat}
                  </Link>
                ))}
              </div>
            </div>

            {/* Episodes Preview */}
            <div className="space-y-3 bg-gray-900 rounded-xl p-6">
              <h3 className="text-white font-semibold text-xl flex items-center space-x-2">
                <TrendingUp className="w-6 h-6" />
                <span>Épisodes</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {[...Array(Math.min(anime.episodes, 12))].map((_, index) => (
                  <Link
                    key={index}
                    to={`/watch/${anime.id}?ep=${index + 1}`}
                    className="px-4 py-3 bg-gray-800 hover:bg-red-500 text-center text-white rounded-lg transition-colors font-semibold"
                  >
                    Ép. {index + 1}
                  </Link>
                ))}
              </div>
              {anime.episodes > 12 && (
                <p className="text-gray-400 text-sm text-center pt-2">
                  + {anime.episodes - 12} autres épisodes
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Recommendations - Commented out until we implement recommendation system
        {recommendations && recommendations.length > 0 && (
          <div className="mt-16 space-y-6">
            <h2 className="text-3xl font-bold text-white">Vous aimerez aussi</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendations.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>
          </div>
        )}
        */}
      </div>

      <div className="h-20"></div>
    </div>
  );
};

export default AnimeDetail;
