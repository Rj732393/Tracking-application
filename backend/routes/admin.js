



// routes/admin.js
const express = require('express');
const router  = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const {
  adminLogin, getDashboard, getAllShipments, createShipment,
  getAllStaff, createStaff, updateStaff, deleteStaff, toggleStaffStatus,
} = require('../controllers/adminController');

router.post('/login', adminLogin);

router.get('/dashboard',        verifyAdmin, getDashboard);
router.get('/shipments',        verifyAdmin, getAllShipments);
router.post('/shipments',       verifyAdmin, createShipment);

router.get('/staff',            verifyAdmin, getAllStaff);
router.post('/staff',           verifyAdmin, createStaff);
router.put('/staff/:id',        verifyAdmin, updateStaff);        // NEW: edit
router.delete('/staff/:id',     verifyAdmin, deleteStaff);        // NEW: delete
router.put('/staff/:id/toggle', verifyAdmin, toggleStaffStatus);

module.exports = router;