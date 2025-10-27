import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import db from '../config/database.js';

class AuthController {
  /**
   * Inscription
   */
  async register(req, res, next) {
    try {
      const { username, email, password } = req.body;

      // Vérifier si l'utilisateur existe
      const existingUser = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?')
        .get(email, username);

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Un utilisateur avec cet email ou nom d\'utilisateur existe déjà'
        });
      }

      // Hasher le mot de passe
      const hashedPassword = await bcrypt.hash(password, 10);

      // Créer l'utilisateur
      const userId = uuidv4();
      db.prepare(`
        INSERT INTO users (id, username, email, password, role)
        VALUES (?, ?, ?, ?, ?)
      `).run(userId, username, email, hashedPassword, 'user');

      // Générer le token
      const token = this.generateToken(userId);

      res.status(201).json({
        success: true,
        message: 'Utilisateur créé avec succès',
        data: {
          user: {
            id: userId,
            username,
            email,
            role: 'user'
          },
          token
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Connexion
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Trouver l'utilisateur
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Email ou mot de passe incorrect'
        });
      }

      // Vérifier le mot de passe
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Email ou mot de passe incorrect'
        });
      }

      // Générer le token
      const token = this.generateToken(user.id);

      res.json({
        success: true,
        message: 'Connexion réussie',
        data: {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            avatar: user.avatar
          },
          token
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtenir le profil utilisateur
   */
  async getMe(req, res, next) {
    try {
      const user = db.prepare(`
        SELECT id, username, email, role, avatar, created_at
        FROM users WHERE id = ?
      `).get(req.user.id);

      // Statistiques utilisateur
      const stats = {
        totalUploads: db.prepare('SELECT COUNT(*) as count FROM animes WHERE created_by = ?')
          .get(req.user.id).count,
        totalWatched: db.prepare('SELECT COUNT(*) as count FROM watch_history WHERE user_id = ?')
          .get(req.user.id).count,
        favorites: db.prepare('SELECT COUNT(*) as count FROM favorites WHERE user_id = ?')
          .get(req.user.id).count
      };

      res.json({
        success: true,
        data: {
          user,
          stats
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Générer un JWT token
   */
  generateToken(userId) {
    return jwt.sign(
      { id: userId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
  }
}

export default new AuthController();
