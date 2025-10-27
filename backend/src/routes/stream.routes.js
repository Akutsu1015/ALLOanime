import express from 'express';
import streamController from '../controllers/stream.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Streaming (optionnellement protégé)
router.get('/video/:id', streamController.streamVideo.bind(streamController));
router.get('/thumbnail/:id', streamController.getThumbnail.bind(streamController));
router.get('/info/:id', streamController.getVideoInfo.bind(streamController));

// Progress tracking (nécessite authentification)
router.post('/progress/:id', protect, streamController.updateProgress.bind(streamController));
router.get('/history', protect, streamController.getWatchHistory.bind(streamController));

export default router;
