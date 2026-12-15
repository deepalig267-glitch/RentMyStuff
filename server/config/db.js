const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;
let connectionMode = 'disconnected';

const getConnectionInfo = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return {
    status: states[mongoose.connection.readyState] || 'unknown',
    readyState: mongoose.connection.readyState,
    mode: connectionMode,
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null,
  };
};

const connectDB = async (customUri) => {
  const targetUri = customUri || env.mongoUri;

  try {
    await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: env.useMemoryDbFallback ? 3000 : 10000,
    });
    connectionMode = customUri ? 'custom-mongodb' : 'mongodb';
    console.log(`MongoDB connected (${connectionMode}): ${mongoose.connection.host}/${mongoose.connection.name}`);
    return getConnectionInfo();
  } catch (err) {
    if (env.useMemoryDbFallback && env.nodeEnv !== 'production' && !customUri) {
      console.warn(`Primary MongoDB unavailable (${err.message}). Starting in-memory MongoDB fallback for development...`);
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const memUri = memoryServer.getUri();
      await mongoose.connect(memUri);
      connectionMode = 'memory-fallback';
      console.log(`In-memory MongoDB connected (${memUri})`);
      return getConnectionInfo();
    }
    throw err;
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  connectionMode = 'disconnected';
};

module.exports = {
  connectDB,
  disconnectDB,
  getConnectionInfo,
};
