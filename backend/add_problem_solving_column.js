const db = require('./src/config/db');

async function addProblemSolvingColumn() {
  try {
    console.log("Checking for problem_solving_score column...");
    
    // Check if column exists
    const checkRes = await db.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='interview_sessions' AND column_name='problem_solving_score';
    `);

    if (checkRes.rows.length === 0) {
      console.log("Column not found. Adding problem_solving_score column...");
      await db.query(`
        ALTER TABLE interview_sessions 
        ADD COLUMN problem_solving_score INTEGER DEFAULT 0;
      `);
      console.log("Column added successfully!");
    } else {
      console.log("Column already exists. Skipping.");
    }

    process.exit(0);
  } catch (err) {
    console.error("Error adding column:", err);
    process.exit(1);
  }
}

addProblemSolvingColumn();
