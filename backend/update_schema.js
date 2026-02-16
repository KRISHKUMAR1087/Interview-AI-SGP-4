const db = require('./src/config/db');

async function updateSchema() {
  const client = await db.connect();
  try {
    console.log('Adding difficulty column to aptitude_results...');
    await client.query('ALTER TABLE aptitude_results ADD COLUMN IF NOT EXISTS difficulty TEXT');
    console.log('Column added successfully.');
  } catch (err) {
    console.error('Error updating schema:', err);
  } finally {
    client.release();
    process.exit();
  }
}

updateSchema();
