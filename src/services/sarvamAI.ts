/**
 * Sarvam AI Client Service
 * Frontend service for interacting with Sarvam AI endpoints
 */

import api from './api';

class SarvamAIClient {
  /**
   * Convert text to speech
   * @param {string} text - Text to convert
   * @param {Object} options - Configuration options
   */
  async textToSpeech(text: string, options: {
    language?: string;
    speaker?: string;
    speakingRate?: number;
    pitch?: number;
  } = {}) {
    try {
      const response = await api.post('/api/sarvam/tts', {
        text,
        language: options.language || 'en',
        speaker: options.speaker || 'meera',
        speakingRate: options.speakingRate || 1.0,
        pitch: options.pitch || 1.0
      });

      return {
        success: response.data.success,
        audioUrl: response.data.audioUrl,
        audioBase64: response.data.audioBase64,
        message: response.data.message
      };
    } catch (error: any) {
      console.error('Sarvam TTS Error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to generate speech',
        audioUrl: null,
        audioBase64: null
      };
    }
  }

  /**
   * Convert speech to text
   * @param {Blob | string} audioData - Audio blob or base64 string
   * @param {Object} options - Configuration options
   */
  async speechToText(audioData: Blob | string, options: {
    language?: string;
  } = {}) {
    try {
      let audioBase64: string;

      // Convert blob to base64 if needed
      if (audioData instanceof Blob) {
        audioBase64 = await this.blobToBase64(audioData);
      } else {
        audioBase64 = audioData;
      }

      const response = await api.post('/api/sarvam/stt', {
        audioData: audioBase64,
        language: options.language || 'en-IN'
      });

      return {
        success: response.data.success,
        text: response.data.text,
        confidence: response.data.confidence,
        message: response.data.message
      };
    } catch (error: any) {
      console.error('Sarvam STT Error:', error);
      return {
        success: false,
        text: null,
        message: error.response?.data?.message || 'Failed to transcribe speech',
        confidence: 0
      };
    }
  }

  /**
   * Get available voices and languages
   */
  async getVoices() {
    try {
      const response = await api.get('/api/sarvam/voices');
      return {
        success: response.data.success,
        voices: response.data.voices,
        languages: response.data.languages
      };
    } catch (error: any) {
      console.error('Get Voices Error:', error);
      return {
        success: false,
        voices: [],
        languages: []
      };
    }
  }

  /**
   * Check Sarvam AI service status
   */
  async getStatus() {
    try {
      const response = await api.get('/api/sarvam/status');
      return {
        success: response.data.success,
        configured: response.data.configured,
        message: response.data.message
      };
    } catch (error: any) {
      console.error('Status Check Error:', error);
      return {
        success: false,
        configured: false,
        message: 'Failed to check service status'
      };
    }
  }

  /**
   * Convert blob to base64 string
   */
  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data URL prefix if present (e.g., "data:audio/wav;base64,")
        const base64Only = base64String.includes(',')
          ? base64String.split(',')[1]
          : base64String;
        resolve(base64Only);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}

export const sarvamAI = new SarvamAIClient();
export type { SarvamAIClient };
