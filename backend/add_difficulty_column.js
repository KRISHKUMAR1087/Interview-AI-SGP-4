const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function addDifficultyColumn() {
  try {
    console.log('Connecting to database...');
    const client = await pool.connect();
    console.log('Connected.');

    console.log('Adding "difficulty" column to "aptitude_results" table...');
    
    await client.query(`
      ALTER TABLE aptitude_results 
      ADD COLUMN IF NOT EXISTS difficulty VARCHAR(50);
    `);

    console.log('Success: "difficulty" column added (if it didn\'t exist).');
    
    client.release();
    process.exit(0);
  } catch (err) {
    console.error('Error adding column:', err);
    process.exit(1);
  }
}

addDifficultyColumn();
