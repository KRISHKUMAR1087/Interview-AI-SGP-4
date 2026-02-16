const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
// Middleware to check if user is authenticated (we need to implement/import this)
// For now assuming req.user is populated by a middleware in server.js or per route
// We should probably create a middleware file if it doesn't exist, but I'll stick to the plan.
// Based on current structure, I'll add a simple placeholder middleware or import if available.
// Checked files: only saw authController, no middleware file explicitly for auth verification.
// I will assume specific middleware will be applied in server.js or here.
// Let's create a simple auth middleware function here or fetch it if I missed it.
// Wait, I saw `server.js` doesn't have a global auth middleware for all routes. 
// I'll assume we need to protect these routes.

const verifyToken = require('../middleware/authMiddleware'); 
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer Storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/courses/';
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)){
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'course-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

router.post('/enroll', verifyToken, courseController.enrollInCourse);
router.get('/my-courses', verifyToken, courseController.getMyCourses);

// Admin Routes or Public Routes
router.get('/all', courseController.getAllCourses); // Public or Protected? Let's keep it public for now or standard auth.
const admin = require('../middleware/adminMiddleware');
router.post('/create', verifyToken, admin, upload.single('pdf'), courseController.createCourse);
router.put('/:id', verifyToken, admin, upload.single('pdf'), courseController.updateCourse);
router.delete('/:id', verifyToken, admin, courseController.deleteCourse);

module.exports = router;
