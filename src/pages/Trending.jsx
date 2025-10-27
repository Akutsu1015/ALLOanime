import { getTrendingAnimes } from '../data/animeData';
import AnimeCard from '../components/AnimeCard';
import { TrendingUp } from 'lucide-react';

const Trending = () => {
  const trendingAnimes = getTrendingAnimes();

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <TrendingUp className="w-8 h-8 text-red-500" />
            <h1 className="text-4xl font-bold text-white">
              Tendances
            </h1>
          </div>
          <p className="text-gray-400 text-lg">
            Les animés les plus populaires du moment
          </p>
        </div>

        {/* Trending Banner */}
        <div className="bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/30 rounded-xl p-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                🔥 Les plus regardés
              </h2>
              <p className="text-gray-300">
                Découvrez les animés qui font sensation auprès de notre communauté. 
                Classement basé sur les notes et la popularité.
              </p>
            </div>
          </div>
        </div>

        {/* Trending Grid */}
        <div className="space-y-8">
          {trendingAnimes.map((anime, index) => (
            <div 
              key={anime.id}
              className="relative animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Rank Badge */}
              <div className="absolute -left-4 top-0 z-10 w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">
                  {index + 1}
                </span>
              </div>

              {/* Anime Card in Grid */}
              <div className="ml-8">
                <AnimeCard anime={anime} />
              </div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-900 rounded-xl p-6 text-center">
            <div className="text-4xl font-bold text-red-500 mb-2">
              {trendingAnimes.length}
            </div>
            <div className="text-gray-400">
              Animés en tendance
            </div>
          </div>
          <div className="bg-gray-900 rounded-xl p-6 text-center">
            <div className="text-4xl font-bold text-red-500 mb-2">
              4.7+
            </div>
            <div className="text-gray-400">
              Note moyenne
            </div>
          </div>
          <div className="bg-gray-900 rounded-xl p-6 text-center">
            <div className="text-4xl font-bold text-red-500 mb-2">
              2023
            </div>
            <div className="text-gray-400">
              Dernières sorties
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Trending;
