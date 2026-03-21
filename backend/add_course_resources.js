require('dotenv').config();
const db = require('./src/config/db');

async function addCourseResourcesColumns() {
  try {
    console.log("Checking for video_url and pdf_url columns...");
    
    // Check if columns exist
    const checkRes = await db.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='courses' AND column_name IN ('video_url', 'pdf_url');
    `);

    const existingColumns = checkRes.rows.map(row => row.column_name);

    if (!existingColumns.includes('video_url')) {
      console.log("Adding video_url column...");
      await db.query(`ALTER TABLE courses ADD COLUMN video_url TEXT;`);
    }

    if (!existingColumns.includes('pdf_url')) {
      console.log("Adding pdf_url column...");
      await db.query(`ALTER TABLE courses ADD COLUMN pdf_url TEXT;`);
    }

    console.log("Columns added/verified successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Error adding columns:", err);
    process.exit(1);
  }
}

addCourseResourcesColumns();
