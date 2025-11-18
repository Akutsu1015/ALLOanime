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
    const handleEnded = () => {
      streamAPI.updateProgress(videoId, { progress: 1, completed: true })
        .catch(err => console.error('Failed to save completion:', err));
    };

    video.addEventListener('ended', handleEnded);

    // Raccourcis clavier
    const handleKeyDown = (e) => {
      // Ignorer si on est dans un input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          if (video.paused) {
            video.play();
          } else {
            video.pause();
          }
          break;
        case 'arrowleft':
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 10);
          break;
        case 'arrowright':
          e.preventDefault();
          video.currentTime = Math.min(video.duration, video.currentTime + 10);
          break;
        case 'arrowup':
          e.preventDefault();
          video.volume = Math.min(1, video.volume + 0.1);
          break;
        case 'arrowdown':
          e.preventDefault();
          video.volume = Math.max(0, video.volume - 0.1);
          break;
        case 'm':
          e.preventDefault();
          video.muted = !video.muted;
          break;
        case 'f':
          e.preventDefault();
          if (!document.fullscreenElement) {
            video.requestFullscreen().catch(err => console.error('Fullscreen error:', err));
          } else {
            document.exitFullscreen();
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearInterval(interval);
      video.removeEventListener('ended', handleEnded);
      window.removeEventListener('keydown', handleKeyDown);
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
