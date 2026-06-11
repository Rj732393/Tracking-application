// routes/admin.js
const express = require('express');
const router  = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const {
  adminLogin, getDashboard, getAllShipments, createShipment,
  getAllStaff, createStaff, updateStaff, deleteStaff, toggleStaffStatus,
  getArchivedShipments, archiveOldShipments, deleteOldArchivedShipments, deleteSingleArchivedShipment,
} = require('../controllers/adminController');

router.post('/login', adminLogin);

router.get('/dashboard',                      verifyAdmin, getDashboard);
router.get('/shipments',                      verifyAdmin, getAllShipments);
router.post('/shipments',                     verifyAdmin, createShipment);

// ── Archive routes ──────────────────────────────────────────────────────────
router.get('/shipments/archived',             verifyAdmin, getArchivedShipments);
router.put('/shipments/archive-old',          verifyAdmin, archiveOldShipments);
router.delete('/shipments/delete-old-archived', verifyAdmin, deleteOldArchivedShipments);
router.delete('/shipments/archived/:id',      verifyAdmin, deleteSingleArchivedShipment);
router.delete('/shipments/:id',               verifyAdmin, deleteShipment);
// ── Staff routes ────────────────────────────────────────────────────────────
router.get('/staff',                          verifyAdmin, getAllStaff);
router.post('/staff',                         verifyAdmin, createStaff);
router.put('/staff/:id',                      verifyAdmin, updateStaff);
router.delete('/staff/:id',                   verifyAdmin, deleteStaff);
router.put('/staff/:id/toggle',               verifyAdmin, toggleStaffStatus);


module.exports = router;