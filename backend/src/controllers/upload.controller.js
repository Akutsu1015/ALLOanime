import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import db from '../config/database.js';
import ffmpegService from '../services/ffmpeg.service.js';
import scraperService from '../services/scraper.service.js';

class UploadController {
  /**
   * Upload une vidéo
   */
  async uploadVideo(req, res, next) {
    try {
      console.log('📤 Upload video request received');
      console.log('Body:', req.body);
      console.log('File:', req.file ? req.file.originalname : 'No file');

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Aucun fichier uploadé'
        });
      }

      const { anime_id, episode_number, language = 'fr', auto_scrape = 'true' } = req.body;
      const videoId = uuidv4();
      const jobId = uuidv4();

      console.log('🔍 Checking anime_id:', anime_id);

      // Vérifier que l'anime existe
      if (!anime_id) {
        console.error('❌ anime_id is missing');
        return res.status(400).json({
          success: false,
          message: 'anime_id est requis'
        });
      }

      const animeExists = db.prepare('SELECT id FROM animes WHERE id = ?').get(anime_id);
      console.log('Anime exists:', animeExists);
      
      if (!animeExists) {
        console.error('❌ Anime not found in database');
        return res.status(404).json({
          success: false,
          message: 'Anime non trouvé'
        });
      }

      console.log('✅ Anime validated, creating video entry first');

      // Créer l'entrée vidéo EN PREMIER
      db.prepare(`
        INSERT INTO videos (
          id, anime_id, episode_number, original_filename, 
          filename, filepath, status, language
        ) VALUES (?, ?, ?, ?, ?, ?, 'processing', ?)
      `).run(
        videoId,
        anime_id,
        episode_number || 1,
        req.file.originalname,
        req.file.filename,
        req.file.path,
        language
      );

      console.log('✅ Video entry created, now creating job');

      // Créer le job d'upload APRÈS
      db.prepare(`
        INSERT INTO upload_jobs (id, user_id, anime_id, video_id, status, progress)
        VALUES (?, ?, ?, ?, 'validating', 0)
      `).run(jobId, req.user.id, anime_id, videoId);

      console.log('✅ Job created successfully');

      // Réponse immédiate
      res.status(202).json({
        success: true,
        message: 'Upload démarré, traitement en cours',
        data: {
          video_id: videoId,
          job_id: jobId,
          status: 'processing'
        }
      });

      // Traitement asynchrone
      this.processVideo(videoId, jobId, req.file, anime_id, auto_scrape === 'true')
        .catch(error => {
          console.error('Erreur traitement vidéo:', error);
          db.prepare(`
            UPDATE videos SET status = 'failed', error_message = ?
            WHERE id = ?
          `).run(error.message, videoId);
          
          db.prepare(`
            UPDATE upload_jobs SET status = 'failed', error_message = ?
            WHERE id = ?
          `).run(error.message, jobId);
        });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Traiter une vidéo (asynchrone)
   */
  async processVideo(videoId, jobId, file, animeId, autoScrape) {
    try {
      console.log(`🎬 Traitement vidéo ${videoId} démarré`);

      // 1. Validation
      db.prepare('UPDATE upload_jobs SET status = ?, progress = ? WHERE id = ?')
        .run('validating', 10, jobId);

      const validation = await ffmpegService.validateVideo(file.path);
      if (!validation.valid) {
        throw new Error(`Validation échouée: ${validation.error}`);
      }

      // 2. Extraction métadonnées vidéo
      const metadata = validation.metadata;
      db.prepare(`
        UPDATE videos SET 
          duration = ?,
          format = ?,
          resolution = ?,
          bitrate = ?,
          size = ?
        WHERE id = ?
      `).run(
        metadata.duration,
        metadata.format,
        `${metadata.video.width}x${metadata.video.height}`,
        metadata.bitrate,
        metadata.size,
        videoId
      );

      // 3. Conversion si nécessaire
      const needsConversion = !file.mimetype.includes('mp4');
      let finalPath = file.path;

      if (needsConversion) {
        console.log('🔄 Conversion en MP4...');
        db.prepare('UPDATE upload_jobs SET status = ?, progress = ? WHERE id = ?')
          .run('converting', 30, jobId);

        const videoDir = process.env.VIDEO_DIR || './videos';
        await fs.mkdir(videoDir, { recursive: true });

        const outputPath = path.join(videoDir, `${videoId}.mp4`);
        
        await ffmpegService.convertToMP4(file.path, outputPath, (progress) => {
          const currentProgress = 30 + (progress.percent || 0) * 0.4; // 30-70%
          db.prepare('UPDATE upload_jobs SET progress = ? WHERE id = ?')
            .run(currentProgress, jobId);
        });

        finalPath = outputPath;
        
        // Supprimer le fichier original
        await fs.unlink(file.path).catch(() => {});
        
        // Mettre à jour le chemin
        db.prepare('UPDATE videos SET filepath = ?, format = ? WHERE id = ?')
          .run(outputPath, 'mp4', videoId);
      }

      // 4. Génération thumbnail
      console.log('📸 Génération thumbnail...');
      db.prepare('UPDATE upload_jobs SET status = ?, progress = ? WHERE id = ?')
        .run('generating_thumbnail', 70, jobId);

      const thumbnailDir = process.env.THUMBNAIL_DIR || './thumbnails';
      await fs.mkdir(thumbnailDir, { recursive: true });

      const thumbnailPath = path.join(thumbnailDir, `${videoId}.jpg`);
      await ffmpegService.generateThumbnail(finalPath, thumbnailPath);
      
      db.prepare('UPDATE videos SET thumbnail = ? WHERE id = ?')
        .run(thumbnailPath, videoId);

      // 5. Scraping métadonnées (si demandé et pas déjà fait)
      if (autoScrape && animeId) {
        console.log('🔍 Scraping métadonnées...');
        db.prepare('UPDATE upload_jobs SET status = ?, progress = ? WHERE id = ?')
          .run('scraping', 85, jobId);

        const anime = db.prepare('SELECT title, long_description FROM animes WHERE id = ?')
          .get(animeId);

        if (anime && !anime.long_description) {
          try {
            const titleToSearch = scraperService.extractTitleFromFilename(file.originalname);
            const scraped = await scraperService.smartScrape(titleToSearch);
            
            if (scraped) {
              const { data } = scraped;
              db.prepare(`
                UPDATE animes SET
                  title_vo = COALESCE(?, title_vo),
                  long_description = COALESCE(?, long_description),
                  year = COALESCE(?, year),
                  rating = COALESCE(?, rating),
                  image = COALESCE(?, image),
                  banner = COALESCE(?, banner)
                WHERE id = ?
              `).run(
                data.titleEnglish || data.title,
                data.description,
                data.year,
                data.rating,
                data.image,
                data.banner,
                animeId
              );
            }
          } catch (scrapError) {
            console.warn('Scraping échoué:', scrapError.message);
          }
        }
      }

      // 6. Finalisation
      db.prepare('UPDATE videos SET status = ? WHERE id = ?')
        .run('ready', videoId);

      db.prepare('UPDATE upload_jobs SET status = ?, progress = ? WHERE id = ?')
        .run('completed', 100, jobId);

      console.log(`✅ Traitement vidéo ${videoId} terminé avec succès`);

    } catch (error) {
      console.error(`❌ Erreur traitement vidéo ${videoId}:`, error);
      throw error;
    }
  }

  /**
   * Obtenir le statut d'un upload
   */
  async getUploadStatus(req, res, next) {
    try {
      const { id } = req.params;

      const job = db.prepare(`
        SELECT uj.*, v.status as video_status, v.thumbnail
        FROM upload_jobs uj
        LEFT JOIN videos v ON uj.video_id = v.id
        WHERE uj.id = ?
      `).get(id);

      if (!job) {
        return res.status(404).json({
          success: false,
          message: 'Job non trouvé'
        });
      }

      res.json({
        success: true,
        data: job
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Valider un fichier avant upload
   */
  async validateFile(req, res, next) {
    try {
      const { filename, size } = req.body;

      const errors = [];

      // Vérifier l'extension
      const ext = path.extname(filename).toLowerCase();
      const allowedExts = ['.mp4', '.avi', '.mkv', '.mov', '.webm', '.mpeg'];
      
      if (!allowedExts.includes(ext)) {
        errors.push(`Extension ${ext} non supportée`);
      }

      // Vérifier la taille
      const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 * 1024;
      if (size > maxSize) {
        errors.push(`Fichier trop volumineux (max: ${Math.round(maxSize / 1024 / 1024 / 1024)}GB)`);
      }

      // Extraire le titre
      const extractedTitle = scraperService.extractTitleFromFilename(filename);
      const episodeNumber = scraperService.extractEpisodeNumber(filename);

      res.json({
        success: errors.length === 0,
        errors,
        suggestions: {
          title: extractedTitle,
          episode: episodeNumber
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtenir tous les uploads de l'utilisateur
   */
  async getUserUploads(req, res, next) {
    try {
      const uploads = db.prepare(`
        SELECT 
          uj.*,
          v.original_filename,
          v.thumbnail,
          a.title as anime_title
        FROM upload_jobs uj
        LEFT JOIN videos v ON uj.video_id = v.id
        LEFT JOIN animes a ON uj.anime_id = a.id
        WHERE uj.user_id = ?
        ORDER BY uj.created_at DESC
        LIMIT 50
      `).all(req.user.id);

      res.json({
        success: true,
        count: uploads.length,
        data: uploads
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new UploadController();
