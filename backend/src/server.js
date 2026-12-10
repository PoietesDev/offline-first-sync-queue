require('dotenv').config();
const app = require('./app');
const db = require('./models');

const PORT = Number(process.env.PORT) || 4000;

const startServer = async () => {
  try {
    await db.sequelize.authenticate();
    await db.sequelize.sync();
    console.log('[DB] Connected & models synchronized.');

    app.listen(PORT, () => {
      console.log(`[SERVER] Running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[DB] Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();