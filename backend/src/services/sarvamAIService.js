/**
 * Sarvam AI Service
 * Provides Text-to-Speech (TTS) and Speech-to-Text (STT) functionality
 * API Documentation: https://docs.sarvam.ai/
 */

const axios = require('axios');

// Sarvam AI API endpoints
const SARVAM_API_BASE = 'https://api.sarvam.ai/v1';
const TTS_ENDPOINT = `${SARVAM_API_BASE}/text-to-speech`;
const STT_ENDPOINT = `${SARVAM_API_BASE}/speech-to-text`;

class SarvamAiService {
  constructor() {
    this.apiKey = process.env.SARVAM_API_KEY || null;
    this.isConfigured = !!this.apiKey;
  }

  /**
   * Text-to-Speech conversion using Sarvam AI
   * @param {string} text - Text to convert to speech
   * @param {Object} options - Configuration options
   * @param {string} options.language - Language code (e.g., 'en', 'hi', 'ta', 'te', 'ka', 'ml')
   * @param {number} options.speakingRate - Speaking rate (0.5 - 2.0)
   * @param {number} options.pitch - Pitch adjustment (-20 to 20)
   * @returns {Promise<Object>} - Audio data or error
   */
  async textToSpeech(text, options = {}) {
    if (!this.isConfigured) {
      console.warn('Sarvam AI TTS: API key not configured. Using placeholder.');
      return {
        success: false,
        message: 'Sarvam AI API key not configured. Add SARVAM_API_KEY to .env',
        audioUrl: null,
        audioBase64: null
      };
    }

    try {
      const payload = {
        inputs: [text],
        target_language_code: options.language || 'en',
        speaker: options.speaker || 'meera', // Sarvam offers various speakers
        pitch: options.pitch || 1.0,
        pace: options.speakingRate || 1.0,
        loudness: options.loudness || 1.0,
        enable_preprocessing: true
      };

      const response = await axios.post(TTS_ENDPOINT, payload, {
        headers: {
          'Content-Type': 'application/json',
          'API-Subscription-Key': this.apiKey
        },
        timeout: 30000
      });

      return {
        success: true,
        audioUrl: response.data.audios?.[0] || null,
        audioBase64: response.data.audios?.[0] || null,
        duration: response.data.durations?.[0] || null,
        message: 'Speech generated successfully'
      };
    } catch (error) {
      console.error('Sarvam AI TTS Error:', error.message);
      return {
        success: false,
        message: `Sarvam AI TTS Error: ${error.message}`,
        audioUrl: null,
        audioBase64: null
      };
    }
  }

  /**
   * Speech-to-Text conversion using Sarvam AI
   * @param {Buffer|string} audioData - Audio data (buffer or base64 string)
   * @param {Object} options - Configuration options
   * @param {string} options.language - Language code (e.g., 'en', 'hi', 'ta')
   * @returns {Promise<Object>} - Transcribed text or error
   */
  async speechToText(audioData, options = {}) {
    if (!this.isConfigured) {
      console.warn('Sarvam AI STT: API key not configured. Using placeholder.');
      return {
        success: false,
        message: 'Sarvam AI API key not configured. Add SARVAM_API_KEY to .env',
        text: null,
        confidence: 0
      };
    }

    try {
      // Convert buffer to base64 if needed
      let audioBase64;
      if (Buffer.isBuffer(audioData)) {
        audioBase64 = audioData.toString('base64');
      } else {
        audioBase64 = audioData;
      }

      const payload = {
        audio_data: audioBase64,
        language_code: options.language || 'en-IN'
      };

      const response = await axios.post(STT_ENDPOINT, payload, {
        headers: {
          'Content-Type': 'application/json',
          'API-Subscription-Key': this.apiKey
        },
        timeout: 30000
      });

      return {
        success: true,
        text: response.data.transcript || '',
        confidence: response.data.confidence || null,
        language: response.data.language_code || options.language,
        message: 'Speech recognized successfully'
      };
    } catch (error) {
      console.error('Sarvam AI STT Error:', error.message);
      return {
        success: false,
        message: `Sarvam AI STT Error: ${error.message}`,
        text: null,
        confidence: 0
      };
    }
  }

  /**
   * Get available Sarvam AI voices
   * @returns {Promise<Object>} - Available voices for TTS
   */
  async getAvailableVoices() {
    // Sarvam AI supports multiple Indian language speakers
    return {
      success: true,
      voices: [
        { id: 'meera', name: 'Meera', language: 'en', gender: 'female', description: 'Professional Female Voice' },
        { id: 'arjun', name: 'Arjun', language: 'en', gender: 'male', description: 'Professional Male Voice' },
        { id: 'aditi', name: 'Aditi', language: 'hi', gender: 'female', description: 'Hindi Female Voice' },
        { id: 'anand', name: 'Anand', language: 'hi', gender: 'male', description: 'Hindi Male Voice' }
      ],
      languages: ['en', 'hi', 'ta', 'te', 'ka', 'ml', 'mr', 'gu', 'bn']
    };
  }

  /**
   * Check if Sarvam AI is properly configured
   * @returns {boolean}
   */
  isReady() {
    return this.isConfigured;
  }

  /**
   * Get configuration status
   * @returns {Object}
   */
  getStatus() {
    return {
      configured: this.isConfigured,
      apiKey: this.isConfigured ? '***' + this.apiKey.slice(-4) : 'Not set',
      message: this.isConfigured 
        ? 'Sarvam AI is ready' 
        : 'Sarvam AI requires API key (set SARVAM_API_KEY in .env)'
    };
  }
}

module.exports = new SarvamAiService();
