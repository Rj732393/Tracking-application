# ShipTrack - Shipment Management System
**Stack: React + Node.js/Express + MS SQL Server**

---

## 📁 Project Structure
```
shiptrack/
├── backend/                  ← Node.js + Express API
│   ├── config/
│   │   ├── db.js             ← MS SQL connection
│   │   └── schema.sql        ← Database tables + seed data
│   ├── controllers/
│   │   ├── trackingController.js  ← Public tracking
│   │   ├── staffController.js     ← Staff operations
│   │   └── adminController.js     ← Admin management
│   ├── middleware/
│   │   └── auth.js           ← JWT authentication
│   ├── routes/
│   │   ├── tracking.js
│   │   ├── staff.js
│   │   └── admin.js
│   ├── server.js             ← Main entry point
│   ├── .env.example          ← Copy to .env and fill values
│   └── package.json
│
└── frontend/                 ← React App
    ├── public/
    │   └── index.html
    └── src/
        ├── context/AuthContext.js
        ├── utils/api.js
        ├── styles/global.css
        ├── components/shared/ProtectedRoute.js
        ├── pages/
        │   ├── CustomerTracking.js   ← Public tracking page
        │   ├── StaffLogin.js
        │   ├── StaffDashboard.js
        │   ├── AdminLogin.js
        │   └── AdminDashboard.js
        ├── App.js
        └── index.js
```

---

## 🚀 Setup Instructions

### Step 1: MS SQL Database
1. Open **SQL Server Management Studio (SSMS)**
2. Open file: `backend/config/schema.sql`
3. Execute the entire script — it will:
   - Create `ShipTrackDB` database
   - Create all tables
   - Insert demo admin, staff, and sample shipments

### Step 2: Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials

npm install
npm run dev
# Server starts at http://localhost:5000
```

### Step 3: Frontend Setup
```bash
cd frontend
npm install
npm start
# App opens at http://localhost:3000
```

---

## 🌐 Application URLs

| URL | Description |
|-----|-------------|
| `http://localhost:3000/` | Customer Tracking (Public) |
| `http://localhost:3000/staff/login` | Staff Login |
| `http://localhost:3000/staff/dashboard` | Staff Dashboard |
| `http://localhost:3000/admin/login` | Admin Login |
| `http://localhost:3000/admin/dashboard` | Admin Panel |

---

## 🔑 Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin@shiptrack.com | Admin@123 |
| Staff | STF001 (or ravi@shiptrack.com) | Staff@123 |

---

## 📦 Sample Tracking IDs
- `SHIP20240001` — Delivered
- `SHIP20240002` — In Transit
- `SHIP20240003` — Out for Delivery

---

## 🔌 API Endpoints

### Public
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/track/:trackingId` | Track shipment |

### Staff (JWT Required)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/staff/login` | Login |
| GET | `/api/staff/shipment/:id` | Get shipment |
| PUT | `/api/staff/shipment/:id/status` | Update status |
| POST | `/api/staff/logout` | Logout |

### Admin (JWT Required)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/admin/login` | Login |
| GET | `/api/admin/dashboard` | Stats overview |
| GET | `/api/admin/shipments` | List shipments |
| POST | `/api/admin/shipments` | Create shipment |
| GET | `/api/admin/staff` | List staff |
| POST | `/api/admin/staff` | Create staff |
| PUT | `/api/admin/staff/:id/toggle` | Enable/Disable staff |

---

## 🗃️ Database Tables
- **Admins** — Admin users with roles
- **Staff** — Delivery staff with StaffCode (STF001, etc.)
- **Shipments** — All shipment records with TrackingID
- **ShipmentLogs** — Status history for every shipment

---

## 🛠️ Tech Stack
- **Frontend**: React 18, React Router v6, Axios, React Hot Toast
- **Backend**: Node.js, Express 4, JWT Auth, bcryptjs
- **Database**: MS SQL Server (via `mssql` npm package)
