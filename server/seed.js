const { connectDB, disconnectDB } = require('./config/db');
const { seedDatabase } = require('./utils/seedData');

const run = async () => {
  const force = process.argv.includes('--force');
  try {
    await connectDB();
    const result = await seedDatabase({ force });
    if (result.skipped) {
      console.log('Seed skipped:', result.reason, 'Use --force to reset and re-seed.');
    } else {
      console.log('Seed completed successfully:', result);
    }
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    await disconnectDB();
    process.exit(1);
  }
};

run();
