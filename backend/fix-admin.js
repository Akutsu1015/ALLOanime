import db from './src/config/database.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

console.log('🔧 Fixing admin user...\n');

// Delete old admin
db.prepare('DELETE FROM users WHERE username = ?').run('admin');
console.log('✅ Old admin deleted');

// Create new admin
const adminId = uuidv4();
const hashedPassword = await bcrypt.hash('Admin123!', 10);

db.prepare(`
  INSERT INTO users (id, username, email, password, role)
  VALUES (?, ?, ?, ?, ?)
`).run(adminId, 'admin', 'admin@alloanime.com', hashedPassword, 'admin');

console.log('✅ New admin created');
console.log('   Email: admin@alloanime.com');
console.log('   Password: Admin123!');

// Verify
const user = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@alloanime.com');
const isValid = await bcrypt.compare('Admin123!', user.password);
console.log('\n✅ Password verification:', isValid ? 'SUCCESS' : 'FAILED');

db.close();
