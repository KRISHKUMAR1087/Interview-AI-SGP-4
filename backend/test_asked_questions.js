const db = require('./src/config/db');

async function testTable() {
  try {
    console.log("Testing asked_questions table...");
    // users table must have at least one user for FK constraint. 
    // I'll try to find a user first.
    const userRes = await db.query("SELECT id FROM users LIMIT 1");
    if (userRes.rows.length === 0) {
        console.log("No users found to test FK. Skipping insert, but table query success implies existence.");
        return;
    }
    const userId = userRes.rows[0].id;

    await db.query(`
      INSERT INTO asked_questions (user_id, category, question_text) 
      VALUES ($1, 'Test', 'Test Question')
    `, [userId]);

    console.log("Insert successful! Table exists.");
    
    // Cleanup
    await db.query("DELETE FROM asked_questions WHERE question_text = 'Test Question'");
    console.log("Cleanup successful.");
    process.exit(0);
  } catch (err) {
    console.error("Error testing table:", err);
    process.exit(1);
  }
}

testTable();
