const express = require('express');
const cors = require('cors');
const createRateLimiter = require('./middlewares/rateLimiter');
const errorHandler = require('./middlewares/errorHandler');
const apiRoutes = require('./routes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(createRateLimiter({ windowMs: 60_000, maxRequests: 120 }));

app.use('/api/v1', apiRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.'
  });
});

app.use(errorHandler);

module.exports = app;