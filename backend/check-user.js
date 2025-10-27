import db from './src/config/database.js';
import bcrypt from 'bcryptjs';

console.log('Checking users in database...\n');

const users = db.prepare('SELECT id, username, email, role FROM users').all();
console.log('Users found:', users);

// Test password
const user = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@alloanime.com');
if (user) {
  console.log('\nAdmin user found!');
  const isValid = await bcrypt.compare('Admin123!', user.password);
  console.log('Password valid:', isValid);
} else {
  console.log('\nNo admin user found!');
}

db.close();
