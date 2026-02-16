const express = require('express');
const router = express.Router();
const voiceController = require('../controllers/voiceController');

router.post('/start', voiceController.startVoiceSession);
router.post('/chat', voiceController.chatWithMira);

module.exports = router;
