import { v4 as uuidv4 } from 'uuid';
import db from '../config/database.js';
import scraperService from '../services/scraper.service.js';

class AnimeController {
  /**
   * Obtenir tous les animés
   */
  async getAll(req, res, next) {
    try {
      const { 
        category, 
        status, 
        year, 
        sort = 'created_at', 
        order = 'DESC',
        limit = 50,
        offset = 0 
      } = req.query;

      let query = `
        SELECT DISTINCT a.*, 
          GROUP_CONCAT(DISTINCT c.name) as categories,
          GROUP_CONCAT(DISTINCT l.code) as languages
        FROM animes a
        LEFT JOIN anime_categories ac ON a.id = ac.anime_id
        LEFT JOIN categories c ON ac.category_id = c.id
        LEFT JOIN anime_languages al ON a.id = al.anime_id
        LEFT JOIN languages l ON al.language_id = l.id
        WHERE 1=1
      `;

      const params = [];

      // Filtres
      if (category) {
        query += ` AND c.slug = ?`;
        params.push(category);
      }

      if (status) {
        query += ` AND a.status = ?`;
        params.push(status);
      }

      if (year) {
        query += ` AND a.year = ?`;
        params.push(year);
      }

      // Grouper et trier
      query += ` GROUP BY a.id ORDER BY a.${sort} ${order} LIMIT ? OFFSET ?`;
      params.push(parseInt(limit), parseInt(offset));

      const animes = db.prepare(query).all(...params);

      // Formater les résultats
      const formattedAnimes = animes.map(anime => ({
        ...anime,
        categories: anime.categories ? anime.categories.split(',') : [],
        languages: anime.languages ? anime.languages.split(',') : []
      }));

      res.json({
        success: true,
        count: formattedAnimes.length,
        data: formattedAnimes
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtenir un animé par ID
   */
  async getById(req, res, next) {
    try {
      const { id } = req.params;

      const anime = db.prepare(`
        SELECT a.*, 
          GROUP_CONCAT(DISTINCT c.name) as categories,
          GROUP_CONCAT(DISTINCT l.code) as languages,
          u.username as creator_username
        FROM animes a
        LEFT JOIN anime_categories ac ON a.id = ac.anime_id
        LEFT JOIN categories c ON ac.category_id = c.id
        LEFT JOIN anime_languages al ON a.id = al.anime_id
        LEFT JOIN languages l ON al.language_id = l.id
        LEFT JOIN users u ON a.created_by = u.id
        WHERE a.id = ?
        GROUP BY a.id
      `).get(id);

      if (!anime) {
        return res.status(404).json({
          success: false,
          message: 'Animé non trouvé'
        });
      }

      // Obtenir les vidéos
      const videos = db.prepare(`
        SELECT id, episode_number, title, thumbnail, duration, status, language
        FROM videos
        WHERE anime_id = ?
        ORDER BY episode_number ASC
      `).all(id);

      // Formater
      const formattedAnime = {
        ...anime,
        categories: anime.categories ? anime.categories.split(',') : [],
        languages: anime.languages ? anime.languages.split(',') : [],
        videos
      };

      res.json({
        success: true,
        data: formattedAnime
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Créer un animé
   */
  async create(req, res, next) {
    try {
      const {
        title,
        title_vo,
        description,
        long_description,
        year,
        episodes,
        duration,
        status,
        categories,
        languages,
        license_type
      } = req.body;

      const animeId = uuidv4();

      // Insérer l'animé
      db.prepare(`
        INSERT INTO animes (
          id, title, title_vo, description, long_description,
          year, episodes, duration, status, created_by, license_type
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        animeId, title, title_vo || null, description, long_description || null,
        year, episodes || 1, duration || '24 min', status || 'ongoing',
        req.user.id, license_type || 'personal'
      );

      // Ajouter les catégories
      if (categories && categories.length > 0) {
        // Vérifier que les catégories existent
        const validCategories = db.prepare(`
          SELECT id FROM categories WHERE slug IN (${categories.map(() => '?').join(',')})
        `).all(...categories);

        if (validCategories.length > 0) {
          const insertCat = db.prepare('INSERT INTO anime_categories (anime_id, category_id) VALUES (?, ?)');
          validCategories.forEach(cat => {
            insertCat.run(animeId, cat.id);
          });
        }
      }

      // Ajouter les langues
      if (languages && languages.length > 0) {
        // Vérifier que les langues existent
        const validLanguages = db.prepare(`
          SELECT id FROM languages WHERE code IN (${languages.map(() => '?').join(',')})
        `).all(...languages);

        if (validLanguages.length > 0) {
          const insertLang = db.prepare('INSERT INTO anime_languages (anime_id, language_id) VALUES (?, ?)');
          validLanguages.forEach(lang => {
            insertLang.run(animeId, lang.id);
          });
        }
      }

      // Récupérer l'animé créé
      const anime = db.prepare('SELECT * FROM animes WHERE id = ?').get(animeId);

      res.status(201).json({
        success: true,
        message: 'Animé créé avec succès',
        data: anime
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Mettre à jour un animé
   */
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const updates = req.body;

      // Vérifier que l'animé existe et appartient à l'utilisateur (ou admin)
      const anime = db.prepare('SELECT * FROM animes WHERE id = ?').get(id);

      if (!anime) {
        return res.status(404).json({
          success: false,
          message: 'Animé non trouvé'
        });
      }

      if (anime.created_by !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Non autorisé à modifier cet animé'
        });
      }

      // Construire la requête de mise à jour
      const allowedFields = ['title', 'title_vo', 'description', 'long_description', 
                            'year', 'episodes', 'duration', 'status', 'rating'];
      const updateFields = [];
      const values = [];

      for (const field of allowedFields) {
        if (updates[field] !== undefined) {
          updateFields.push(`${field} = ?`);
          values.push(updates[field]);
        }
      }

      if (updateFields.length > 0) {
        values.push(id);
        db.prepare(`
          UPDATE animes SET ${updateFields.join(', ')}
          WHERE id = ?
        `).run(...values);
      }

      // Mettre à jour les catégories si nécessaire
      if (updates.categories) {
        db.prepare('DELETE FROM anime_categories WHERE anime_id = ?').run(id);
        const categoryStmt = db.prepare(`
          INSERT INTO anime_categories (anime_id, category_id)
          SELECT ?, id FROM categories WHERE slug IN (${updates.categories.map(() => '?').join(',')})
        `);
        categoryStmt.run(id, ...updates.categories);
      }

      // Récupérer l'animé mis à jour
      const updatedAnime = db.prepare('SELECT * FROM animes WHERE id = ?').get(id);

      res.json({
        success: true,
        message: 'Animé mis à jour avec succès',
        data: updatedAnime
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Supprimer un animé
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;

      // Vérifier les permissions
      const anime = db.prepare('SELECT * FROM animes WHERE id = ?').get(id);

      if (!anime) {
        return res.status(404).json({
          success: false,
          message: 'Animé non trouvé'
        });
      }

      if (anime.created_by !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Non autorisé à supprimer cet animé'
        });
      }

      // Supprimer (cascade supprimera les relations)
      db.prepare('DELETE FROM animes WHERE id = ?').run(id);

      res.json({
        success: true,
        message: 'Animé supprimé avec succès'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Recherche full-text
   */
  async search(req, res, next) {
    try {
      const { q, limit = 20 } = req.query;

      if (!q || q.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'La requête doit contenir au moins 2 caractères'
        });
      }

      const results = db.prepare(`
        SELECT a.*, 
          GROUP_CONCAT(DISTINCT c.name) as categories
        FROM animes a
        JOIN animes_fts ON a.rowid = animes_fts.rowid
        LEFT JOIN anime_categories ac ON a.id = ac.anime_id
        LEFT JOIN categories c ON ac.category_id = c.id
        WHERE animes_fts MATCH ?
        GROUP BY a.id
        LIMIT ?
      `).all(q, parseInt(limit));

      const formattedResults = results.map(anime => ({
        ...anime,
        categories: anime.categories ? anime.categories.split(',') : []
      }));

      res.json({
        success: true,
        count: formattedResults.length,
        data: formattedResults
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Scraper les métadonnées
   */
  async scrapeMetadata(req, res, next) {
    try {
      const { id } = req.params;
      const { title } = req.body;

      const anime = db.prepare('SELECT * FROM animes WHERE id = ?').get(id);

      if (!anime) {
        return res.status(404).json({
          success: false,
          message: 'Animé non trouvé'
        });
      }

      // Scraper
      const searchTitle = title || anime.title;
      const scraped = await scraperService.smartScrape(searchTitle);

      if (!scraped) {
        return res.status(404).json({
          success: false,
          message: 'Aucune métadonnée trouvée'
        });
      }

      // Mettre à jour l'animé avec les données scrapées
      const { data, source } = scraped;
      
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
        id
      );

      // Enregistrer l'ID externe
      if (source === 'anilist' && data.id) {
        db.prepare(`
          INSERT OR REPLACE INTO external_ids (anime_id, provider, external_id)
          VALUES (?, 'anilist', ?)
        `).run(id, data.id.toString());
      }

      const updatedAnime = db.prepare('SELECT * FROM animes WHERE id = ?').get(id);

      res.json({
        success: true,
        message: `Métadonnées scrapées depuis ${source}`,
        data: updatedAnime
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AnimeController();
