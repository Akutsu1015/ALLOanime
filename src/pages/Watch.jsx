import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { getAnimeById } from '../data/animeData';
import VideoPlayer from '../components/VideoPlayer';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';

const Watch = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const anime = getAnimeById(id);
  const currentEpisode = parseInt(searchParams.get('ep') || '1');

  if (!anime) {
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

  const hasNextEpisode = currentEpisode < anime.episodes;
  const hasPreviousEpisode = currentEpisode > 1;

  return (
    <div className="min-h-screen pt-20 pb-12 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 mb-6 px-4 py-2 bg-gray-900 hover:bg-gray-800 rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
          <span className="text-white">Retour</span>
        </button>

        {/* Video Player */}
        <VideoPlayer anime={anime} currentEpisode={currentEpisode} />

        {/* Episode Navigation */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-900 rounded-lg p-4">
          <Link
            to={`/watch/${anime.id}?ep=${currentEpisode - 1}`}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
              hasPreviousEpisode
                ? 'bg-gray-800 hover:bg-gray-700 text-white'
                : 'bg-gray-800 text-gray-600 cursor-not-allowed'
            }`}
            onClick={(e) => !hasPreviousEpisode && e.preventDefault()}
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Épisode précédent</span>
          </Link>

          <div className="text-center">
            <p className="text-gray-400 text-sm">Épisode actuel</p>
            <p className="text-white text-2xl font-bold">
              {currentEpisode} / {anime.episodes}
            </p>
          </div>

          <Link
            to={`/watch/${anime.id}?ep=${currentEpisode + 1}`}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
              hasNextEpisode
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-gray-800 text-gray-600 cursor-not-allowed'
            }`}
            onClick={(e) => !hasNextEpisode && e.preventDefault()}
          >
            <span>Épisode suivant</span>
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>

        {/* Anime Info */}
        <div className="mt-6 bg-gray-900 rounded-lg p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-2">
                {anime.title}
              </h2>
              <p className="text-gray-400 mb-4">
                {anime.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {anime.category.map((cat, index) => (
                  <span 
                    key={index}
                    className="px-3 py-1 bg-gray-800 text-gray-300 rounded text-sm"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
            <Link
              to={`/anime/${anime.id}`}
              className="ml-4 p-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
              title="Voir les détails"
            >
              <Info className="w-6 h-6 text-white" />
            </Link>
          </div>
        </div>

        {/* All Episodes List */}
        <div className="mt-6 bg-gray-900 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">
            Tous les épisodes
          </h3>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {[...Array(anime.episodes)].map((_, index) => {
              const episodeNumber = index + 1;
              const isCurrentEpisode = episodeNumber === currentEpisode;
              
              return (
                <Link
                  key={index}
                  to={`/watch/${anime.id}?ep=${episodeNumber}`}
                  className={`px-4 py-3 text-center rounded-lg font-semibold transition-all ${
                    isCurrentEpisode
                      ? 'bg-red-500 text-white ring-2 ring-red-400'
                      : 'bg-gray-800 hover:bg-gray-700 text-white'
                  }`}
                >
                  {episodeNumber}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Watch;
