const express = require('express');
const router = express.Router();

const { verifyStaff } = require('../middleware/auth');

const {
  staffLogin,
  getShipmentByTracking,
  updateShipmentStatus,
  checkTrackingId,
  generateTrackingId,
  createShipmentByStaff,        // ← YEH ADD KARO
  staffLogout,
} = require('../controllers/staffController');

// Public Route
router.post('/login', staffLogin);

// Protected Routes
router.get('/shipment/:trackingId', verifyStaff, getShipmentByTracking);
router.put('/shipment/:trackingId/status', verifyStaff, updateShipmentStatus);
router.post('/shipment/create', verifyStaff, createShipmentByStaff);   // ← YEH ADD KARO

router.post('/logout', verifyStaff, staffLogout);

// Tracking ID Routes
router.post('/tracking/check', verifyStaff, checkTrackingId);
router.get('/tracking/generate', verifyStaff, generateTrackingId);

module.exports = router;