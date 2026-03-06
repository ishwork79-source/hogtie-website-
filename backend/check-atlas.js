const mongoose = require('mongoose');
require('dotenv').config();

async function checkAtlas() {
  try {
    console.log('🔍 Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');
    
    // Get database info
    const db = mongoose.connection.db;
    const dbName = db.databaseName;
    console.log(`📁 Database name: ${dbName}`);
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('📚 Collections in this database:');
    collections.forEach(col => console.log(`   - ${col.name}`));
    
    // Check if 'users' collection exists
    const usersExists = collections.some(col => col.name === 'users');
    if (usersExists) {
      console.log('✅ "users" collection exists!');
      
      // Count users
      const User = mongoose.model('User', new mongoose.Schema({}), 'users');
      const count = await User.countDocuments();
      console.log(`👤 Number of users: ${count}`);
      
      if (count > 0) {
        const users = await User.find();
        console.log('👥 Users:', users);
      }
    } else {
      console.log('❌ "users" collection does NOT exist in this database');
    }
    
    await mongoose.disconnect();
    console.log('✅ Disconnected');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkAtlas();