// Script de test pour vérifier l'API de login
import axios from 'axios';

const testLogin = async () => {
  try {
    console.log('🔍 Test de connexion...\n');
    
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@alloanime.com',
      password: 'Admin123!'
    });
    
    console.log('✅ Succès!');
    console.log('Token:', response.data.data.token.substring(0, 20) + '...');
    console.log('User:', response.data.data.user.username);
    
  } catch (error) {
    console.error('❌ Erreur:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
  }
};

testLogin();
