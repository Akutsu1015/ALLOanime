import { useState } from 'react';

const CategoryFilter = ({ categories, selectedCategory, onCategoryChange }) => {
  const [showAll, setShowAll] = useState(false);

  const displayedCategories = showAll ? categories : categories.slice(0, 8);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => onCategoryChange('Tous')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            selectedCategory === 'Tous'
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/50'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          Tous
        </button>
        
        {displayedCategories.map((category) => (
          <button
            key={category}
            onClick={() => onCategoryChange(category)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              selectedCategory === category
                ? 'bg-red-500 text-white shadow-lg shadow-red-500/50'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {category}
          </button>
        ))}
        
        {categories.length > 8 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="px-4 py-2 rounded-lg font-medium bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
          >
            {showAll ? 'Moins' : `+${categories.length - 8} Plus`}
          </button>
        )}
      </div>
    </div>
  );
};

export default CategoryFilter;
