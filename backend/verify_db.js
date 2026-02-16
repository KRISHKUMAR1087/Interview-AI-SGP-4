require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function verifyConnection() {
  console.log('--- Database Connection Verification ---');
  console.log(`Host: ${process.env.DB_HOST}`);
  console.log(`Port: ${process.env.DB_PORT}`);
  console.log(`User: ${process.env.DB_USER}`);
  console.log(`Database: ${process.env.DB_NAME}`);
  console.log('----------------------------------------');

  try {
    const client = await pool.connect();
    console.log('✅ Successfully connected to the database!');
    
    // Check if tables exist
    const res = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('Tables found in this database:');
    res.rows.forEach(row => console.log(` - ${row.table_name}`));
    
    const requiredTables = ['aptitude_results', 'dsa_results', 'interview_sessions', 'users'];
    const foundTables = res.rows.map(r => r.table_name);
    const missing = requiredTables.filter(t => !foundTables.includes(t));
    
    if (missing.length > 0) {
        console.error('❌ FAIL: Missing required tables:', missing.join(', '));
    } else {
        console.log('✅ All required tables are present.');
    }

    client.release();
  } catch (err) {
    console.error('❌ Connection Failed:', err.message);
  } finally {
    await pool.end();
  }
}

verifyConnection();
