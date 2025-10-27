import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { animesAPI, streamAPI } from '../services/api';
import RealVideoPlayer from '../components/RealVideoPlayer';
import { ChevronLeft, ChevronRight, Info, Loader } from 'lucide-react';

const WatchReal = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [anime, setAnime] = useState(null);
  const [videos, setVideos] = useState([]);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const currentEpisode = parseInt(searchParams.get('ep') || '1');

  useEffect(() => {
    loadAnime();
  }, [id]);

  useEffect(() => {
    if (videos.length > 0) {
      const video = videos.find(v => v.episode_number === currentEpisode);
      setCurrentVideo(video);
    }
  }, [currentEpisode, videos]);

  const loadAnime = async () => {
    try {
      const response = await animesAPI.getById(id);
      setAnime(response.data.data);
      setVideos(response.data.data.videos || []);
      setLoading(false);
    } catch (error) {
      console.error('Error loading anime:', error);
      setLoading(false);
    }
  };

  const handleProgress = async ({ progress, completed }) => {
    if (currentVideo) {
      try {
        await streamAPI.updateProgress(currentVideo.id, { progress, completed });
      } catch (err) {
        console.error('Failed to save progress:', err);
      }
    }
  };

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

  if (!currentVideo || currentVideo.status !== 'ready') {
    return (
      <div className="min-h-screen pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Vidéo non disponible</h2>
          <p className="text-gray-400 mb-4">
            {currentVideo?.status === 'processing' 
              ? 'La vidéo est en cours de traitement...' 
              : 'Cet épisode n\'est pas encore disponible.'}
          </p>
          <Link to={`/anime/${id}`} className="text-red-500 hover:text-red-400">
            Retour aux détails
          </Link>
        </div>
      </div>
    );
  }

  const availableEpisodes = videos.filter(v => v.status === 'ready');
  const currentIndex = availableEpisodes.findIndex(v => v.id === currentVideo.id);
  const hasNextEpisode = currentIndex < availableEpisodes.length - 1;
  const hasPreviousEpisode = currentIndex > 0;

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

        {/* Real Video Player */}
        <RealVideoPlayer 
          videoId={currentVideo.id} 
          onProgress={handleProgress}
        />

        {/* Episode Info */}
        <div className="mt-4 bg-gray-900 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold text-lg">
                {anime.title} - Épisode {currentEpisode}
              </h3>
              <p className="text-gray-400 text-sm">
                {currentVideo.title || `Épisode ${currentVideo.episode_number}`}
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm">Durée</p>
              <p className="text-white font-semibold">
                {currentVideo.duration ? Math.round(currentVideo.duration / 60) : '?'} min
              </p>
            </div>
          </div>
        </div>

        {/* Episode Navigation */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-900 rounded-lg p-4">
          <button
            onClick={() => hasPreviousEpisode && navigate(`/watch/${anime.id}?ep=${availableEpisodes[currentIndex - 1].episode_number}`)}
            disabled={!hasPreviousEpisode}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
              hasPreviousEpisode
                ? 'bg-gray-800 hover:bg-gray-700 text-white'
                : 'bg-gray-800 text-gray-600 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Épisode précédent</span>
          </button>

          <div className="text-center">
            <p className="text-gray-400 text-sm">Épisode actuel</p>
            <p className="text-white text-2xl font-bold">
              {currentEpisode} / {anime.episodes}
            </p>
          </div>

          <button
            onClick={() => hasNextEpisode && navigate(`/watch/${anime.id}?ep=${availableEpisodes[currentIndex + 1].episode_number}`)}
            disabled={!hasNextEpisode}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
              hasNextEpisode
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-gray-800 text-gray-600 cursor-not-allowed'
            }`}
          >
            <span>Épisode suivant</span>
            <ChevronRight className="w-5 h-5" />
          </button>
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
              {anime.categories && (
                <div className="flex flex-wrap gap-2">
                  {anime.categories.map((cat, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 bg-gray-800 text-gray-300 rounded text-sm"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              )}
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
            Épisodes disponibles ({availableEpisodes.length})
          </h3>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {videos.map((video) => {
              const isCurrentEpisode = video.episode_number === currentEpisode;
              const isReady = video.status === 'ready';
              
              return (
                <Link
                  key={video.id}
                  to={isReady ? `/watch/${anime.id}?ep=${video.episode_number}` : '#'}
                  className={`px-4 py-3 text-center rounded-lg font-semibold transition-all relative ${
                    isCurrentEpisode && isReady
                      ? 'bg-red-500 text-white ring-2 ring-red-400'
                      : isReady
                      ? 'bg-gray-800 hover:bg-gray-700 text-white'
                      : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                  }`}
                  onClick={(e) => !isReady && e.preventDefault()}
                >
                  {video.episode_number}
                  {!isReady && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WatchReal;
