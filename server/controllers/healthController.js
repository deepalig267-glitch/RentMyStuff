const { getConnectionInfo } = require('../config/db');

// @desc    Health check endpoint
// @route   GET /api/health
// @access  Public
const getHealth = (_req, res) => {
  const dbInfo = getConnectionInfo();
  const isHealthy = dbInfo.readyState === 1;

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    server: {
      status: 'running',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    database: dbInfo,
  });
};

module.exports = { getHealth };
