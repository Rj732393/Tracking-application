// controllers/trackingController.js - Public Customer Tracking
const { getPool, sql } = require('../config/db');

// GET /api/track/:trackingId - Public tracking (no auth needed)
const trackShipment = async (req, res) => {
  const { trackingId } = req.params;

  if (!trackingId || trackingId.trim() === '') {
    return res.status(400).json({ success: false, message: 'Tracking ID is required.' });
  }

  try {
    const pool = getPool();

    // Get shipment details
    const shipmentResult = await pool.request()
      .input('trackingId', sql.NVarChar, trackingId.trim().toUpperCase())
      .query(`
        SELECT
          s.TrackingID,
          s.SenderName,
          s.ReceiverName,
          s.ReceiverAddress,
          s.Weight,
          s.Description,
          s.Status,
          s.CreatedAt
        FROM Shipments s
        WHERE s.TrackingID = @trackingId
      `);

    if (shipmentResult.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No shipment found with this tracking ID. Please check and try again.',
      });
    }

    const shipment = shipmentResult.recordset[0];

    // Get status history/logs
    const logsResult = await pool.request()
      .input('trackingId', sql.NVarChar, trackingId.trim().toUpperCase())
      .query(`
        SELECT
          sl.Status,
          sl.Remarks,
          sl.UpdatedAt
        FROM ShipmentLogs sl
        INNER JOIN Shipments s ON sl.ShipmentID = s.ShipmentID
        WHERE s.TrackingID = @trackingId
        ORDER BY sl.UpdatedAt ASC
      `);

    return res.status(200).json({
      success: true,
      data: {
        trackingId: shipment.TrackingID,
        receiverName: shipment.ReceiverName,
        receiverAddress: shipment.ReceiverAddress,
        description: shipment.Description,
        weight: shipment.Weight,
        currentStatus: shipment.Status,
        createdAt: shipment.CreatedAt,
        timeline: logsResult.recordset,
      },
    });
  } catch (error) {
    console.error('Track shipment error:', error);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

module.exports = { trackShipment };
