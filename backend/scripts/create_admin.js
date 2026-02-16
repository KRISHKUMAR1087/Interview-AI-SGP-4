require('dotenv').config({ path: '../.env' });
const db = require('../src/config/db');
const bcrypt = require('bcryptjs');

const email = process.argv[2] || 'admin@interview.com';
const password = process.argv[3] || 'admin123';
const name = 'Admin User';

const createAdmin = async () => {
  try {
    console.log(`Processing admin setup for: ${email}`);
    
    // 1. Check if user exists
    const userCheck = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    
    let userId;

    if (userCheck.rows.length > 0) {
      console.log(`User ${email} found in database.`);
      userId = userCheck.rows[0].id;
    } else {
      console.log(`User ${email} NOT found. Creating new user...`);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = await db.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
        [name, email, hashedPassword]
      );
      userId = newUser.rows[0].id;
      
      // Create profile for new user
      await db.query('INSERT INTO profiles (user_id, full_name) VALUES ($1, $2)', [userId, name]);
      console.log(`Created new user with ID: ${userId}`);
    }

    // 2. Promote to Admin
    const roleCheck = await db.query('SELECT * FROM user_roles WHERE user_id = $1', [userId]);
    
    if (roleCheck.rows.length > 0) {
        await db.query("UPDATE user_roles SET role = 'admin' WHERE user_id = $1", [userId]);
        console.log(`Updated existing role to 'admin'.`);
    } else {
        await db.query("INSERT INTO user_roles (user_id, role) VALUES ($1, 'admin')", [userId]);
        console.log(`Inserted new 'admin' role.`);
    }

    console.log(`\nSUCCESS!`);
    console.log(`Email: ${email}`);
    if (userCheck.rows.length === 0) {
        console.log(`Password: ${password}`);
    } else {
        console.log(`Password: (Use existing password)`);
    }
    
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin:', err);
    process.exit(1);
  }
};

createAdmin();
