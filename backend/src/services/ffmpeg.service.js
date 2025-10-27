import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';
import { promisify } from 'util';

const stat = promisify(fs.stat);
const unlink = promisify(fs.unlink);

class FFmpegService {
  constructor() {
    const ffmpegPath = process.env.FFMPEG_PATH || 'ffmpeg';
    const ffprobePath = process.env.FFPROBE_PATH || 'ffprobe';
    
    ffmpeg.setFfmpegPath(ffmpegPath);
    ffmpeg.setFfprobePath(ffprobePath);
  }

  /**
   * Obtenir les métadonnées d'une vidéo
   */
  async getVideoMetadata(filePath) {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) {
          reject(err);
        } else {
          const videoStream = metadata.streams.find(s => s.codec_type === 'video');
          const audioStream = metadata.streams.find(s => s.codec_type === 'audio');
          
          resolve({
            duration: metadata.format.duration,
            size: metadata.format.size,
            bitrate: metadata.format.bit_rate,
            format: metadata.format.format_name,
            video: videoStream ? {
              codec: videoStream.codec_name,
              width: videoStream.width,
              height: videoStream.height,
              fps: eval(videoStream.r_frame_rate),
              bitrate: videoStream.bit_rate
            } : null,
            audio: audioStream ? {
              codec: audioStream.codec_name,
              bitrate: audioStream.bit_rate,
              sampleRate: audioStream.sample_rate,
              channels: audioStream.channels
            } : null
          });
        }
      });
    });
  }

  /**
   * Convertir une vidéo en MP4 optimisé
   */
  async convertToMP4(inputPath, outputPath, onProgress) {
    return new Promise((resolve, reject) => {
      const metadata = this.getVideoMetadata(inputPath);
      
      ffmpeg(inputPath)
        .outputOptions([
          '-c:v libx264',           // Codec vidéo H.264
          '-preset medium',          // Équilibre vitesse/qualité
          '-crf 23',                // Qualité constante (18-28, 23 = bon équilibre)
          '-c:a aac',               // Codec audio AAC
          '-b:a 128k',              // Bitrate audio
          '-movflags +faststart',   // Optimisation pour streaming
          '-pix_fmt yuv420p'        // Format pixel compatible
        ])
        .output(outputPath)
        .on('start', (commandLine) => {
          console.log('FFmpeg command:', commandLine);
        })
        .on('progress', (progress) => {
          if (onProgress) {
            onProgress({
              percent: progress.percent || 0,
              currentFps: progress.currentFps,
              currentKbps: progress.currentKbps,
              timemark: progress.timemark
            });
          }
        })
        .on('end', async () => {
          try {
            const stats = await stat(outputPath);
            resolve({
              success: true,
              outputPath,
              size: stats.size
            });
          } catch (err) {
            reject(err);
          }
        })
        .on('error', (err) => {
          reject(err);
        })
        .run();
    });
  }

  /**
   * Générer une thumbnail à partir d'une vidéo
   */
  async generateThumbnail(videoPath, outputPath, timestamp = '00:00:05') {
    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .screenshots({
          timestamps: [timestamp],
          filename: path.basename(outputPath),
          folder: path.dirname(outputPath),
          size: '1280x720'
        })
        .on('end', () => {
          resolve({ success: true, path: outputPath });
        })
        .on('error', (err) => {
          reject(err);
        });
    });
  }

  /**
   * Générer plusieurs thumbnails (pour preview)
   */
  async generateMultipleThumbnails(videoPath, outputDir, count = 6) {
    try {
      const metadata = await this.getVideoMetadata(videoPath);
      const duration = metadata.duration;
      const interval = duration / (count + 1);
      
      const thumbnails = [];
      
      for (let i = 1; i <= count; i++) {
        const timestamp = interval * i;
        const outputPath = path.join(outputDir, `thumb_${i}.jpg`);
        
        await this.generateThumbnail(videoPath, outputPath, timestamp);
        thumbnails.push(outputPath);
      }
      
      return thumbnails;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Vérifier si un fichier est une vidéo valide
   */
  async validateVideo(filePath) {
    try {
      const metadata = await this.getVideoMetadata(filePath);
      
      // Vérifications basiques
      if (!metadata.video) {
        return { valid: false, error: 'Aucun stream vidéo détecté' };
      }
      
      if (!metadata.duration || metadata.duration < 1) {
        return { valid: false, error: 'Durée invalide' };
      }
      
      if (metadata.video.width < 320 || metadata.video.height < 240) {
        return { valid: false, error: 'Résolution trop faible (minimum 320x240)' };
      }
      
      return { valid: true, metadata };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  /**
   * Extraire des frames pour analyse
   */
  async extractFrames(videoPath, outputDir, count = 3) {
    try {
      const metadata = await this.getVideoMetadata(videoPath);
      const duration = metadata.duration;
      
      // Extraire des frames à différents moments
      const timestamps = [
        duration * 0.1,  // 10%
        duration * 0.5,  // 50%
        duration * 0.9   // 90%
      ].slice(0, count);
      
      const frames = [];
      
      for (let i = 0; i < timestamps.length; i++) {
        const outputPath = path.join(outputDir, `frame_${i}.jpg`);
        await this.generateThumbnail(videoPath, outputPath, timestamps[i]);
        frames.push(outputPath);
      }
      
      return frames;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Créer une version optimisée pour streaming
   */
  async createStreamingVersion(inputPath, outputPath, quality = 'medium') {
    const qualityPresets = {
      low: { width: 640, bitrate: '500k', audioBitrate: '96k' },
      medium: { width: 1280, bitrate: '2000k', audioBitrate: '128k' },
      high: { width: 1920, bitrate: '5000k', audioBitrate: '192k' }
    };
    
    const preset = qualityPresets[quality] || qualityPresets.medium;
    
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .outputOptions([
          `-vf scale=${preset.width}:-2`,
          '-c:v libx264',
          '-preset fast',
          `-b:v ${preset.bitrate}`,
          '-c:a aac',
          `-b:a ${preset.audioBitrate}`,
          '-movflags +faststart'
        ])
        .output(outputPath)
        .on('end', () => resolve({ success: true, outputPath }))
        .on('error', reject)
        .run();
    });
  }
}

export default new FFmpegService();
