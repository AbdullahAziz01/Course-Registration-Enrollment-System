require('dotenv').config();

const isTrusted = process.env.DB_TRUSTED === 'true';
const sql = isTrusted ? require('mssql/msnodesqlv8') : require('mssql');
const serverName = process.env.DB_SERVER || 'localhost\\SQLEXPRESS';
const dbName = process.env.DB_NAME || 'CourseRegistrationDB';

let config;

if (isTrusted) {
  // msnodesqlv8 with connection string for Windows Authentication
  config = {
    connectionString: `Driver={ODBC Driver 17 for SQL Server};Server=${serverName};Database=${dbName};Trusted_Connection=yes;`,
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    },
  };
} else {
  // Default tedious driver for SQL Server authentication
  config = {
    server: serverName,
    database: dbName,
    port: parseInt(process.env.DB_PORT) || 1433,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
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
}

let pool = null;

async function getPool() {
  if (!pool) {
    try {
      pool = await sql.connect(config);
      console.log('✅ Connected to SQL Server:', dbName);
    } catch (err) {
      console.error('❌ Database connection failed:', err.message || JSON.stringify(err));
      throw err;
    }
  }
  return pool;
}

async function closePool() {
  if (pool) {
    await pool.close();
    pool = null;
  }
}

module.exports = { sql, getPool, closePool };
