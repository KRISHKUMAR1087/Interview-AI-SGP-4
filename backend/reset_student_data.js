require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function resetStudentData() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Starting to reset all student progress data...\n');
    
    // Start transaction
    await client.query('BEGIN');
    
    // 1. Delete all interview sessions
    const sessionsResult = await client.query('DELETE FROM interview_sessions');
    console.log(`✅ Deleted ${sessionsResult.rowCount} interview session records`);
    
    // 2. Delete all aptitude results
    const aptitudeResult = await client.query('DELETE FROM aptitude_results');
    console.log(`✅ Deleted ${aptitudeResult.rowCount} aptitude result records`);
    
    // 3. Delete all DSA results
    const dsaResult = await client.query('DELETE FROM dsa_results');
    console.log(`✅ Deleted ${dsaResult.rowCount} DSA result records`);
    
    // 4. Reset course registrations to enrolled status
    const courseResetResult = await client.query('DELETE FROM course_registrations');
    console.log(`✅ Deleted ${courseResetResult.rowCount} course registration records`);
    
    // Commit transaction
    await client.query('COMMIT');
    
    console.log('\n✅ SUCCESS: All student progress data has been reset to zero!');
    console.log('📊 Student accounts remain intact - users can start fresh interviews and courses.');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ ERROR: Failed to reset student data:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

// Run the reset
console.log('='.repeat(60));
console.log('STUDENT PROGRESS DATA RESET UTILITY');
console.log('='.repeat(60));
console.log(`Database: ${process.env.DB_NAME}`);
console.log(`Host: ${process.env.DB_HOST}`);
console.log('='.repeat(60) + '\n');

resetStudentData();
