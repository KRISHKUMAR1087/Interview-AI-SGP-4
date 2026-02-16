
const db = require('./src/config/db');

async function createCoursesTable() {
  try {
    console.log('Creating courses table...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS public.courses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        description TEXT,
        category TEXT,
        difficulty TEXT,
        image_url TEXT,
        video_url TEXT,
        pdf_url TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
      );
    `);
    console.log('Courses table created successfully.');
    
    // Create trigger for updated_at
    console.log('Creating trigger for updated_at...');
    await db.query(`
      DROP TRIGGER IF EXISTS update_courses_updated_at ON public.courses;
      CREATE TRIGGER update_courses_updated_at
      BEFORE UPDATE ON public.courses
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
    `);
    console.log('Trigger created successfully.');

  } catch (err) {
    console.error('Error creating courses table:', err);
  } finally {
    process.exit();
  }
}

createCoursesTable();
