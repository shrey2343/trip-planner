import { inMemoryDB } from './config/db.js';
import bcrypt from 'bcryptjs';

console.log('Testing authentication system...');
console.log('Current in-memory database users:');
console.log(JSON.stringify(inMemoryDB.users, null, 2));

// Test password comparison
const testPassword = '123456';
const user = inMemoryDB.users.find(u => u.email === 'nakul@gmail.com');

if (user) {
  console.log('\nFound user:', user.email);
  console.log('Testing password comparison...');
  
  bcrypt.compare(testPassword, user.password).then(isMatch => {
    console.log('Password match:', isMatch);
    if (isMatch) {
      console.log('✅ Authentication should work!');
    } else {
      console.log('❌ Password comparison failed');
    }
  });
} else {
  console.log('❌ User not found in in-memory database');
}
