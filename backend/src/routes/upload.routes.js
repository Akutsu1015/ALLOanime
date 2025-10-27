import express from 'express';
import uploadController from '../controllers/upload.controller.js';
import { protect } from '../middleware/auth.js';
import { uploadVideo, checkLicense, legalWarning } from '../middleware/upload.js';

const router = express.Router();

router.post(
  '/video',
  protect,
  uploadVideo.single('video'),
  uploadController.uploadVideo.bind(uploadController)
);

router.post(
  '/validate',
  protect,
  uploadController.validateFile.bind(uploadController)
);

router.get(
  '/status/:id',
  protect,
  uploadController.getUploadStatus.bind(uploadController)
);

router.get(
  '/my-uploads',
  protect,
  uploadController.getUserUploads.bind(uploadController)
);

export default router;
