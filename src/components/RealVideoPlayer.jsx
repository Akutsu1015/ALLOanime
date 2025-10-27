import { useRef, useEffect } from 'react';
import { streamAPI } from '../services/api';

const RealVideoPlayer = ({ videoId, onProgress }) => {
  const videoRef = useRef(null);
  const videoUrl = streamAPI.getVideoUrl(videoId);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Sauvegarder la progression toutes les 5 secondes
    const saveProgress = () => {
      if (video.duration && video.currentTime) {
        const progress = video.currentTime / video.duration;
        const completed = progress > 0.9; // 90% = completed
        
        if (onProgress) {
          onProgress({ progress, completed });
        }

        // Sauvegarder côté serveur
        streamAPI.updateProgress(videoId, { progress, completed })
          .catch(err => console.error('Failed to save progress:', err));
      }
    };

    const interval = setInterval(saveProgress, 5000);

    // Sauvegarder à la fin
    video.addEventListener('ended', () => {
      streamAPI.updateProgress(videoId, { progress: 1, completed: true })
        .catch(err => console.error('Failed to save completion:', err));
    });

    return () => {
      clearInterval(interval);
      saveProgress(); // Sauvegarder une dernière fois
    };
  }, [videoId, onProgress]);

  return (
    <div className="relative aspect-video bg-black rounded-lg overflow-hidden shadow-2xl">
      <video
        ref={videoRef}
        className="w-full h-full"
        controls
        autoPlay
        preload="metadata"
      >
        <source src={videoUrl} type="video/mp4" />
        Votre navigateur ne supporte pas la lecture vidéo.
      </video>
    </div>
  );
};

export default RealVideoPlayer;
