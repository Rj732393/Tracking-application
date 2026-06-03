// routes/tracking.js - Public Tracking Routes
const express = require('express');
const router = express.Router();
const { trackShipment } = require('../controllers/trackingController');

// GET /api/track/:trackingId
router.get('/:trackingId', trackShipment);

module.exports = router;
