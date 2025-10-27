import db from './src/config/database.js';

console.log('🔍 Diagnostic de la base de données\n');

// 1. Vérifier les catégories
console.log('📚 Catégories disponibles:');
const categories = db.prepare('SELECT slug, name FROM categories').all();
categories.forEach(cat => {
  console.log(`   - ${cat.slug}: ${cat.name}`);
});

// 2. Vérifier les langues
console.log('\n🌐 Langues disponibles:');
const languages = db.prepare('SELECT code, name FROM languages').all();
languages.forEach(lang => {
  console.log(`   - ${lang.code}: ${lang.name}`);
});

// 3. Vérifier les utilisateurs
console.log('\n👥 Utilisateurs:');
const users = db.prepare('SELECT username, email, role FROM users').all();
users.forEach(user => {
  console.log(`   - ${user.username} (${user.email}) - ${user.role}`);
});

// 4. Vérifier les animés
console.log('\n🎬 Animés:');
const animes = db.prepare('SELECT id, title FROM animes').all();
if (animes.length === 0) {
  console.log('   Aucun animé');
} else {
  animes.forEach(anime => {
    console.log(`   - ${anime.title} (${anime.id})`);
  });
}

db.close();
console.log('\n✅ Diagnostic terminé');
