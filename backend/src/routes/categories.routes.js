import express from 'express';
import db from '../config/database.js';

const router = express.Router();

// Obtenir toutes les catégories
router.get('/', (req, res, next) => {
  try {
    const categories = db.prepare(`
      SELECT c.*, COUNT(ac.anime_id) as anime_count
      FROM categories c
      LEFT JOIN anime_categories ac ON c.id = ac.category_id
      GROUP BY c.id
      ORDER BY c.name
    `).all();

    res.json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    next(error);
  }
});

// Obtenir une catégorie par slug
router.get('/:slug', (req, res, next) => {
  try {
    const { slug } = req.params;

    const category = db.prepare(`
      SELECT c.*, COUNT(ac.anime_id) as anime_count
      FROM categories c
      LEFT JOIN anime_categories ac ON c.id = ac.category_id
      WHERE c.slug = ?
      GROUP BY c.id
    `).get(slug);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Catégorie non trouvée'
      });
    }

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    next(error);
  }
});

export default router;
