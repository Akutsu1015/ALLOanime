import { useState } from 'react';
import { Play, Volume2, VolumeX, Maximize, Settings } from 'lucide-react';

const VideoPlayer = ({ anime, currentEpisode = 1 }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(anime.languages[0]);

  return (
    <div className="space-y-4">
      {/* Video Player */}
      <div className="relative aspect-video bg-black rounded-lg overflow-hidden shadow-2xl">
        {/* Placeholder for video player */}
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
          {!isPlaying ? (
            <button
              onClick={() => setIsPlaying(true)}
              className="group"
            >
              <div className="w-20 h-20 flex items-center justify-center rounded-full bg-red-500 hover:bg-red-600 transition-all transform group-hover:scale-110 shadow-2xl">
                <Play className="w-10 h-10 text-white fill-current ml-1" />
              </div>
            </button>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="animate-pulse">
                  <Play className="w-16 h-16 text-white mx-auto" />
                </div>
                <p className="text-white text-lg">
                  Lecture en cours... (Player de démonstration)
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="text-white hover:text-red-500 transition-colors"
              >
                <Play className="w-6 h-6" />
              </button>
              <button 
                onClick={() => setIsMuted(!isMuted)}
                className="text-white hover:text-red-500 transition-colors"
              >
                {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
              </button>
              <span className="text-white text-sm">
                00:00 / 24:00
              </span>
            </div>

            <div className="flex items-center space-x-4">
              <button className="text-white hover:text-red-500 transition-colors">
                <Settings className="w-6 h-6" />
              </button>
              <button className="text-white hover:text-red-500 transition-colors">
                <Maximize className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full w-1/3 bg-red-500"></div>
          </div>
        </div>

        {/* Top info overlay */}
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/90 to-transparent p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold text-lg">
                {anime.title}
              </h3>
              <p className="text-gray-300 text-sm">
                Épisode {currentEpisode} - {selectedLanguage}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Episode and Language Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Language Selection */}
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-white font-semibold mb-3">Langue</h3>
          <div className="flex gap-2">
            {anime.languages.map((lang) => (
              <button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  selectedLanguage === lang
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Episode Selection Preview */}
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-white font-semibold mb-3">Épisodes</h3>
          <div className="flex items-center space-x-2 text-gray-300">
            <span>Épisode actuel:</span>
            <span className="px-3 py-1 bg-red-500 text-white rounded font-semibold">
              {currentEpisode} / {anime.episodes}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
