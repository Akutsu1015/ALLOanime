import fs from 'fs';
import path from 'path';
import db from '../config/database.js';

class StreamController {
  /**
   * Stream une vidéo avec support des range requests
   */
  async streamVideo(req, res, next) {
    try {
      const { id } = req.params;

      // Obtenir la vidéo
      const video = db.prepare(`
        SELECT v.*, a.title as anime_title
        FROM videos v
        JOIN animes a ON v.anime_id = a.id
        WHERE v.id = ?
      `).get(id);

      if (!video) {
        return res.status(404).json({
          success: false,
          message: 'Vidéo non trouvée'
        });
      }

      if (video.status !== 'ready') {
        return res.status(202).json({
          success: false,
          message: 'Vidéo en cours de traitement',
          status: video.status
        });
      }

      const videoPath = video.filepath;

      // Vérifier que le fichier existe
      if (!fs.existsSync(videoPath)) {
        return res.status(404).json({
          success: false,
          message: 'Fichier vidéo introuvable'
        });
      }

      const stat = fs.statSync(videoPath);
      const fileSize = stat.size;
      const range = req.headers.range;

      // Enregistrer la vue (si utilisateur connecté)
      if (req.user) {
        this.trackWatchHistory(req.user.id, id).catch(console.error);
      }

      if (range) {
        // Range request - streaming partiel
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(videoPath, { start, end });

        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunksize,
          'Content-Type': 'video/mp4',
          'Cache-Control': 'public, max-age=3600'
        });

        file.pipe(res);
      } else {
        // Requête complète
        res.writeHead(200, {
          'Content-Length': fileSize,
          'Content-Type': 'video/mp4',
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=3600'
        });

        fs.createReadStream(videoPath).pipe(res);
      }
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtenir une thumbnail
   */
  async getThumbnail(req, res, next) {
    try {
      const { id } = req.params;

      const video = db.prepare('SELECT thumbnail FROM videos WHERE id = ?').get(id);

      if (!video || !video.thumbnail) {
        return res.status(404).json({
          success: false,
          message: 'Thumbnail non trouvée'
        });
      }

      const thumbnailPath = video.thumbnail;

      if (!fs.existsSync(thumbnailPath)) {
        return res.status(404).json({
          success: false,
          message: 'Fichier thumbnail introuvable'
        });
      }

      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      
      fs.createReadStream(thumbnailPath).pipe(res);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtenir les informations d'une vidéo
   */
  async getVideoInfo(req, res, next) {
    try {
      const { id } = req.params;

      const video = db.prepare(`
        SELECT v.*, a.title as anime_title, a.title_vo
        FROM videos v
        JOIN animes a ON v.anime_id = a.id
        WHERE v.id = ?
      `).get(id);

      if (!video) {
        return res.status(404).json({
          success: false,
          message: 'Vidéo non trouvée'
        });
      }

      res.json({
        success: true,
        data: video
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Mettre à jour la progression de visionnage
   */
  async updateProgress(req, res, next) {
    try {
      const { id } = req.params;
      const { progress, completed = false } = req.body;

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentification requise'
        });
      }

      db.prepare(`
        INSERT INTO watch_history (id, user_id, video_id, progress, completed)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(user_id, video_id) DO UPDATE SET
          progress = ?,
          completed = ?,
          last_watched_at = CURRENT_TIMESTAMP
      `).run(
        require('uuid').v4(),
        req.user.id,
        id,
        progress,
        completed ? 1 : 0,
        progress,
        completed ? 1 : 0
      );

      res.json({
        success: true,
        message: 'Progression mise à jour'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Tracker l'historique de visionnage
   */
  async trackWatchHistory(userId, videoId) {
    try {
      db.prepare(`
        INSERT INTO watch_history (id, user_id, video_id, progress, completed)
        VALUES (?, ?, ?, 0, 0)
        ON CONFLICT(user_id, video_id) DO UPDATE SET
          last_watched_at = CURRENT_TIMESTAMP
      `).run(require('uuid').v4(), userId, videoId);
    } catch (error) {
      console.error('Erreur tracking:', error);
    }
  }

  /**
   * Obtenir l'historique de visionnage
   */
  async getWatchHistory(req, res, next) {
    try {
      const history = db.prepare(`
        SELECT 
          wh.*,
          v.episode_number,
          v.thumbnail,
          a.id as anime_id,
          a.title as anime_title,
          a.image as anime_image
        FROM watch_history wh
        JOIN videos v ON wh.video_id = v.id
        JOIN animes a ON v.anime_id = a.id
        WHERE wh.user_id = ?
        ORDER BY wh.last_watched_at DESC
        LIMIT 50
      `).all(req.user.id);

      res.json({
        success: true,
        count: history.length,
        data: history
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new StreamController();
