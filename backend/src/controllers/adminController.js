const db = require('../config/db');

exports.getDashboardData = async (req, res) => {
  try {
    // 1. Fetch all users with their roles
    const usersQuery = `
      SELECT 
        u.id, 
        u.name, 
        u.email, 
        ur.role,
        u.created_at
      FROM users u
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      ORDER BY u.created_at DESC
    `;
    const usersResult = await db.query(usersQuery);
    const users = usersResult.rows;

    // 2. Fetch Aggregated Stats
    const aptitudeQuery = `
      SELECT user_id, MAX(score) as max_score, COUNT(*) as attempts
      FROM aptitude_results
      GROUP BY user_id
    `;
    
    const dsaQuery = `
      SELECT user_id, COUNT(*) as solved_count 
      FROM dsa_results 
      WHERE status = 'solved'
      GROUP BY user_id
    `;

    const interviewQuery = `
      SELECT user_id, COUNT(*) as interview_count, AVG(overall_score) as avg_score
      FROM interview_sessions
      GROUP BY user_id
    `;

    const [aptitudeRes, dsaRes, interviewRes] = await Promise.all([
      db.query(aptitudeQuery),
      db.query(dsaQuery),
      db.query(interviewQuery)
    ]);

    const aptitudeMap = {};
    aptitudeRes.rows.forEach(row => {
      aptitudeMap[row.user_id] = { maxScore: row.max_score, attempts: row.attempts };
    });

    const dsaMap = {};
    dsaRes.rows.forEach(row => {
      dsaMap[row.user_id] = row.solved_count;
    });

    const interviewMap = {};
    interviewRes.rows.forEach(row => {
      interviewMap[row.user_id] = { 
        count: parseInt(row.interview_count), 
        avgScore: Math.round(parseFloat(row.avg_score) || 0) 
      };
    });

    // Merge data
    const dashboardData = users.map(user => ({
      ...user,
      aptitude: aptitudeMap[user.id] || { maxScore: 0, attempts: 0 },
      dsaSolved: dsaMap[user.id] || 0,
      interviews: interviewMap[user.id] || { count: 0, avgScore: 0 }
    }));

    res.json({ success: true, users: dashboardData });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.createAdmin = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // Check if user exists
    const userCheck = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Hash password
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert User
    const newUser = await db.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
      [name, email, hashedPassword]
    );

    const user = newUser.rows[0];

    // Create Profile
    await db.query(
      'INSERT INTO profiles (user_id, full_name) VALUES ($1, $2)',
      [user.id, user.name]
    );

    // Create User Role (Admin)
    await db.query(
      "INSERT INTO user_roles (user_id, role) VALUES ($1, 'admin')",
      [user.id]
    );

    res.status(201).json({ success: true, message: 'Admin created successfully', user });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Prevent deleting self (optional but good practice)
    if (req.user.id === id) {
        return res.status(400).json({ success: false, message: 'Cannot delete yourself' });
    }

    // Delete user (Cascading delete should handle related data if configured, 
    // otherwise we might need to delete from other tables first. 
    // Assuming foreign keys are set to ON DELETE CASCADE for simplicity, 
    // or we delete explicitly if needed. Let's try simple delete first.)
    
    // Explicitly delete from tables if CASCADE isn't guaranteed or to be safe
    await db.query('DELETE FROM profiles WHERE user_id = $1', [id]);
    await db.query('DELETE FROM user_roles WHERE user_id = $1', [id]);
    await db.query('DELETE FROM aptitude_results WHERE user_id = $1', [id]);
    await db.query('DELETE FROM dsa_results WHERE user_id = $1', [id]);
    
    // Finally delete user
    const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    // Update or Insert role (upsert logic if needed, but usually update is enough if user exists)
    // We assume user_roles has one entry per user for now based on previous code.
    const result = await db.query(
      'UPDATE user_roles SET role = $1 WHERE user_id = $2 RETURNING role',
      [role, id]
    );

    if (result.rowCount === 0) {
       // If no role row exists, maybe insert it?
       await db.query("INSERT INTO user_roles (user_id, role) VALUES ($1, $2)", [id, role]);
    }

    res.json({ success: true, message: 'User role updated successfully', role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.getUserDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Fetch User Basic Info & Profile
    const userQuery = `
      SELECT u.id, u.name, u.email, u.created_at, p.bio, p.avatar_url, ur.role
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      WHERE u.id = $1
    `;
    const userRes = await db.query(userQuery, [id]);

    if (userRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const user = userRes.rows[0];

    // 2. Fetch Aptitude Results
    const aptitudeRes = await db.query(
      'SELECT * FROM aptitude_results WHERE user_id = $1 ORDER BY created_at DESC',
      [id]
    );

    // 3. Fetch DSA Results
    const dsaRes = await db.query(
      'SELECT * FROM dsa_results WHERE user_id = $1 ORDER BY created_at DESC',
      [id]
    );

    // 4. Fetch AI Interview Sesseions
    const interviewRes = await db.query(
      'SELECT * FROM interview_sessions WHERE user_id = $1 ORDER BY created_at DESC',
      [id]
    );

    res.json({
      success: true,
      user,
      stats: {
        aptitude: aptitudeRes.rows,
        dsa: dsaRes.rows,
        interviews: interviewRes.rows
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
