import express from 'express';
import animeController from '../controllers/anime.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateRequest, schemas } from '../middleware/validation.js';

const router = express.Router();

router.get('/', animeController.getAll.bind(animeController));
router.get('/search', animeController.search.bind(animeController));
router.get('/:id', animeController.getById.bind(animeController));

router.post(
  '/',
  protect,
  validateRequest(schemas.createAnime),
  animeController.create.bind(animeController)
);

router.put(
  '/:id',
  protect,
  validateRequest(schemas.updateAnime),
  animeController.update.bind(animeController)
);

router.delete(
  '/:id',
  protect,
  animeController.delete.bind(animeController)
);

router.post(
  '/:id/scrape',
  protect,
  authorize('admin', 'moderator'),
  animeController.scrapeMetadata.bind(animeController)
);

export default router;
