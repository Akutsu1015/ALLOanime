import { useState } from 'react';
import { categories, getAnimesByCategory } from '../data/animeData';
import CategoryFilter from '../components/CategoryFilter';
import AnimeCard from '../components/AnimeCard';
import { Grid } from 'lucide-react';

const Categories = () => {
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const filteredAnimes = getAnimesByCategory(selectedCategory);

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <Grid className="w-8 h-8 text-red-500" />
            <h1 className="text-4xl font-bold text-white">
              Catégories
            </h1>
          </div>
          <p className="text-gray-400 text-lg">
            Explorez notre collection d'animés par catégorie
          </p>
        </div>

        {/* Category Filter */}
        <div className="mb-8">
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-400">
            <span className="text-white font-semibold">{filteredAnimes.length}</span> animé(s) trouvé(s)
            {selectedCategory !== 'Tous' && (
              <span> dans <span className="text-red-500 font-semibold">{selectedCategory}</span></span>
            )}
          </p>
        </div>

        {/* Anime Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAnimes.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>

        {/* Empty State */}
        {filteredAnimes.length === 0 && (
          <div className="text-center py-20">
            <Grid className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              Aucun animé trouvé
            </h3>
            <p className="text-gray-500">
              Essayez une autre catégorie
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Categories;
