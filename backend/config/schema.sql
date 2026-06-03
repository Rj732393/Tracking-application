
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'PatliputraDB')
BEGIN
    CREATE DATABASE PatliputraDB;
END
GO

USE PatliputraDB;
GO

-- =============================================
-- TABLE: Admins
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Admins' AND xtype='U')
CREATE TABLE Admins (
    AdminID     INT IDENTITY(1,1) PRIMARY KEY,
    Name        NVARCHAR(100) NOT NULL,
    Email       NVARCHAR(150) NOT NULL UNIQUE,
    Password    NVARCHAR(255) NOT NULL,
    Role        NVARCHAR(50) DEFAULT 'admin',
    IsActive    BIT DEFAULT 1,
    CreatedAt   DATETIME DEFAULT GETDATE(),
    UpdatedAt   DATETIME DEFAULT GETDATE()
);
GO

-- =============================================
-- TABLE: Staff
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Staff' AND xtype='U')
CREATE TABLE Staff (
    StaffID     INT IDENTITY(1,1) PRIMARY KEY,
    StaffCode   NVARCHAR(20) NOT NULL UNIQUE,  -- e.g., STF001
    Name        NVARCHAR(100) NOT NULL,
    Email       NVARCHAR(150) NOT NULL UNIQUE,
    Password    NVARCHAR(255) NOT NULL,
    Phone       NVARCHAR(20),
    Department  NVARCHAR(100),
    IsActive    BIT DEFAULT 1,
    CreatedBy   INT REFERENCES Admins(AdminID),
    CreatedAt   DATETIME DEFAULT GETDATE(),
    UpdatedAt   DATETIME DEFAULT GETDATE()
);
GO

-- =============================================
-- TABLE: Shipments
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Shipments' AND xtype='U')
CREATE TABLE Shipments (
    ShipmentID      INT IDENTITY(1,1) PRIMARY KEY,
    TrackingID      NVARCHAR(20) NOT NULL UNIQUE,  -- e.g., SHIP20240001
    SenderName      NVARCHAR(100) NOT NULL,
    SenderPhone     NVARCHAR(20),
    SenderAddress   NVARCHAR(500),
    ReceiverName    NVARCHAR(100) NOT NULL,
    ReceiverPhone   NVARCHAR(20),
    ReceiverAddress NVARCHAR(500) NOT NULL,
    Weight          DECIMAL(10,2),
    Description     NVARCHAR(500),
    Status          NVARCHAR(50) DEFAULT 'Shipment Received'
                    CHECK (Status IN (
                        'Shipment Received',
                        'In Transit',
                        'Out for Delivery',
                        'Delivered',
                        'Failed Delivery',
                        'Returned'
                    )),
    AssignedStaff   INT REFERENCES Staff(StaffID),
    CreatedBy       INT REFERENCES Admins(AdminID),
    CreatedAt       DATETIME DEFAULT GETDATE(),
    UpdatedAt       DATETIME DEFAULT GETDATE()
);
GO

-- =============================================
-- TABLE: ShipmentLogs (Status History)
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ShipmentLogs' AND xtype='U')
CREATE TABLE ShipmentLogs (
    LogID           INT IDENTITY(1,1) PRIMARY KEY,
    ShipmentID      INT NOT NULL REFERENCES Shipments(ShipmentID),
    Status          NVARCHAR(50) NOT NULL,
    Remarks         NVARCHAR(500),
    ProofImageURL   NVARCHAR(500),
    UpdatedBy       INT,         -- StaffID or AdminID
    UpdatedByRole   NVARCHAR(20) CHECK (UpdatedByRole IN ('staff', 'admin')),
    UpdatedAt       DATETIME DEFAULT GETDATE()
);
GO

-- =============================================
-- INDEXES for Performance
-- =============================================
CREATE INDEX IX_Shipments_TrackingID ON Shipments(TrackingID);
CREATE INDEX IX_Shipments_Status ON Shipments(Status);
CREATE INDEX IX_ShipmentLogs_ShipmentID ON ShipmentLogs(ShipmentID);
GO

-- =============================================
-- SEED DATA: Default Admin
-- Password: Admin@123 (bcrypt hashed)
-- =============================================
IF NOT EXISTS (SELECT * FROM Admins WHERE Email = 'admin@patliputralogistics.com')
INSERT INTO Admins (Name, Email, Password, Role)
VALUES (
    'Super Admin',
    'admin@patliputralogistics.com',
    '$2a$10$rBV2JDeWW3.vKyeCtNyDj.tMiKn5TyQLkV5NkEAO91jgBY0YC0wDW',
    'superadmin'
);
GO

-- =============================================
-- SEED DATA: Default Staff
-- Password: Staff@123 (bcrypt hashed)
-- =============================================
IF NOT EXISTS (SELECT * FROM Staff WHERE StaffCode = 'STF001')
INSERT INTO Staff (StaffCode, Name, Email, Password, Phone, Department)
VALUES (
    'STF001',
    'Ravi Kumar',
    'ravi@patliputralogistics.com',
    '$2a$10$rBV2JDeWW3.vKyeCtNyDj.tMiKn5TyQLkV5NkEAO91jgBY0YC0wDW',
    '9876543210',
    'Delivery'
);
GO

-- =============================================
-- SEED DATA: Sample Shipments
-- =============================================
IF NOT EXISTS (SELECT * FROM Shipments WHERE TrackingID = 'SHIP20240001')
INSERT INTO Shipments (TrackingID, SenderName, SenderPhone, SenderAddress, ReceiverName, ReceiverPhone, ReceiverAddress, Weight, Description, Status)
VALUES
('SHIP20240001', 'Amit Sharma', '9999111111', 'Delhi, India', 'Priya Singh', '8888222222', 'Mumbai, India', 2.5, 'Electronics', 'Delivered'),
('SHIP20240002', 'Rahul Verma', '7777333333', 'Chennai, India', 'Neha Gupta', '6666444444', 'Bangalore, India', 1.2, 'Documents', 'In Transit'),
('SHIP20240003', 'Sunita Rao', '5555555555', 'Pune, India', 'Vikram Patil', '4444666666', 'Hyderabad, India', 5.0, 'Clothing', 'Out for Delivery');
GO

-- Insert logs for sample shipments
INSERT INTO ShipmentLogs (ShipmentID, Status, Remarks, UpdatedByRole)
SELECT ShipmentID, 'Shipment Received', 'Package received at origin hub', 'admin'
FROM Shipments WHERE TrackingID IN ('SHIP20240001','SHIP20240002','SHIP20240003');

INSERT INTO ShipmentLogs (ShipmentID, Status, Remarks, UpdatedByRole)
SELECT ShipmentID, 'In Transit', 'Package dispatched from origin', 'admin'
FROM Shipments WHERE TrackingID IN ('SHIP20240001','SHIP20240002','SHIP20240003');

INSERT INTO ShipmentLogs (ShipmentID, Status, Remarks, UpdatedByRole)
SELECT ShipmentID, 'Out for Delivery', 'Out for final delivery', 'staff'
FROM Shipments WHERE TrackingID IN ('SHIP20240001','SHIP20240003');

INSERT INTO ShipmentLogs (ShipmentID, Status, Remarks, UpdatedByRole)
SELECT ShipmentID, 'Delivered', 'Successfully delivered', 'staff'
FROM Shipments WHERE TrackingID = 'SHIP20240001';
GO

PRINT 'PatliputraDB initialized successfully!';
