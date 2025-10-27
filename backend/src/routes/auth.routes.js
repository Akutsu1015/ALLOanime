import express from 'express';
import authController from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { validateRequest, schemas } from '../middleware/validation.js';

const router = express.Router();

router.post('/register', validateRequest(schemas.register), authController.register.bind(authController));
router.post('/login', validateRequest(schemas.login), authController.login.bind(authController));
router.get('/me', protect, authController.getMe.bind(authController));

export default router;
