const express = require('express');
const router = express.Router();

const { verifyStaff } = require('../middleware/auth');

const {
  staffLogin,
  getShipmentByTracking,
  updateShipmentStatus,
  checkTrackingId,
  generateTrackingId,
  createShipmentByStaff,       
  staffLogout,
  updateStaffLocation,
  getBranchShipments,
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


// Location Routes
router.put('/update-location',    verifyStaff, updateStaffLocation);
router.get('/branch-shipments',   verifyStaff, getBranchShipments);


module.exports = router;