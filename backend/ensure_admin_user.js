require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function ensureAdminUser() {
  console.log('--- Ensuring Admin User Exists ---');

  try {
    const client = await pool.connect();
    
    const email = 'admin@interview.com';
    const password = 'admin123';
    const name = 'System Admin';

    // 1. Check if user exists
    const userRes = await client.query('SELECT * FROM users WHERE email = $1', [email]);
    
    let userId;

    if (userRes.rows.length === 0) {
        console.log(`User ${email} not found. Creating...`);
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const insertRes = await client.query(
            'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
            [name, email, hashedPassword]
        );
        userId = insertRes.rows[0].id;
        console.log(`User created with ID: ${userId}`);

        // Create Profile
        await client.query(
            'INSERT INTO profiles (user_id, full_name) VALUES ($1, $2)',
            [userId, name]
        );
    } else {
        console.log(`User ${email} already exists.`);
        userId = userRes.rows[0].id;
        
        // Optional: Reset password if you want strict enforcement
        // const salt = await bcrypt.genSalt(10);
        // const hashedPassword = await bcrypt.hash(password, salt);
        // await client.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hashedPassword, userId]);
        // console.log('Password reset to default.');
    }

    // 2. Ensure Admin Role
    const roleRes = await client.query('SELECT * FROM user_roles WHERE user_id = $1', [userId]);
    
    if (roleRes.rows.length === 0) {
        console.log('Assigning admin role...');
        await client.query("INSERT INTO user_roles (user_id, role) VALUES ($1, 'admin')", [userId]);
    } else if (roleRes.rows[0].role !== 'admin') {
        console.log('Updating role to admin...');
        await client.query("UPDATE user_roles SET role = 'admin' WHERE user_id = $1", [userId]);
    } else {
        console.log('User already has admin role.');
    }

    console.log('✅ Admin user setup complete.');
    client.release();
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await pool.end();
  }
}

ensureAdminUser();
