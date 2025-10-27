import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchAnimes } from '../data/animeData';
import AnimeCard from '../components/AnimeCard';
import { Search as SearchIcon } from 'lucide-react';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState([]);

  useEffect(() => {
    const searchQuery = searchParams.get('q');
    if (searchQuery) {
      setQuery(searchQuery);
      setResults(searchAnimes(searchQuery));
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query });
      setResults(searchAnimes(query));
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <SearchIcon className="w-8 h-8 text-red-500" />
            <h1 className="text-4xl font-bold text-white">
              Recherche
            </h1>
          </div>
          <p className="text-gray-400 text-lg">
            Trouvez vos animés préférés
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative max-w-2xl">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un animé, une catégorie..."
              className="w-full px-6 py-4 pl-14 bg-gray-900 border-2 border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all text-lg"
            />
            <SearchIcon className="absolute left-5 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-500" />
            <button
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 px-6 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors"
            >
              Rechercher
            </button>
          </div>
        </form>

        {/* Results */}
        {query && (
          <>
            <div className="mb-6">
              <p className="text-gray-400">
                <span className="text-white font-semibold">{results.length}</span> résultat(s) pour 
                <span className="text-red-500 font-semibold"> "{query}"</span>
              </p>
            </div>

            {results.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {results.map((anime) => (
                  <AnimeCard key={anime.id} anime={anime} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <SearchIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-400 mb-2">
                  Aucun résultat trouvé
                </h3>
                <p className="text-gray-500">
                  Essayez avec d'autres mots-clés
                </p>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!query && (
          <div className="text-center py-20">
            <SearchIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              Commencez votre recherche
            </h3>
            <p className="text-gray-500">
              Entrez le nom d'un animé ou une catégorie
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
