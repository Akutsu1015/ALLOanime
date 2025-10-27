import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = process.env.DB_PATH || join(__dirname, '../../data/alloanime.db');
const dbDir = dirname(dbPath);

// Créer le dossier data s'il n'existe pas
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initialiser la base de données
const db = new Database(dbPath);

// Activer les foreign keys
db.pragma('foreign_keys = ON');

// Mode WAL pour meilleures performances
db.pragma('journal_mode = WAL');

export default db;
