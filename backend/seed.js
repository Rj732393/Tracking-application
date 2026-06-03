// seed.js - Run once after schema.sql to insert default data with proper bcrypt hashes
// Usage: cd backend && node seed.js

const sql = require('mssql');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbConfig = {
  server: process.env.DB_SERVER || 'RJ_MACHINE2O',
  port: parseInt(process.env.DB_PORT) || 1433,
  database: process.env.DB_NAME || 'PatliputraDB',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '1234@1234',
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true' ? true : false,
    trustServerCertificate: true,
    enableArithAbort: true,
  },
};

async function seed() {
  let pool;

  try {
    console.log('🔌 Connecting to PatliputraDB...');
    pool = await sql.connect(dbConfig);
    console.log('✅ Connected.\n');

    // ── 1. Default Admin ──────────────────────────────────────────────────────
    const adminEmail = 'admin@patliputralogistics.com';
    const adminPassword = 'Admin@123';

    const existingAdmin = await pool.request()
      .input('email', sql.NVarChar, adminEmail)
      .query('SELECT AdminID FROM Admins WHERE Email = @email');

    if (existingAdmin.recordset.length > 0) {
      console.log('⚠️  Admin already exists, skipping admin seed.');
    } else {
      const adminHash = await bcrypt.hash(adminPassword, 10);
      await pool.request()
        .input('name',     sql.NVarChar, 'Super Admin')
        .input('email',    sql.NVarChar, adminEmail)
        .input('password', sql.NVarChar, adminHash)
        .input('role',     sql.NVarChar, 'superadmin')
        .query(`
          INSERT INTO Admins (Name, Email, Password, Role)
          VALUES (@name, @email, @password, @role)
        `);
      console.log(`✅ Admin created`);
      console.log(`   Email   : ${adminEmail}`);
      console.log(`   Password: ${adminPassword}\n`);
    }

    // ── 2. Default Staff ──────────────────────────────────────────────────────
    const staffEmail = 'ravi@patliputralogistics.com';
    const staffPassword = 'Staff@123';

    const existingStaff = await pool.request()
      .input('email', sql.NVarChar, staffEmail)
      .query('SELECT StaffID FROM Staff WHERE Email = @email');

    if (existingStaff.recordset.length > 0) {
      console.log('⚠️  Staff already exists, skipping staff seed.');
    } else {
      // Get AdminID for CreatedBy reference
      const adminRow = await pool.request()
        .input('email', sql.NVarChar, adminEmail)
        .query('SELECT AdminID FROM Admins WHERE Email = @email');
      const adminId = adminRow.recordset[0]?.AdminID || null;

      const staffHash = await bcrypt.hash(staffPassword, 10);
      await pool.request()
        .input('staffCode',  sql.NVarChar, 'STF001')
        .input('name',       sql.NVarChar, 'Ravi Kumar')
        .input('email',      sql.NVarChar, staffEmail)
        .input('password',   sql.NVarChar, staffHash)
        .input('phone',      sql.NVarChar, '9876543210')
        .input('department', sql.NVarChar, 'Delivery')
        .input('adminId',    sql.Int,      adminId)
        .query(`
          INSERT INTO Staff (StaffCode, Name, Email, Password, Phone, Department, CreatedBy)
          VALUES (@staffCode, @name, @email, @password, @phone, @department, @adminId)
        `);
      console.log(`✅ Staff created`);
      console.log(`   StaffCode: STF001`);
      console.log(`   Email    : ${staffEmail}`);
      console.log(`   Password : ${staffPassword}\n`);
    }

    // ── 3. Sample Shipments ───────────────────────────────────────────────────
    const adminRow = await pool.request()
      .input('email', sql.NVarChar, adminEmail)
      .query('SELECT AdminID FROM Admins WHERE Email = @email');
    const adminId = adminRow.recordset[0]?.AdminID || null;

    const sampleShipments = [
      {
        trackingId: 'SHIP20240001',
        senderName: 'Amit Sharma', senderPhone: '9999111111', senderAddress: 'Delhi, India',
        receiverName: 'Priya Singh', receiverPhone: '8888222222', receiverAddress: 'Mumbai, India',
        weight: 2.5, description: 'Electronics', status: 'Delivered',
      },
      {
        trackingId: 'SHIP20240002',
        senderName: 'Rahul Verma', senderPhone: '7777333333', senderAddress: 'Chennai, India',
        receiverName: 'Neha Gupta', receiverPhone: '6666444444', receiverAddress: 'Bangalore, India',
        weight: 1.2, description: 'Documents', status: 'In Transit',
      },
      {
        trackingId: 'SHIP20240003',
        senderName: 'Sunita Rao', senderPhone: '5555555555', senderAddress: 'Pune, India',
        receiverName: 'Vikram Patil', receiverPhone: '4444666666', receiverAddress: 'Hyderabad, India',
        weight: 5.0, description: 'Clothing', status: 'Out for Delivery',
      },
    ];

    for (const s of sampleShipments) {
      const exists = await pool.request()
        .input('tid', sql.NVarChar, s.trackingId)
        .query('SELECT ShipmentID FROM Shipments WHERE TrackingID = @tid');

      if (exists.recordset.length > 0) {
        console.log(`⚠️  Shipment ${s.trackingId} already exists, skipping.`);
        continue;
      }

      await pool.request()
        .input('trackingId',      sql.NVarChar,    s.trackingId)
        .input('senderName',      sql.NVarChar,    s.senderName)
        .input('senderPhone',     sql.NVarChar,    s.senderPhone)
        .input('senderAddress',   sql.NVarChar,    s.senderAddress)
        .input('receiverName',    sql.NVarChar,    s.receiverName)
        .input('receiverPhone',   sql.NVarChar,    s.receiverPhone)
        .input('receiverAddress', sql.NVarChar,    s.receiverAddress)
        .input('weight',          sql.Decimal(10,2), s.weight)
        .input('description',     sql.NVarChar,    s.description)
        .input('status',          sql.NVarChar,    s.status)
        .input('adminId',         sql.Int,         adminId)
        .query(`
          INSERT INTO Shipments
            (TrackingID, SenderName, SenderPhone, SenderAddress,
             ReceiverName, ReceiverPhone, ReceiverAddress,
             Weight, Description, Status, CreatedBy)
          VALUES
            (@trackingId, @senderName, @senderPhone, @senderAddress,
             @receiverName, @receiverPhone, @receiverAddress,
             @weight, @description, @status, @adminId)
        `);

      // Get inserted ShipmentID
      const newRow = await pool.request()
        .input('tid', sql.NVarChar, s.trackingId)
        .query('SELECT ShipmentID FROM Shipments WHERE TrackingID = @tid');
      const shipmentId = newRow.recordset[0].ShipmentID;

      // Insert status logs
      const logsToInsert = [
        { status: 'Shipment Received', remarks: 'Package received at origin hub' },
        { status: 'In Transit',        remarks: 'Package dispatched from origin' },
      ];
      if (['Out for Delivery', 'Delivered'].includes(s.status)) {
        logsToInsert.push({ status: 'Out for Delivery', remarks: 'Out for final delivery' });
      }
      if (s.status === 'Delivered') {
        logsToInsert.push({ status: 'Delivered', remarks: 'Successfully delivered' });
      }

      for (const log of logsToInsert) {
        await pool.request()
          .input('shipmentId', sql.Int,      shipmentId)
          .input('status',     sql.NVarChar, log.status)
          .input('remarks',    sql.NVarChar, log.remarks)
          .input('adminId',    sql.Int,      adminId)
          .query(`
            INSERT INTO ShipmentLogs (ShipmentID, Status, Remarks, UpdatedBy, UpdatedByRole)
            VALUES (@shipmentId, @status, @remarks, @adminId, 'admin')
          `);
      }

      console.log(`✅ Shipment ${s.trackingId} inserted (${s.status})`);
    }

    console.log('\n🎉 Seed complete! PatliputraDB is ready.');
    console.log('─────────────────────────────────────────');
    console.log('Admin Login  → admin@patliputralogistics.com / Admin@123');
    console.log('Staff Login  → STF001 / Staff@123');
    console.log('─────────────────────────────────────────\n');

  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    if (pool) await pool.close();
  }
}

seed();