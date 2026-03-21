/**
 * Sarvam AI Routes
 * Defines endpoints for text-to-speech and speech-to-text
 */

const express = require('express');
const router = express.Router();
const sarvamController = require('../controllers/sarvamController');

/**
 * Text-to-Speech
 * POST /api/sarvam/tts
 * Body: { text, language?, speaker?, speakingRate?, pitch? }
 */
router.post('/tts', sarvamController.textToSpeech);

/**
 * Speech-to-Text
 * POST /api/sarvam/stt
 * Body: { audioData, language? }
 */
router.post('/stt', sarvamController.speechToText);

/**
 * Get available voices and languages
 * GET /api/sarvam/voices
 */
router.get('/voices', sarvamController.getVoices);

/**
 * Check service status
 * GET /api/sarvam/status
 */
router.get('/status', sarvamController.getStatus);

module.exports = router;
