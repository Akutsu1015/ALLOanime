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

  /**
   * Générer plusieurs qualités d'une vidéo (480p, 720p, 1080p)
   */
  async generateMultipleQualities(inputPath, outputDir, onProgress) {
    try {
      // Obtenir les métadonnées de la vidéo source
      const metadata = await this.getVideoMetadata(inputPath);
      const sourceHeight = metadata.video.height;

      // Définir les qualités à générer selon la résolution source
      const qualitySettings = {
        '480p': { height: 480, bitrate: '1000k', audioBitrate: '96k' },
        '720p': { height: 720, bitrate: '2500k', audioBitrate: '128k' },
        '1080p': { height: 1080, bitrate: '5000k', audioBitrate: '192k' }
      };

      // Ne générer que les qualités inférieures ou égales à la source
      const qualitiesToGenerate = Object.entries(qualitySettings)
        .filter(([name, settings]) => settings.height <= sourceHeight);

      const results = {};

      // Générer chaque qualité
      for (const [qualityName, settings] of qualitiesToGenerate) {
        const outputPath = path.join(outputDir, `video_${qualityName}.mp4`);

        if (onProgress) {
          onProgress({ quality: qualityName, status: 'converting' });
        }

        await new Promise((resolve, reject) => {
          ffmpeg(inputPath)
            .outputOptions([
              `-vf scale=-2:${settings.height}`, // Maintenir l'aspect ratio
              '-c:v libx264',
              '-preset medium',
              `-b:v ${settings.bitrate}`,
              '-maxrate ' + (parseInt(settings.bitrate) * 1.5) + 'k',
              '-bufsize ' + (parseInt(settings.bitrate) * 2) + 'k',
              '-c:a aac',
              `-b:a ${settings.audioBitrate}`,
              '-movflags +faststart',
              '-pix_fmt yuv420p'
            ])
            .output(outputPath)
            .on('start', (commandLine) => {
              console.log(`Generating ${qualityName}:`, commandLine);
            })
            .on('progress', (progress) => {
              if (onProgress) {
                onProgress({
                  quality: qualityName,
                  status: 'converting',
                  percent: progress.percent || 0
                });
              }
            })
            .on('end', async () => {
              try {
                const stats = await stat(outputPath);
                results[qualityName] = {
                  path: outputPath,
                  size: stats.size,
                  height: settings.height
                };

                if (onProgress) {
                  onProgress({
                    quality: qualityName,
                    status: 'completed',
                    percent: 100
                  });
                }

                resolve();
              } catch (err) {
                reject(err);
              }
            })
            .on('error', (err) => {
              if (onProgress) {
                onProgress({
                  quality: qualityName,
                  status: 'failed',
                  error: err.message
                });
              }
              reject(err);
            })
            .run();
        });
      }

      return {
        success: true,
        qualities: results,
        sourceHeight: sourceHeight
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Convertir une vidéo spécifique à une résolution donnée
   */
  async convertToQuality(inputPath, outputPath, height, onProgress) {
    const qualitySettings = {
      480: { bitrate: '1000k', audioBitrate: '96k' },
      720: { bitrate: '2500k', audioBitrate: '128k' },
      1080: { bitrate: '5000k', audioBitrate: '192k' },
      1440: { bitrate: '8000k', audioBitrate: '192k' },
      2160: { bitrate: '15000k', audioBitrate: '256k' }
    };

    const settings = qualitySettings[height] || qualitySettings[720];

    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .outputOptions([
          `-vf scale=-2:${height}`,
          '-c:v libx264',
          '-preset medium',
          `-b:v ${settings.bitrate}`,
          '-c:a aac',
          `-b:a ${settings.audioBitrate}`,
          '-movflags +faststart',
          '-pix_fmt yuv420p'
        ])
        .output(outputPath)
        .on('progress', (progress) => {
          if (onProgress) {
            onProgress({
              percent: progress.percent || 0,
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
              size: stats.size,
              height
            });
          } catch (err) {
            reject(err);
          }
        })
        .on('error', reject)
        .run();
    });
  }
}

export default new FFmpegService();
