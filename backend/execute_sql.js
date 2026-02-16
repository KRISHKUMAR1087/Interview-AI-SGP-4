require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function executeSqlFile() {
  const fileName = process.argv[2];
  if (!fileName) {
    console.error('Please provide a SQL file name to execute.');
    process.exit(1);
  }

  const filePath = path.join(__dirname, fileName);
  console.log(`Executing SQL file: ${filePath}`);

  try {
    const sql = fs.readFileSync(filePath, 'utf8');
    const client = await pool.connect();
    try {
      await client.query(sql);
      console.log('✅ SQL executed successfully.');
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('❌ Error executing SQL:', err.message);
  } finally {
    await pool.end();
  }
}

executeSqlFile();
