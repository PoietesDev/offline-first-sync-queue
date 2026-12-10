const express = require('express');
const router = express.Router();
const syncController = require('../controllers/sync.controller');

router.post('/batch', syncController.processBatchSync);
router.get('/status', syncController.getSyncStatus);
router.get('/orders', syncController.getOrders);

module.exports = router;