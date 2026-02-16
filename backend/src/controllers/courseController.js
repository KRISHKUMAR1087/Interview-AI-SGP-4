const db = require('../config/db');

exports.enrollInCourse = async (req, res) => {
  const { courseId, courseTitle } = req.body;
  const userId = req.user.id; // From auth middleware

  if (!courseId) {
    return res.status(400).json({ success: false, message: 'Course ID is required' });
  }

  try {
    // Check if already enrolled
    const checkEnrollment = await db.query(
      'SELECT * FROM course_registrations WHERE user_id = $1 AND course_id = $2',
      [userId, courseId]
    );

    if (checkEnrollment.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
    }

    // Enroll
    const newEnrollment = await db.query(
      'INSERT INTO course_registrations (user_id, course_id, course_title) VALUES ($1, $2, $3) RETURNING *',
      [userId, courseId, courseTitle]
    );

    res.status(201).json({ success: true, data: newEnrollment.rows[0], message: 'Successfully enrolled in course' });
  } catch (err) {
    console.error('Error enrolling in course:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.getMyCourses = async (req, res) => {
  const userId = req.user.id;

  try {
    const courses = await db.query(
      'SELECT * FROM course_registrations WHERE user_id = $1 ORDER BY enrolled_at DESC',
      [userId]
    );

    res.status(200).json({ success: true, data: courses.rows });
  } catch (err) {
    console.error('Error fetching courses:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.getAllCourses = async (req, res) => {
  try {
    const courses = await db.query('SELECT * FROM courses ORDER BY created_at DESC');
    res.status(200).json({ success: true, data: courses.rows });
  } catch (err) {
    console.error('Error fetching all courses:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.createCourse = async (req, res) => {
  const { title, description, category, difficulty, image_url, video_url } = req.body;
  const pdf_url = req.file ? req.file.path.replace(/\\/g, "/") : null; // Normalize path for Windows

  if (!title) {
    return res.status(400).json({ success: false, message: 'Course Title is required' });
  }

  try {
    const newCourse = await db.query(
      'INSERT INTO courses (title, description, category, difficulty, image_url, video_url, pdf_url) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [title, description, category, difficulty, image_url, video_url, pdf_url]
    );

    res.status(201).json({ success: true, data: newCourse.rows[0], message: 'Course created successfully' });
  } catch (err) {
    console.error('Error creating course:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.updateCourse = async (req, res) => {
  const { id } = req.params;
  const { title, description, category, difficulty, image_url, video_url } = req.body;
  const pdf_url = req.file ? req.file.path.replace(/\\/g, "/") : undefined; // Only update if file is uploaded

  try {
    let query = 'UPDATE courses SET title = COALESCE($1, title), description = COALESCE($2, description), category = COALESCE($3, category), difficulty = COALESCE($4, difficulty), image_url = COALESCE($5, image_url), video_url = COALESCE($6, video_url)';
    const params = [title, description, category, difficulty, image_url, video_url];

    if (pdf_url !== undefined) {
      query += ', pdf_url = $' + (params.length + 1);
      params.push(pdf_url);
    }

    query += ' WHERE id = $' + (params.length + 1) + ' RETURNING *';
    params.push(id);

    const updatedCourse = await db.query(query, params);

    if (updatedCourse.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    res.json({ success: true, data: updatedCourse.rows[0], message: 'Course updated successfully' });
  } catch (err) {
    console.error('Error updating course:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.deleteCourse = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query('DELETE FROM courses WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (err) {
    console.error('Error deleting course:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
