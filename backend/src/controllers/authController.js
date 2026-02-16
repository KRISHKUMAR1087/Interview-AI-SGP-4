const db = require('../config/db');
const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  // NOTE: The frontend currently sends 'start' object for registration based on some flows. 
  // However, standard registration usually expects email/password directly or nested.
  // Based on typical flows, let's assume req.body contains { name, email, password } directly 
  // OR adapted to what the frontend actually sends. 
  // Let's stick to standard { name, email, password } for now and debug if frontend sends diff structure.
  
  const { name, email, password } = req.body;

  try {
    // Check if user exists
    const userCheck = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert User
    const newUser = await db.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
      [name, email, hashedPassword]
    );

    const user = newUser.rows[0];

    // Create Profile (Default)
    await db.query(
        'INSERT INTO profiles (user_id, full_name) VALUES ($1, $2)',
        [user.id, user.name]
    );



    // Create Token
    const payload = {
      user: {
        id: user.id,
        role: 'user'
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'secret', // Fallback for dev
      { expiresIn: '5d' },
      (err, token) => {
        if (err) throw err;
        res.status(201).json({ 
          success: true, 
          token, 
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: 'user'
          }
        });
      }
    );

    // Create User Role (User)
    await db.query(
      "INSERT INTO user_roles (user_id, role) VALUES ($1, 'user')",
      [user.id]
    );

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check user
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid Credentials' });
    }

    const user = result.rows[0];

    // Match password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid Credentials' });
    }

    // Get Role
    const roleRes = await db.query('SELECT role FROM user_roles WHERE user_id = $1', [user.id]);
    const role = roleRes.rows.length > 0 ? roleRes.rows[0].role : 'user';

    // Return Token
    const payload = {
      user: {
        id: user.id,
        role: role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '5d' },
      (err, token) => {
        if (err) throw err;
        res.status(200).json({ 
          success: true, 
          token, 
          user: { 
            id: user.id, 
            name: user.name, 
            email: user.email,
            role: role
          } 
        });
      }
    );

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
