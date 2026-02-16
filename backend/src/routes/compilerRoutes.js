const express = require('express');
const router = express.Router();
const compilerController = require('../controllers/compilerController');
const auth = require('../middleware/authMiddleware');

// Route: POST /api/compiler/execute
// Public or Protected: Protected (recommended to avoid spam)
router.post('/execute', auth, compilerController.executeCode);

module.exports = router;
