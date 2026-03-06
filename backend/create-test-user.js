const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: { type: String, default: 'user' }
});

const User = mongoose.model('User', userSchema);

async function createTestUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const hashedPassword = await bcrypt.hash('Test@123', 10);
    
    const user = await User.create({
      name: 'Ishwa Patel',
      email: 'ishwapatel79@gmail.com',
      password: hashedPassword,
      role: 'user'
    });

    console.log('✅ Test user created:', user);
    
    const users = await User.find();
    console.log('📦 All users:', users);
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

createTestUser();