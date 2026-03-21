/**
 * Sarvam AI Controller
 * Handles API endpoints for Sarvam AI TTS and STT
 */

const sarvamService = require('../services/sarvamAIService');

/**
 * Text-to-Speech endpoint
 * POST /api/sarvam/tts
 */
exports.textToSpeech = async (req, res) => {
  try {
    const { text, language = 'en', speaker = 'meera', speakingRate = 1.0, pitch = 1.0 } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Text is required'
      });
    }

    const result = await sarvamService.textToSpeech(text, {
      language,
      speaker,
      speakingRate,
      pitch
    });

    res.json(result);
  } catch (error) {
    console.error('TTS Controller Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Speech-to-Text endpoint
 * POST /api/sarvam/stt
 */
exports.speechToText = async (req, res) => {
  try {
    const { audioData, language = 'en-IN' } = req.body;

    if (!audioData) {
      return res.status(400).json({
        success: false,
        message: 'Audio data is required'
      });
    }

    const result = await sarvamService.speechToText(audioData, { language });

    res.json(result);
  } catch (error) {
    console.error('STT Controller Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get available voices and languages
 * GET /api/sarvam/voices
 */
exports.getVoices = async (req, res) => {
  try {
    const voices = await sarvamService.getAvailableVoices();
    res.json(voices);
  } catch (error) {
    console.error('Get Voices Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Check Sarvam AI service status
 * GET /api/sarvam/status
 */
exports.getStatus = async (req, res) => {
  try {
    const status = sarvamService.getStatus();
    res.json({
      success: true,
      ...status
    });
  } catch (error) {
    console.error('Status Check Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};
