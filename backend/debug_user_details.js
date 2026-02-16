
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const db = require('./src/config/db');

console.log('Starting debug script...');
console.log('DB Config:', {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    db: process.env.DB_NAME
});

async function testUserDetails() {
  try {
    console.log('Connecting to DB...');
    // Get a user ID to test with
    const usersRes = await db.query('SELECT id, email FROM users LIMIT 1');
    if (usersRes.rows.length === 0) {
      console.log('No users found in database to test.');
      return;
    }
    const userId = usersRes.rows[0].id;
    console.log(`Testing with User ID: ${userId} (${usersRes.rows[0].email})`);

    // 1. Fetch User Basic Info
    console.log('1. Fetching user info...');
    const userQuery = `
      SELECT u.id, u.name, u.email, u.created_at, p.bio, p.avatar_url, ur.role
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      WHERE u.id = $1
    `;
    const userRes = await db.query(userQuery, [userId]);
    console.log('User Info Result:', userRes.rows[0]);

    // 2. Fetch Aptitude Results
    console.log('2. Fetching Aptitude results...');
    const aptitudeRes = await db.query(
      'SELECT * FROM aptitude_results WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    console.log(`Found ${aptitudeRes.rows.length} aptitude records.`);

    // 3. Fetch DSA Results
    console.log('3. Fetching DSA results...');
    const dsaRes = await db.query(
      'SELECT * FROM dsa_results WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    console.log(`Found ${dsaRes.rows.length} DSA records.`);

    // 4. Fetch AI Interview Sesseions
    console.log('4. Fetching Interview sessions...');
    const interviewRes = await db.query(
      'SELECT * FROM interview_sessions WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    console.log(`Found ${interviewRes.rows.length} interview records.`);

    console.log('SUCCESS: All queries executed without error.');

  } catch (err) {
    console.error('ERROR OCCURRED:', err);
  } finally {
    console.log('Done. Waiting 2s before exit...');
    setTimeout(() => process.exit(), 2000);
  }
}

testUserDetails();
