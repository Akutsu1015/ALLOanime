import axios from 'axios';

const testCreateAnime = async () => {
  try {
    console.log('🔍 Test création anime...\n');
    
    // 1. Login
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@alloanime.com',
      password: 'Admin123!'
    });
    
    const token = loginRes.data.data.token;
    console.log('✅ Login réussi');
    
    // 2. Créer un anime
    const animeData = {
      title: 'Test Anime',
      description: 'Un anime de test',
      year: 2024,
      categories: ['action', 'aventure'],
      languages: ['fr', 'ja']
    };
    
    console.log('\n📝 Création anime avec:', animeData);
    
    const animeRes = await axios.post('http://localhost:5000/api/animes', animeData, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('\n✅ Anime créé avec succès!');
    console.log('ID:', animeRes.data.data.id);
    console.log('Titre:', animeRes.data.data.title);
    
  } catch (error) {
    console.error('\n❌ Erreur:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(error.message);
    }
  }
};

testCreateAnime();
