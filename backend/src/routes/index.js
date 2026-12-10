const express = require('express');
const router = express.Router();
const syncRoutes = require('./sync.routes');

router.get('/health', (req, res) => {
  res.json({ success: true, service: 'offline-first-sync-backend', status: 'ok' });
});

router.use('/sync', syncRoutes);

module.exports = router;