import db from '../config/database.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

console.log('🌱 Seeding database...');

try {
  // Créer un utilisateur admin
  const adminId = uuidv4();
  const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin123!', 10);
  
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, username, email, password, role)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  insertUser.run(
    adminId,
    'admin',
    process.env.ADMIN_EMAIL || 'admin@alloanime.com',
    hashedPassword,
    'admin'
  );
  
  console.log('✅ Admin user created');
  console.log(`   Email: ${process.env.ADMIN_EMAIL || 'admin@alloanime.com'}`);
  console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'Admin123!'}`);
  
  // Créer les catégories
  const categories = [
    { id: uuidv4(), name: 'Action', slug: 'action', description: 'Animés d\'action avec combats et aventures' },
    { id: uuidv4(), name: 'Aventure', slug: 'aventure', description: 'Histoires d\'exploration et de découverte' },
    { id: uuidv4(), name: 'Comédie', slug: 'comedie', description: 'Animés humoristiques et légers' },
    { id: uuidv4(), name: 'Drame', slug: 'drame', description: 'Histoires émotionnelles et profondes' },
    { id: uuidv4(), name: 'Fantasy', slug: 'fantasy', description: 'Mondes imaginaires et magie' },
    { id: uuidv4(), name: 'Romance', slug: 'romance', description: 'Histoires d\'amour et relations' },
    { id: uuidv4(), name: 'Science-Fiction', slug: 'science-fiction', description: 'Futur et technologies avancées' },
    { id: uuidv4(), name: 'Thriller', slug: 'thriller', description: 'Suspense et tension' },
    { id: uuidv4(), name: 'Horreur', slug: 'horreur', description: 'Peur et épouvante' },
    { id: uuidv4(), name: 'Mystère', slug: 'mystere', description: 'Énigmes et investigations' },
    { id: uuidv4(), name: 'Slice of Life', slug: 'slice-of-life', description: 'Vie quotidienne' },
    { id: uuidv4(), name: 'Sport', slug: 'sport', description: 'Compétitions sportives' },
    { id: uuidv4(), name: 'Surnaturel', slug: 'surnaturel', description: 'Phénomènes paranormaux' },
    { id: uuidv4(), name: 'Mecha', slug: 'mecha', description: 'Robots géants' }
  ];
  
  const insertCategory = db.prepare(`
    INSERT OR IGNORE INTO categories (id, name, slug, description)
    VALUES (?, ?, ?, ?)
  `);
  
  categories.forEach(cat => {
    insertCategory.run(cat.id, cat.name, cat.slug, cat.description);
  });
  
  console.log(`✅ ${categories.length} categories created`);
  
  // Créer les langues
  const languages = [
    { id: uuidv4(), code: 'fr', name: 'Français' },
    { id: uuidv4(), code: 'ja', name: 'Japonais (VO)' },
    { id: uuidv4(), code: 'en', name: 'Anglais' }
  ];
  
  const insertLanguage = db.prepare(`
    INSERT OR IGNORE INTO languages (id, code, name)
    VALUES (?, ?, ?)
  `);
  
  languages.forEach(lang => {
    insertLanguage.run(lang.id, lang.code, lang.name);
  });
  
  console.log(`✅ ${languages.length} languages created`);
  
  console.log('🎉 Database seeding completed successfully!');
  
} catch (error) {
  console.error('❌ Seeding failed:', error.message);
  process.exit(1);
}

db.close();
console.log('🔒 Database connection closed.');
