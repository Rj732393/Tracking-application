const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
  server: 'RJ_MACHINE2O',
  port: 1433,
  database: 'PatliputraDB',
  user: 'sa',
  password: '1234@1234',
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let pool = null;

const connectDB = async () => {
  try {
    console.log('DB CONFIG:', {
      server: dbConfig.server,
      database: dbConfig.database,
      user: dbConfig.user,
    });

    if (pool) return pool;

    pool = await sql.connect(dbConfig);

    console.log('✅ MS SQL Database connected successfully');
    console.log(`Server: ${dbConfig.server} | DB: ${dbConfig.database}`);

    return pool;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

const getPool = () => {
  if (!pool) {
    throw new Error('Database not initialized. Call connectDB() first.');
  }
  return pool;
};

const closeDB = async () => {
  if (pool) {
    await pool.close();
    pool = null;
  }
};

module.exports = { connectDB, getPool, closeDB, sql };