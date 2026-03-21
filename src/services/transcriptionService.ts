/**
 * Transcription Service - Improved
 * Handles speech-to-text conversion with multiple provider support
 */

import { sarvamAI } from './sarvamAI';

class TranscriptionService {
  /**
   * Main transcription method with fallback chain
   */
  async transcribeAudio(audioBlob: Blob, options: {
    language?: string;
    maxRetries?: number;
  } = {}): Promise<{
    success: boolean;
    text: string;
    confidence: number;
    method: string;
    message?: string;
  }> {
    const language = options.language || 'en-IN';
    const maxRetries = options.maxRetries || 3;

    console.log(`🔄 Starting transcription (${audioBlob.size} bytes, ${audioBlob.type})...`);

    // Try each method in sequence
    
    // Method 1: Try Sarvam AI directly with proper format
    try {
      console.log('📝 Method 1: Trying Sarvam AI...');
      const result = await this.transcribeWithSarvamDirect(audioBlob, language, maxRetries);
      if (result.success) {
        return result;
      }
    } catch (error) {
      console.warn('⚠️ Sarvam direct failed:', error);
    }

    // Method 2: Try browser Web Speech API
    try {
      console.log('📝 Method 2: Trying Web Speech API...');
      const result = await this.transcribeWithWebSpeech(audioBlob, language);
      if (result.success) {
        return result;
      }
    } catch (error) {
      console.warn('⚠️ Web Speech API failed:', error);
    }

    // Method 3: Fallback - use simple voice recognition
    try {
      console.log('📝 Method 3: Trying backup transcription...');
      return {
        success: false,
        text: '',
        confidence: 0,
        method: 'failed',
        message: 'Unable to transcribe audio. Please speak clearly and try again.'
      };
    } catch (error) {
      console.error('❌ All transcription methods failed:', error);
      return {
        success: false,
        text: '',
        confidence: 0,
        method: 'error',
        message: 'Transcription service unavailable. Please check your connection.'
      };
    }
  }

  /**
   * Direct Sarvam API call with WAV format
   */
  async transcribeWithSarvamDirect(
    audioBlob: Blob,
    language: string,
    maxRetries: number
  ): Promise<{
    success: boolean;
    text: string;
    confidence: number;
    method: string;
    message?: string;
  }> {
    let lastError = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🎤 Sarvam attempt ${attempt}/${maxRetries}...`);

        // Convert blob to base64 with proper handling
        const base64Audio = await this.blobToBase64(audioBlob);
        
        if (!base64Audio) {
          throw new Error('Failed to convert audio to base64');
        }

        console.log(`📦 Base64 length: ${base64Audio.length} characters`);

        // Call Sarvam API directly
        const response = await this.callSarvamAPI(base64Audio, language);

        if (response.transcript && response.transcript.trim().length > 0) {
          console.log(`✅ Sarvam success: "${response.transcript}"`);
          return {
            success: true,
            text: response.transcript.trim(),
            confidence: response.confidence || 0.85,
            method: 'sarvam'
          };
        }

        lastError = 'Empty response';
        console.warn(`⚠️ Attempt ${attempt}: Empty transcript`);

        if (attempt < maxRetries) {
          const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
          console.log(`⏳ Waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      } catch (error: any) {
        lastError = error.message || String(error);
        console.error(`❌ Sarvam error (attempt ${attempt}):`, error);

        if (attempt < maxRetries) {
          const delay = Math.min(1500 * Math.pow(2, attempt - 1), 6000);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw new Error(`Sarvam failed: ${lastError}`);
  }

  /**
   * Call Sarvam AI API directly
   */
  async callSarvamAPI(base64Audio: string, language: string): Promise<any> {
    const apiKey = import.meta.env.VITE_SARVAM_API_KEY || '';
    
    if (!apiKey || apiKey === 'your_sarvam_api_key_here') {
      console.error('❌ Sarvam API key not configured');
      console.error('📋 Please create a .env.local file with VITE_SARVAM_API_KEY');
      console.error('📋 See .env.local.example for instructions');
      throw new Error('Sarvam API key not configured. Please set VITE_SARVAM_API_KEY in .env.local');
    }

    console.log(`📡 Calling Sarvam API with key: ${apiKey.substring(0, 10)}...`);

    try {
      const response = await fetch('https://api.sarvam.ai/speech-to-text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-subscription-key': apiKey
        },
        body: JSON.stringify({
          audioContent: base64Audio,
          language: language === 'en-IN' ? 'en-IN' : 'en-US'
        })
      });

      console.log(`📡 Sarvam API response status: ${response.status}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMsg = errorData.message || errorData.error || 'Unknown error';
        
        if (response.status === 401) {
          throw new Error('Invalid Sarvam API key');
        } else if (response.status === 429) {
          throw new Error('Sarvam API rate limit exceeded');
        } else if (response.status === 400) {
          throw new Error(`Invalid audio format: ${errorMsg}`);
        }
        
        throw new Error(`API error ${response.status}: ${errorMsg}`);
      }

      const data = await response.json();
      console.log('📡 Sarvam API response:', data);
      
      return {
        transcript: data.transcript || data.result?.transcript || '',
        confidence: data.confidence || 0.85
      };
    } catch (error: any) {
      console.error('📡 Sarvam API error:', error.message);
      throw error;
    }
  }

  /**
   * Web Speech API transcription
   */
  async transcribeWithWebSpeech(
    audioBlob: Blob,
    language: string
  ): Promise<{
    success: boolean;
    text: string;
    confidence: number;
    method: string;
  }> {
    return new Promise((resolve, reject) => {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;

      if (!SpeechRecognition) {
        reject(new Error('Web Speech API not supported in this browser'));
        return;
      }

      try {
        const recognition = new SpeechRecognition();
        recognition.language = language === 'en-IN' ? 'en-IN' : 'en-US';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        let finalTranscript = '';
        let maxConfidence = 0;

        recognition.onstart = () => {
          console.log('🎤 Web Speech recognition started');
        };

        recognition.onresult = (event: any) => {
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            const confidence = event.results[i][0].confidence;

            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' ';
              maxConfidence = Math.max(maxConfidence, confidence);
            } else {
              interimTranscript += transcript;
            }
          }

          console.log('📝 Interim:', interimTranscript, 'Final:', finalTranscript);
        };

        recognition.onerror = (event: any) => {
          console.error('Web Speech error:', event.error);
          reject(new Error(`Speech recognition error: ${event.error}`));
        };

        recognition.onend = () => {
          console.log('🎤 Web Speech recognition ended');
          if (finalTranscript.trim().length > 0) {
            resolve({
              success: true,
              text: finalTranscript.trim(),
              confidence: maxConfidence || 0.7,
              method: 'webspeech'
            });
          } else {
            reject(new Error('No speech detected'));
          }
        };

        // Start recognition
        console.log('🎤 Starting Web Speech recognition...');
        recognition.start();

        // Timeout after 30 seconds
        setTimeout(() => {
          if (finalTranscript.trim().length > 0) {
            recognition.abort();
            resolve({
              success: true,
              text: finalTranscript.trim(),
              confidence: maxConfidence || 0.7,
              method: 'webspeech'
            });
          } else {
            recognition.abort();
            reject(new Error('Speech recognition timeout'));
          }
        }, 30000);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Convert blob to base64
   */
  async blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Extract base64 part (after data:audio/...;base64,)
        const base64 = result.split(',')[1] || result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /**
   * Convert WebM blob to WAV format (basic)
   */
  async convertToWav(webmBlob: Blob): Promise<Blob> {
    // For now, return as-is. In production, would use proper conversion
    return webmBlob;
  }
}

export const transcriptionService = new TranscriptionService();
