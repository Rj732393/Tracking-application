// controllers/staffController.js - Staff Login & Actions
const { getPool, sql } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// POST /api/staff/login
const staffLogin = async (req, res) => {
  const { staffId, password } = req.body;

  if (!staffId || !password) {
    return res.status(400).json({ success: false, message: 'Staff ID/Email and password are required.' });
  }

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('staffId', sql.NVarChar, staffId.trim())
      .query(`
        SELECT StaffID, StaffCode, Name, Email, Password, Department, IsActive
        FROM Staff
        WHERE (StaffCode = @staffId OR Email = @staffId) AND IsActive = 1
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const staff = result.recordset[0];
    const isMatch = await bcrypt.compare(password, staff.Password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: staff.StaffID, staffCode: staff.StaffCode, name: staff.Name, role: 'staff' },
      process.env.JWT_STAFF_SECRET || process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      staff: { id: staff.StaffID, staffCode: staff.StaffCode, name: staff.Name, email: staff.Email, department: staff.Department },
    });
  } catch (error) {
    console.error('Staff login error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/staff/shipment/:trackingId - View shipment details
const getShipmentByTracking = async (req, res) => {
  const { trackingId } = req.params;

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('trackingId', sql.NVarChar, trackingId.trim().toUpperCase())
      .query(`
        SELECT
          s.ShipmentID, s.TrackingID, s.SenderName, s.SenderPhone, s.SenderAddress,
          s.ReceiverName, s.ReceiverPhone, s.ReceiverAddress,
          s.Weight, s.Description, s.Status, s.CreatedAt, s.UpdatedAt
        FROM Shipments s
        WHERE s.TrackingID = @trackingId
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'Shipment not found.' });
    }

    // Get logs
    const logsResult = await pool.request()
      .input('shipmentId', sql.Int, result.recordset[0].ShipmentID)
      .query(`
        SELECT Status, Remarks, ProofImageURL, UpdatedAt
        FROM ShipmentLogs WHERE ShipmentID = @shipmentId
        ORDER BY UpdatedAt ASC
      `);

    return res.status(200).json({
      success: true,
      data: { ...result.recordset[0], timeline: logsResult.recordset },
    });
  } catch (error) {
    console.error('Get shipment error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/staff/shipment/:trackingId/status - Update status
const updateShipmentStatus = async (req, res) => {
  const { trackingId } = req.params;
  const { status, remarks } = req.body;
  const staffId = req.user.id;

  const validStatuses = ['Shipment Received', 'In Transit', 'Shipment Received at Warehouse', 'Out for Delivery', 'Delivered', 'Failed Delivery', 'Returned'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value.' });
  }

  try {
    const pool = getPool();

    // Get shipment
    const shipResult = await pool.request()
      .input('trackingId', sql.NVarChar, trackingId.trim().toUpperCase())
      .query('SELECT ShipmentID FROM Shipments WHERE TrackingID = @trackingId');

    if (shipResult.recordset.length === 0) {
      return res.status(404).json({ success: false, message: 'Shipment not found.' });
    }

    const shipmentId = shipResult.recordset[0].ShipmentID;

    // Update shipment status
    await pool.request()
      .input('status', sql.NVarChar, status)
      .input('shipmentId', sql.Int, shipmentId)
      .query('UPDATE Shipments SET Status = @status, UpdatedAt = GETDATE() WHERE ShipmentID = @shipmentId');

    // Insert log
    await pool.request()
      .input('shipmentId', sql.Int, shipmentId)
      .input('status', sql.NVarChar, status)
      .input('remarks', sql.NVarChar, remarks || '')
      .input('staffId', sql.Int, staffId)
      .query(`
        INSERT INTO ShipmentLogs (ShipmentID, Status, Remarks, UpdatedBy, UpdatedByRole)
        VALUES (@shipmentId, @status, @remarks, @staffId, 'staff')
      `);

    return res.status(200).json({ success: true, message: `Status updated to "${status}" successfully.` });
  } catch (error) {
    console.error('Update status error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// NEW FEATURE: Staff Self-Generate Tracking ID
// ============================================================

/**
 * POST /api/staff/tracking/check
 * Staff enters a custom tracking ID to check if it's already used.
 * Body: { trackingId: "PL2024ABCD" }
 * Response:
 *   - { available: true }   → ID is free, staff can use it
 *   - { available: false }  → ID is already taken
 */
const checkTrackingId = async (req, res) => {
  const { trackingId } = req.body;

  if (!trackingId || trackingId.trim() === '') {
    return res.status(400).json({ success: false, message: 'Tracking ID is required.' });
  }

  const normalizedId = trackingId.trim().toUpperCase();

  // Basic format validation: only alphanumeric + hyphens, 6-20 chars
  const validFormat = /^[A-Z0-9\-]{6,20}$/.test(normalizedId);
  if (!validFormat) {
    return res.status(400).json({
      success: false,
      message: 'Invalid format. Use 6–20 alphanumeric characters (A-Z, 0-9, hyphens only).',
    });
  }

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('trackingId', sql.NVarChar, normalizedId)
      .query('SELECT TrackingID FROM Shipments WHERE TrackingID = @trackingId');

    if (result.recordset.length > 0) {
      // ID already exists
      return res.status(200).json({
        success: true,
        available: false,
        message: 'This Tracking ID is already used. Please try a different one.',
      });
    }

    return res.status(200).json({
      success: true,
      available: true,
      message: 'This Tracking ID is available.',
      trackingId: normalizedId,
    });
  } catch (error) {
    console.error('Check tracking ID error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * POST /api/staff/tracking/generate
 * Auto-generates a unique tracking ID in format: PL + YYYYMMDD + random 4-char
 * Staff can use this if they don't want to type manually.
 * Response: { trackingId: "PL20240528AB3X" }
 */
const generateTrackingId = async (req, res) => {
  try {
    const pool = getPool();
    let unique = false;
    let newId = '';
    let attempts = 0;

    while (!unique && attempts < 10) {
      // Format: PL + date (YYYYMMDD) + 4 random uppercase alphanumeric chars
      const now = new Date();
      const datePart = now.getFullYear().toString() +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0');
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let randomPart = '';
      for (let i = 0; i < 4; i++) {
        randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      newId = `PPUL${datePart}${randomPart}`;

      const check = await pool.request()
        .input('trackingId', sql.NVarChar, newId)
        .query('SELECT TrackingID FROM Shipments WHERE TrackingID = @trackingId');

      if (check.recordset.length === 0) {
        unique = true;
      }
      attempts++;
    }

    if (!unique) {
      return res.status(500).json({ success: false, message: 'Could not generate a unique Tracking ID. Please try again.' });
    }

    return res.status(200).json({
      success: true,
      trackingId: newId,
      message: 'Tracking ID generated successfully.',
    });
  } catch (error) {
    console.error('Generate tracking ID error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/staff/logout
const staffLogout = (req, res) => {
  return res.status(200).json({ success: true, message: 'Logged out successfully.' });
};


// ============================================================
// Staff: Create Shipment (with self-typed Tracking ID)
// ============================================================

/**
 * POST /api/staff/shipment/create
 * Staff creates a new shipment using a custom or generated tracking ID.
 * Body: { trackingId, senderName, senderPhone, senderAddress,
 *         receiverName, receiverPhone, receiverAddress, weight, description }
 */
const createShipmentByStaff = async (req, res) => {
  const {
    trackingId, senderName, senderPhone, senderAddress,
    receiverName, receiverPhone, receiverAddress, weight, description, branch,
  } = req.body;
  const staffId = req.user.id;

  if (!trackingId || !senderName || !receiverName || !receiverAddress) {
    return res.status(400).json({
      success: false,
      message: 'Tracking ID, sender name, receiver name, and receiver address are required.',
    });
  }

  const normalizedId = trackingId.trim().toUpperCase();

  // Format validation
  const validFormat = /^[A-Z0-9\-]{6,20}$/.test(normalizedId);
  if (!validFormat) {
    return res.status(400).json({
      success: false,
      message: 'Invalid Tracking ID format. Use 6–20 alphanumeric characters.',
    });
  }

  try {
    const pool = getPool();

    // Check if tracking ID already used
    const existing = await pool.request()
      .input('trackingId', sql.NVarChar, normalizedId)
      .query('SELECT TrackingID FROM Shipments WHERE TrackingID = @trackingId');

    if (existing.recordset.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'This Tracking ID is already used. Please use a different one.',
      });
    }

    // Insert shipment
    await pool.request()
      .input('trackingId',      sql.NVarChar,      normalizedId)
      .input('senderName',      sql.NVarChar,      senderName)
      .input('senderPhone',     sql.NVarChar,      senderPhone || '')
      .input('senderAddress',   sql.NVarChar,      senderAddress || '')
      .input('receiverName',    sql.NVarChar,      receiverName)
      .input('receiverPhone',   sql.NVarChar,      receiverPhone || '')
      .input('receiverAddress', sql.NVarChar,      receiverAddress)
      .input('weight',          sql.Decimal(10, 2), parseFloat(weight) || 0)
      .input('description',     sql.NVarChar,      description || '')
      .input('staffId',         sql.Int,           staffId)
      .input('branch', sql.NVarChar, branch || '')
      .query(`
        INSERT INTO Shipments
          (TrackingID, SenderName, SenderPhone, SenderAddress,
           ReceiverName, ReceiverPhone, ReceiverAddress,
           Weight, Description, Status, AssignedStaff, Branch)
        VALUES
          (@trackingId, @senderName, @senderPhone, @senderAddress,
           @receiverName, @receiverPhone, @receiverAddress,
           @weight, @description, 'Shipment Received', @staffId, @branch)
      `);

    // Get new ShipmentID
    const newRow = await pool.request()
      .input('trackingId', sql.NVarChar, normalizedId)
      .query('SELECT ShipmentID FROM Shipments WHERE TrackingID = @trackingId');
    const shipmentId = newRow.recordset[0].ShipmentID;

    // Insert first log
    await pool.request()
      .input('shipmentId', sql.Int,      shipmentId)
      .input('staffId',    sql.Int,      staffId)
      .query(`
        INSERT INTO ShipmentLogs (ShipmentID, Status, Remarks, UpdatedBy, UpdatedByRole)
        VALUES (@shipmentId, 'Shipment Received', 'Shipment created and received at hub', @staffId, 'staff')
      `);

    return res.status(201).json({
      success: true,
      message: 'Shipment created successfully.',
      trackingId: normalizedId,
    });
  } catch (error) {
    console.error('Staff create shipment error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ── NEW: Staff ki location save karo ──
const updateStaffLocation = async (req, res) => {
  const { location } = req.body;
  if (!location) return res.status(400).json({ success: false, message: 'Location required.' });

  try {
    const pool = getPool();
    await pool.request()
      .input('location', sql.NVarChar, location)
      .input('staffId', sql.Int, req.user.id)
      .query('UPDATE Staff SET location = @location WHERE StaffID = @staffId');

    return res.status(200).json({ success: true, message: 'Location saved.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ── NEW: Branch ke saare shipments lao ──
const getBranchShipments = async (req, res) => {
  try {
    const pool = getPool();

    // Pehle staff ki location lo
    const staffResult = await pool.request()
      .input('staffId', sql.Int, req.user.id)
      .query('SELECT Location FROM Staff WHERE StaffID = @staffId');

    const location = staffResult.recordset[0]?.location;
    if (!location) return res.status(200).json({ success: true, data: [] });

    // Us location ke shipments lao
    const result = await pool.request()
      .input('branch', sql.NVarChar, location)
      .query(`
        SELECT TOP 20 TrackingID, ReceiverName, ReceiverAddress, Status, CreatedAt
        FROM Shipments
        WHERE Branch = @branch
        ORDER BY CreatedAt DESC
      `);

    return res.status(200).json({ success: true, data: result.recordset });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  createShipmentByStaff,
  staffLogin,
  getShipmentByTracking,
  updateShipmentStatus,
  checkTrackingId,
  generateTrackingId,
  staffLogout,
  updateStaffLocation,
  getBranchShipments,
};