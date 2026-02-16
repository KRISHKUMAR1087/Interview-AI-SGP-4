
const db = require('./src/config/db');

async function checkTable() {
  try {
    const res = await db.query("SELECT to_regclass('public.courses');");
    console.log('Table check result:', res.rows[0]);
  } catch (err) {
    console.error('Error checking table:', err);
  } finally {
    process.exit();
  }
}

checkTable();
