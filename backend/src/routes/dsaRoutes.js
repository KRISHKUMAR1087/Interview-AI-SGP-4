const express = require('express');
const router = express.Router();
const dsaController = require('../controllers/dsaController');
const auth = require('../middleware/authMiddleware');

router.post('/generate-tests', auth, dsaController.generateTests);

module.exports = router;
