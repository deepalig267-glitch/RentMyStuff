const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const { seedIfEmpty } = require('./utils/seedData');

const startServer = async () => {
  try {
    const dbInfo = await connectDB();

    if (dbInfo.mode === 'memory-fallback') {
      await seedIfEmpty();
    }

    const server = app.listen(env.port, () => {
      console.log(`Rent My Stuff server running on http://localhost:${env.port} (${env.nodeEnv})`);
    });

    process.on('SIGINT', async () => {
      server.close(() => process.exit(0));
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();
