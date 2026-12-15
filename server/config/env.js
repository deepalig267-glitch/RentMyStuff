const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/rent_my_stuff',
  jwtSecret: process.env.JWT_SECRET || 'rent_my_stuff_dev_secret_key',
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB) || 5,
  useMemoryDbFallback: process.env.USE_MEMORY_DB_FALLBACK === 'true',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@rentmystuff.local',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@12345',
};

module.exports = env;
