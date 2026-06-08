// controllers/adminController.js
const { getPool, sql } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// POST /api/admin/login
const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ success: false, message: 'Email and password are required.' });

  try {
    const pool = getPool();
    const result = await pool.request()
      .input('email', sql.NVarChar, email.trim().toLowerCase())
      .query('SELECT AdminID, Name, Email, Password, Role, IsActive FROM Admins WHERE Email = @email AND IsActive = 1');

    if (!result.recordset.length)
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    const admin = result.recordset[0];
    const isMatch = await bcrypt.compare(password, admin.Password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    const token = jwt.sign(
      { id: admin.AdminID, name: admin.Name, email: admin.Email, role: admin.Role },
      process.env.JWT_ADMIN_SECRET || process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    return res.status(200).json({
      success: true, message: 'Admin login successful', token,
      admin: { id: admin.AdminID, name: admin.Name, email: admin.Email, role: admin.Role },
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const pool = getPool();
    const statsResult = await pool.request().query(`
      SELECT
        COUNT(*) AS TotalShipments,
        SUM(CASE WHEN Status = 'Delivered' THEN 1 ELSE 0 END) AS Delivered,
        SUM(CASE WHEN Status = 'In Transit' THEN 1 ELSE 0 END) AS InTransit,
        SUM(CASE WHEN Status = 'Out for Delivery' THEN 1 ELSE 0 END) AS OutForDelivery,
        SUM(CASE WHEN Status = 'Shipment Received' THEN 1 ELSE 0 END) AS Received,
        SUM(CASE WHEN Status = 'Failed Delivery' THEN 1 ELSE 0 END) AS Failed,
        SUM(CASE WHEN Status = 'Returned' THEN 1 ELSE 0 END) AS Returned
      FROM Shipments
    `);
    const staffCountResult = await pool.request()
      .query('SELECT COUNT(*) AS TotalStaff FROM Staff WHERE IsActive = 1');
    const recentResult = await pool.request().query(`
      SELECT TOP 5 TrackingID, ReceiverName, Status, CreatedAt
      FROM Shipments ORDER BY CreatedAt DESC
    `);

    return res.status(200).json({
      success: true,
      data: {
        stats: statsResult.recordset[0],
        totalStaff: staffCountResult.recordset[0].TotalStaff,
        recentShipments: recentResult.recordset,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/admin/shipments
const getAllShipments = async (req, res) => {
  const { page = 1, limit = 10, status, search } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  try {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const request = pool.request()
      .input('limit', sql.Int, parseInt(limit))
      .input('offset', sql.Int, offset);

    if (status) { whereClause += ' AND s.Status = @status'; request.input('status', sql.NVarChar, status); }
    if (search) { whereClause += ' AND (s.TrackingID LIKE @search OR s.ReceiverName LIKE @search)'; request.input('search', sql.NVarChar, `%${search}%`); }

    const result = await request.query(`
      SELECT s.ShipmentID, s.TrackingID, s.SenderName, s.ReceiverName,
             s.ReceiverAddress, s.Status, s.Weight, s.CreatedAt,
             st.Name AS AssignedStaffName
      FROM Shipments s
      LEFT JOIN Staff st ON s.AssignedStaff = st.StaffID
      ${whereClause}
      ORDER BY s.CreatedAt DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);

    return res.status(200).json({
      success: true,
      data: result.recordset,
      pagination: { total: result.recordset.length, page: parseInt(page), limit: parseInt(limit) },
    });
  } catch (error) {
    console.error('Get all shipments error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/admin/shipments - Create shipment
// Tracking ID format: PPUL + YYYYMMDD + random 5 alphanumeric  e.g. PPUL2024052882A3X
const createShipment = async (req, res) => {
  const { senderName, senderPhone, senderAddress, receiverName, receiverPhone, receiverAddress, weight, description } = req.body;
  const adminId = req.user.id;

  if (!senderName || !receiverName || !receiverAddress)
    return res.status(400).json({ success: false, message: 'Sender name, receiver name, and receiver address are required.' });

  try {
    const pool = getPool();

    // Generate unique TrackingID: PPUL + YYYYMMDD + 5 random alphanumeric
    let trackingId;
    let unique = false;
    let attempts = 0;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

    while (!unique && attempts < 10) {
      const now = new Date();
      const datePart = now.getFullYear().toString() +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0');
      let randomPart = '';
      for (let i = 0; i < 5; i++) randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
      trackingId = `PPUL${datePart}${randomPart}`;

      const check = await pool.request()
        .input('tid', sql.NVarChar, trackingId)
        .query('SELECT TrackingID FROM Shipments WHERE TrackingID = @tid');
      if (!check.recordset.length) unique = true;
      attempts++;
    }

    await pool.request()
      .input('trackingId',      sql.NVarChar,      trackingId)
      .input('senderName',      sql.NVarChar,      senderName)
      .input('senderPhone',     sql.NVarChar,      senderPhone || '')
      .input('senderAddress',   sql.NVarChar,      senderAddress || '')
      .input('receiverName',    sql.NVarChar,      receiverName)
      .input('receiverPhone',   sql.NVarChar,      receiverPhone || '')
      .input('receiverAddress', sql.NVarChar,      receiverAddress)
      .input('weight',          sql.Decimal(10,2), weight || 0)
      .input('description',     sql.NVarChar,      description || '')
      .input('adminId',         sql.Int,           adminId)
      .query(`
        INSERT INTO Shipments
          (TrackingID, SenderName, SenderPhone, SenderAddress, ReceiverName, ReceiverPhone,
           ReceiverAddress, Weight, Description, Status, CreatedBy)
        VALUES
          (@trackingId, @senderName, @senderPhone, @senderAddress, @receiverName, @receiverPhone,
           @receiverAddress, @weight, @description, 'Shipment Received', @adminId)
      `);

    const newShipment = await pool.request()
      .input('trackingId', sql.NVarChar, trackingId)
      .query('SELECT ShipmentID FROM Shipments WHERE TrackingID = @trackingId');

    await pool.request()
      .input('shipmentId', sql.Int, newShipment.recordset[0].ShipmentID)
      .input('adminId',    sql.Int, adminId)
      .query(`
        INSERT INTO ShipmentLogs (ShipmentID, Status, Remarks, UpdatedBy, UpdatedByRole)
        VALUES (@shipmentId, 'Shipment Received', 'Shipment created and received at hub', @adminId, 'admin')
      `);

    return res.status(201).json({ success: true, message: 'Shipment created successfully.', trackingId });
  } catch (error) {
    console.error('Create shipment error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ---- STAFF MANAGEMENT ----

// GET /api/admin/staff
const getAllStaff = async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.request().query(`
      SELECT StaffID, StaffCode, Name, Email, Phone, Department, location, IsActive, CreatedAt
      FROM Staff ORDER BY CreatedAt DESC
    `);
    return res.status(200).json({ success: true, data: result.recordset });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/admin/staff
const createStaff = async (req, res) => {
  const { name, email, password, phone, department, location } = req.body;
  const adminId = req.user.id;

  if (!name || !email || !password)
    return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });

  try {
    const pool = getPool();
    const existing = await pool.request()
      .input('email', sql.NVarChar, email.trim().toLowerCase())
      .query('SELECT StaffID FROM Staff WHERE Email = @email');

    if (existing.recordset.length)
      return res.status(400).json({ success: false, message: 'Email already registered.' });

    const countResult = await pool.request().query('SELECT COUNT(*) AS cnt FROM Staff');
    const staffCode = `STF${String(countResult.recordset[0].cnt + 1).padStart(3, '0')}`;
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.request()
      .input('staffCode',  sql.NVarChar, staffCode)
      .input('name',       sql.NVarChar, name)
      .input('email',      sql.NVarChar, email.trim().toLowerCase())
      .input('password',   sql.NVarChar, hashedPassword)
      .input('phone',      sql.NVarChar, phone || '')
      .input('department', sql.NVarChar, department || '')
      .input('adminId',    sql.Int,      adminId)
      .input('location', sql.NVarChar, location || '')
      .query(`
        INSERT INTO Staff (StaffCode, Name, Email, Password, Phone, Department, location, CreatedBy)
        VALUES (@staffCode, @name, @email, @password, @phone, @department, @location, @adminId)
      `);

    return res.status(201).json({ success: true, message: 'Staff created successfully.', staffCode });
  } catch (error) {
    console.error('Create staff error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/admin/staff/:id  - Edit staff details
const updateStaff = async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, department, password, location } = req.body;

  try {
    const pool = getPool();

    // Check if staff exists
    const exists = await pool.request()
      .input('id', sql.Int, id)
      .query('SELECT StaffID FROM Staff WHERE StaffID = @id');
    if (!exists.recordset.length)
      return res.status(404).json({ success: false, message: 'Staff not found.' });

    // If email changed, check duplicate
    if (email) {
      const dup = await pool.request()
        .input('email', sql.NVarChar, email.trim().toLowerCase())
        .input('id',    sql.Int,      id)
        .query('SELECT StaffID FROM Staff WHERE Email = @email AND StaffID != @id');
      if (dup.recordset.length)
        return res.status(400).json({ success: false, message: 'Email already in use by another staff.' });
    }

    // Build dynamic update
    let setClauses = [];
    const request = pool.request().input('id', sql.Int, id);

    if (name)       { setClauses.push('Name = @name');             request.input('name',       sql.NVarChar, name); }
    if (email)      { setClauses.push('Email = @email');           request.input('email',      sql.NVarChar, email.trim().toLowerCase()); }
    if (phone)      { setClauses.push('Phone = @phone');           request.input('phone',      sql.NVarChar, phone); }
    if (department) { setClauses.push('Department = @department'); request.input('department', sql.NVarChar, department); }
    if (location) { setClauses.push('location = @location'); request.input('location', sql.NVarChar, location); }
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      setClauses.push('Password = @password');
      request.input('password', sql.NVarChar, hashed);
    }

    if (!setClauses.length)
      return res.status(400).json({ success: false, message: 'No fields to update.' });

    setClauses.push('UpdatedAt = GETDATE()');
    await request.query(`UPDATE Staff SET ${setClauses.join(', ')} WHERE StaffID = @id`);

    return res.status(200).json({ success: true, message: 'Staff updated successfully.' });
  } catch (error) {
    console.error('Update staff error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE /api/admin/staff/:id
const deleteStaff = async (req, res) => {
  const { id } = req.params;
  try {
    const pool = getPool();

    const exists = await pool.request()
      .input('id', sql.Int, id)
      .query('SELECT StaffID FROM Staff WHERE StaffID = @id');
    if (!exists.recordset.length)
      return res.status(404).json({ success: false, message: 'Staff not found.' });

    // Soft delete — IsActive = 0 (hard delete risks FK constraint on ShipmentLogs)
    await pool.request()
      .input('id', sql.Int, id)
      .query('UPDATE Staff SET IsActive = 0, UpdatedAt = GETDATE() WHERE StaffID = @id');

    return res.status(200).json({ success: true, message: 'Staff deleted successfully.' });
  } catch (error) {
    console.error('Delete staff error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/admin/staff/:id/toggle
const toggleStaffStatus = async (req, res) => {
  const { id } = req.params;
  try {
    const pool = getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query('UPDATE Staff SET IsActive = 1 - IsActive, UpdatedAt = GETDATE() WHERE StaffID = @id');
    return res.status(200).json({ success: true, message: 'Staff status toggled.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  adminLogin, getDashboard, getAllShipments, createShipment,
  getAllStaff, createStaff, updateStaff, deleteStaff, toggleStaffStatus,
};