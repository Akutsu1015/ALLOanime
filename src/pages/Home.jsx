import { Link } from 'react-router-dom';
import { Loader } from 'lucide-react';
import Hero from '../components/Hero';
import AnimeSlider from '../components/AnimeSlider';
import { useAnimes } from '../hooks/useAnimes';

const Home = () => {
  const { animes, loading } = useAnimes({ sort: 'created_at', order: 'DESC', limit: 50 });
  
  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-16 h-16 text-red-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Chargement des animés...</p>
        </div>
      </div>
    );
  }

  const featuredAnime = animes[0]; // Anime mis en avant
  const trendingAnimes = animes.slice(0, 10); // Les 10 premiers
  const newReleases = animes.filter(a => a.status === 'ongoing').slice(0, 10);
  const actionAnimes = animes.filter(a => a.categories && a.categories.includes('Action')).slice(0, 10);
  const comedyAnimes = animes.filter(a => a.categories && a.categories.includes('Comédie')).slice(0, 10);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      {featuredAnime && <Hero anime={featuredAnime} />}

      {/* Content Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Tendances */}
        <AnimeSlider 
          title="🔥 Tendances du moment" 
          animes={trendingAnimes} 
        />

        {/* Nouveautés */}
        <AnimeSlider 
          title="🆕 Nouveautés" 
          animes={newReleases} 
        />

        {/* Action */}
        <AnimeSlider 
          title="⚔️ Action" 
          animes={actionAnimes} 
        />

        {/* Comédie */}
        <AnimeSlider 
          title="😄 Comédie" 
          animes={comedyAnimes} 
        />

        {/* Info Section */}
        <div className="bg-gradient-to-r from-red-500/10 to-pink-500/10 border border-red-500/20 rounded-xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Bienvenue sur AlloAnime
          </h2>
          <p className="text-gray-300 text-lg max-w-3xl mx-auto">
            Découvrez une large sélection d'animés et dessins animés disponibles en français et en version originale. 
            Profitez d'une expérience de streaming optimale sur tous vos appareils : mobile, tablette, PC et TV.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
