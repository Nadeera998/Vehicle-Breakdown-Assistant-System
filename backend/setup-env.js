const fs = require('fs');
const path = require('path');

const envContent = `# MongoDB Connection String
MONGO_URI=mongodb://localhost:27017/mernApp

# Server Port
PORT=5000

# JWT Secret for authentication
JWT_SECRET=your_jwt_secret_key_here

# Node Environment
NODE_ENV=development
`;

const envPath = path.join(__dirname, '.env');

try {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created successfully!');
  console.log('📝 Please update the JWT_SECRET with a secure random string');
  console.log('🔗 If you have a different MongoDB URI, update MONGO_URI');
} catch (error) {
  console.error('❌ Error creating .env file:', error.message);
  console.log('📝 Please create a .env file manually with the following content:');
  console.log(envContent);
} 