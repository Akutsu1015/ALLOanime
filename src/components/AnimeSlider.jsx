import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useRef } from 'react';
import AnimeCard from './AnimeCard';

const AnimeSlider = ({ title, animes }) => {
  const scrollContainerRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const checkScrollPosition = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.clientWidth * 0.8;
      const newScrollLeft = direction === 'left' 
        ? scrollContainerRef.current.scrollLeft - scrollAmount
        : scrollContainerRef.current.scrollLeft + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
      
      setTimeout(checkScrollPosition, 300);
    }
  };

  return (
    <div className="space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl md:text-3xl font-bold text-white">
          {title}
        </h2>
        <div className="flex space-x-2">
          <button
            onClick={() => scroll('left')}
            className={`p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors ${
              !showLeftArrow && 'opacity-50 cursor-not-allowed'
            }`}
            disabled={!showLeftArrow}
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
          <button
            onClick={() => scroll('right')}
            className={`p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors ${
              !showRightArrow && 'opacity-50 cursor-not-allowed'
            }`}
            disabled={!showRightArrow}
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>

      {/* Slider */}
      <div className="relative">
        <div
          ref={scrollContainerRef}
          onScroll={checkScrollPosition}
          className="flex overflow-x-auto space-x-4 pb-4 scrollbar-hide snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {animes.map((anime) => (
            <div 
              key={anime.id} 
              className="flex-none w-64 snap-start"
            >
              <AnimeCard anime={anime} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnimeSlider;
