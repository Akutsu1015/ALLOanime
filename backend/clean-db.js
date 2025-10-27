import db from './src/config/database.js';

console.log('🧹 Nettoyage de la base de données...\n');

// 1. Supprimer tous les animés de test
const animes = db.prepare('SELECT id, title FROM animes').all();
console.log(`Trouvé ${animes.length} animés`);

if (animes.length > 0) {
  console.log('\nSuppression des animés...');
  db.prepare('DELETE FROM animes').run();
  console.log('✅ Tous les animés supprimés');
}

// 2. Supprimer toutes les vidéos
const videos = db.prepare('SELECT COUNT(*) as count FROM videos').get();
if (videos.count > 0) {
  console.log('\nSuppression des vidéos...');
  db.prepare('DELETE FROM videos').run();
  console.log(`✅ ${videos.count} vidéos supprimées`);
}

// 3. Supprimer tous les jobs d'upload
const jobs = db.prepare('SELECT COUNT(*) as count FROM upload_jobs').get();
if (jobs.count > 0) {
  console.log('\nSuppression des jobs...');
  db.prepare('DELETE FROM upload_jobs').run();
  console.log(`✅ ${jobs.count} jobs supprimés`);
}

// 4. Vérifier les catégories
const categories = db.prepare('SELECT COUNT(*) as count FROM categories').get();
console.log(`\n📚 ${categories.count} catégories disponibles`);

// 5. Vérifier les langues
const languages = db.prepare('SELECT COUNT(*) as count FROM languages').get();
console.log(`🌐 ${languages.count} langues disponibles`);

db.close();
console.log('\n✅ Nettoyage terminé! Base de données prête pour l\'utilisation.');
