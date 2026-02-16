const fs = require('fs');
const path = require('path');
const db = require('./src/config/db');

async function runSetup() {
  const client = await db.connect();
  try {
    const sqlPath = path.join(__dirname, 'database_setup.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('Running database_setup.sql...');
    await client.query(sql);
    console.log('Database setup completed successfully.');
  } catch (err) {
    console.error('Error running setup:', err);
  } finally {
    client.release();
    process.exit();
  }
}

runSetup();
