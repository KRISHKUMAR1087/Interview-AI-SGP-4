const db = require('./src/config/db');

async function createAskedQuestionsTable() {
  try {
    console.log("Creating asked_questions table...");
    
    await db.query(`
      CREATE TABLE IF NOT EXISTS asked_questions (
        id SERIAL PRIMARY KEY,
        user_id UUID REFERENCES users(id),
        category VARCHAR(255),
        question_text TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("Table created successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Error creating table:", err);
    process.exit(1);
  }
}

createAskedQuestionsTable();
