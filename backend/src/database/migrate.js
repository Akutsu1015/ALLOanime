import db from '../config/database.js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const schemaPath = join(__dirname, 'schema.sql');

console.log('🔄 Running database migrations...');

try {
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  
  // Exécuter le schéma
  db.exec(schema);
  
  console.log('✅ Database migrations completed successfully!');
  console.log('📊 Tables created:');
  
  const tables = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name NOT LIKE 'sqlite_%'
    ORDER BY name
  `).all();
  
  tables.forEach(table => {
    console.log(`   - ${table.name}`);
  });
  
} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
}

db.close();
console.log('🔒 Database connection closed.');
