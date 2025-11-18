import express from 'express';
import { createServer as createHttpsServer } from 'https';
import { readFileSync, existsSync } from 'fs';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from './src/routes/auth.routes.js';
import animeRoutes from './src/routes/anime.routes.js';
import uploadRoutes from './src/routes/upload.routes.js';
import streamRoutes from './src/routes/stream.routes.js';
import categoriesRoutes from './src/routes/categories.routes.js';

// Import middleware
import { errorHandler, notFound } from './src/middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// Configuration HTTPS
const certPath = join(__dirname, 'certs', 'cert.pem');
const keyPath = join(__dirname, 'certs', 'key.pem');

let httpServer;
if (existsSync(certPath) && existsSync(keyPath)) {
  // HTTPS si les certificats existent
  const httpsOptions = {
    key: readFileSync(keyPath),
    cert: readFileSync(certPath)
  };
  httpServer = createHttpsServer(httpsOptions, app);
  console.log('🔒 HTTPS activé');
} else {
  // Fallback HTTP si pas de certificats
  const { createServer } = await import('http');
  httpServer = createServer(app);
  console.log('⚠️  HTTP mode (pas de certificats SSL trouvés)');
}

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'https://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

// Store io instance globally for use in controllers
app.set('io', io);

// ============= LEGAL NOTICE =============
console.log('⚖️  ========================================');
console.log('⚖️  AVERTISSEMENT LÉGAL');
console.log('⚖️  ========================================');
console.log('⚖️  Ce système est conçu pour usage légal uniquement.');
console.log('⚖️  Mode actuel:', process.env.LEGAL_MODE || 'personal');
console.log('⚖️  ');
console.log('⚖️  Utilisations autorisées:');
console.log('⚖️  ✅ Contenu personnel privé');
console.log('⚖️  ✅ Contenu domaine public');
console.log('⚖️  ✅ Contenu Creative Commons');
console.log('⚖️  ');
console.log('⚖️  Utilisations interdites:');
console.log('⚖️  ❌ Contenu protégé par droits d\'auteur');
console.log('⚖️  ❌ Distribution non autorisée');
console.log('⚖️  ');
console.log('⚖️  L\'utilisateur est responsable du contenu uploadé.');
console.log('⚖️  ========================================\n');

// CORS - DOIT ÊTRE EN PREMIER
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || 100),
  message: 'Trop de requêtes depuis cette IP, réessayez plus tard.'
});

app.use('/api/', limiter);

// Compression
app.use(compression());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'AlloAnime API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api: '/api',
      docs: 'Voir README.md'
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'AlloAnime API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    mode: process.env.LEGAL_MODE || 'personal'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/animes', animeRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/stream', streamRoutes);
app.use('/api/categories', categoriesRoutes);

// Serve static files
app.use('/thumbnails', express.static(join(__dirname, process.env.THUMBNAIL_DIR || 'thumbnails')));

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  // Join a job room for real-time upload status
  socket.on('subscribe-job', (jobId) => {
    socket.join(`job-${jobId}`);
    console.log(`📡 Socket ${socket.id} subscribed to job-${jobId}`);
  });

  // Leave a job room
  socket.on('unsubscribe-job', (jobId) => {
    socket.leave(`job-${jobId}`);
    console.log(`📴 Socket ${socket.id} unsubscribed from job-${jobId}`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

// Export io for use in controllers
export { io };

// Start server
httpServer.listen(PORT, () => {
  const protocol = existsSync(certPath) && existsSync(keyPath) ? 'https' : 'http';
  console.log('');
  console.log('🚀 ========================================');
  console.log(`🚀 AlloAnime Backend démarré`);
  console.log(`🚀 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🚀 Protocol: ${protocol.toUpperCase()}`);
  console.log(`🚀 Port: ${PORT}`);
  console.log(`🚀 URL: ${protocol}://localhost:${PORT}`);
  console.log(`🚀 Health: ${protocol}://localhost:${PORT}/health`);
  console.log('🚀 ========================================');
  console.log('');
  console.log('📚 API Endpoints:');
  console.log(`   POST   /api/auth/register`);
  console.log(`   POST   /api/auth/login`);
  console.log(`   GET    /api/auth/me`);
  console.log(`   GET    /api/animes`);
  console.log(`   GET    /api/animes/:id`);
  console.log(`   POST   /api/animes`);
  console.log(`   POST   /api/upload/video`);
  console.log(`   GET    /api/stream/video/:id`);
  console.log(`   GET    /api/categories`);
  console.log('');
  console.log('✅ Serveur prêt à recevoir des requêtes!');
  console.log('');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  // Ne pas fermer le serveur en développement
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM reçu. Fermeture gracieuse...');
  process.exit(0);
});

export default app;
