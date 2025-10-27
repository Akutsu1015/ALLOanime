import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

// Créer les dossiers si nécessaire
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuration du stockage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Filtre pour les fichiers vidéo
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'video/mp4',
    'video/mpeg',
    'video/quicktime',
    'video/x-msvideo',
    'video/x-matroska',
    'video/webm'
  ];

  const allowedExtensions = ['.mp4', '.mpeg', '.mov', '.avi', '.mkv', '.webm'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Format de fichier non supporté. Formats acceptés: MP4, AVI, MKV, MOV, WEBM'), false);
  }
};

// Configuration Multer
export const uploadVideo = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 * 1024 // 5GB
  },
  fileFilter: fileFilter
});

// Middleware pour vérifier les licences
export const checkLicense = (req, res, next) => {
  const legalMode = process.env.LEGAL_MODE || 'personal';
  const licenseType = req.body.license_type;

  if (!licenseType) {
    return res.status(400).json({
      success: false,
      message: 'Le type de licence est requis'
    });
  }

  // Vérifications selon le mode
  if (legalMode === 'personal' && licenseType !== 'personal' && licenseType !== 'owned') {
    return res.status(403).json({
      success: false,
      message: 'En mode personnel, seul le contenu personnel ou dont vous possédez les droits est autorisé'
    });
  }

  if (legalMode === 'public-legal' && licenseType === 'personal') {
    return res.status(403).json({
      success: false,
      message: 'En mode public, le contenu doit être du domaine public ou Creative Commons'
    });
  }

  next();
};

// Warning légal
export const legalWarning = (req, res, next) => {
  console.warn('⚖️  AVERTISSEMENT LÉGAL: Assurez-vous que vous avez les droits pour uploader ce contenu');
  next();
};
