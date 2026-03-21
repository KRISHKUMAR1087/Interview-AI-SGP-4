# Sarvam AI Integration - Developer Quick Reference

This file provides code examples for using Sarvam AI in the application.

---

## 1. FRONTEND: Using Sarvam AI in React Components

Import the Sarvam AI client:

```typescript
import { sarvamAI } from '@/services/sarvamAI';
import { useState } from 'react';

export function MyInterviewComponent() {
  const [isPlaying, setIsPlaying] = useState(false);

  // Example 1: Convert text to speech and play
  async function speakQuestion(questionText: string) {
    try {
      setIsPlaying(true);
      
      const result = await sarvamAI.textToSpeech(questionText, {
        language: 'en',           // English
        speaker: 'meera',         // Female voice
        speakingRate: 1.0,        // Normal speed
        pitch: 1.0                // Normal pitch
      });

      if (result.success) {
        // Create audio element and play
        const audio = new Audio();
        audio.src = `data:audio/wav;base64,${result.audioBase64}`;
        
        audio.onended = () => {
          setIsPlaying(false);
          // Do something after speech ends
        };

        await audio.play();
      } else {
        console.error('TTS Error:', result.message);
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error:', error);
      setIsPlaying(false);
    }
  }

  // Example 2: Transcribe audio
  async function transcribeAudio(audioBlob: Blob) {
    try {
      const result = await sarvamAI.speechToText(audioBlob, {
        language: 'en-IN'  // Indian English
      });

      if (result.success) {
        console.log('Transcribed:', result.text);
        console.log('Confidence:', result.confidence); // 0-1 scale
        return result.text;
      } else {
        console.error('STT Error:', result.message);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  }

  // Example 3: Get available voices
  async function showAvailableVoices() {
    const voiceData = await sarvamAI.getVoices();
    console.log('Available voices:', voiceData.voices);
    console.log('Supported languages:', voiceData.languages);
  }

  return (
    <div>
      <button 
        onClick={() => speakQuestion("Tell me about yourself")}
        disabled={isPlaying}
      >
        Ask Question
      </button>
    </div>
  );
}
```

---

## 2. BACKEND: Using Sarvam AI Service

In your backend route handler:

```javascript
const sarvamService = require('../services/sarvamAIService');

async function handleTTSRequest(req, res) {
  const { text, language, speaker } = req.body;

  try {
    // Call Sarvam AI service
    const result = await sarvamService.textToSpeech(text, {
      language: language || 'en',
      speaker: speaker || 'meera'
    });

    if (result.success) {
      // Send audio data to client
      res.json({
        success: true,
        audioBase64: result.audioBase64,
        duration: result.duration
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
}
```

---

## 3. HOOK PATTERN: Create a Custom Hook for Interview Voice

```typescript
import { useCallback, useRef, useState } from 'react';

export function useInterviewVoice() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSarvamReady, setIsSarvamReady] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Check Sarvam AI status on mount
  const checkSarvamStatus = useCallback(async () => {
    const status = await sarvamAI.getStatus();
    setIsSarvamReady(status.configured);
  }, []);

  // Speak text with automatic fallback
  const speak = useCallback(async (
    text: string,
    onEnd?: () => void,
    options?: { language?: string; speaker?: string }
  ) => {
    try {
      setIsPlaying(true);

      if (!isSarvamReady) {
        // Use Web Speech API fallback
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onend = () => {
          setIsPlaying(false);
          onEnd?.();
        };
        window.speechSynthesis.speak(utterance);
        return;
      }

      // Use Sarvam AI
      const result = await sarvamAI.textToSpeech(text, {
        language: options?.language || 'en',
        speaker: options?.speaker || 'meera'
      });

      if (result.success && result.audioBase64) {
        const audio = new Audio();
        audio.src = `data:audio/wav;base64,${result.audioBase64}`;
        
        audio.onended = () => {
          setIsPlaying(false);
          onEnd?.();
        };

        audioRef.current = audio;
        await audio.play();
      }
    } catch (error) {
      console.error('Speech error:', error);
      setIsPlaying(false);
    }
  }, [isSarvamReady]);

  return {
    speak,
    isPlaying,
    isSarvamReady,
    checkSarvamStatus
  };
}
```

---

## 4. USAGE IN VOICEINTERVIEW COMPONENT

This is how it's used in `src/pages/VoiceInterview.tsx`:

```typescript
import { useInterviewVoice } from '@/hooks/useInterviewVoice';
import { useEffect } from 'react';

export function ImprovedVoiceInterview() {
  const { speak, isPlaying, isSarvamReady } = useInterviewVoice();

  // Initialize
  useEffect(() => {
    const init = async () => {
      // Check Sarvam AI
      if (isSarvamReady) {
        console.log('Using Sarvam AI for voice');
      } else {
        console.log('Using Web Speech API');
      }

      // Speak initial greeting
      await speak(
        "Hello! Welcome to your interview session.",
        () => {
          startListening(); // Continue after speech ends
        },
        { language: 'en', speaker: 'meera' }
      );
    };

    init();
  }, []);

  return <div>{isPlaying ? 'Speaking...' : 'Ready'}</div>;
}
```

---

## 5. CONFIGURATION & ENVIRONMENT

Setup in `backend/.env`:

```env
SARVAM_API_KEY=your_api_key_here
```

If not set, system will:
1. Log a warning
2. Return error response with configuration message
3. Frontend will fallback to Web Speech API

---

## 6. ERROR HANDLING PATTERNS

### Pattern 1: Graceful degradation

```typescript
async function speakWithFallback(text: string) {
  try {
    // Try Sarvam AI first
    const result = await sarvamAI.textToSpeech(text);
    if (result.success) {
      // Play Sarvam audio
    } else {
      throw new Error('Sarvam failed');
    }
  } catch (error) {
    // Fallback to Web Speech API
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  }
}
```

### Pattern 2: User notification

```typescript
async function speakWithNotification(text: string) {
  const status = await sarvamAI.getStatus();
  
  if (!status.configured) {
    toast.info('Using browser audio (Sarvam AI not configured)');
  }

  // Continue with speech
  await speak(text);
}
```

---

## 7. ADVANCED: CUSTOM VOICES BY LANGUAGE

```typescript
const voicePresets = {
  english_professional: {
    language: 'en',
    speaker: 'meera',
    speakingRate: 1.0,
    pitch: 1.0
  },
  
  english_fast: {
    language: 'en',
    speaker: 'arjun',
    speakingRate: 1.25,
    pitch: 1.0
  },

  hindi_interview: {
    language: 'hi',
    speaker: 'aditi',
    speakingRate: 1.0,
    pitch: 1.05
  },

  tamil_casual: {
    language: 'ta',
    speaker: 'meera',
    speakingRate: 0.9,
    pitch: 1.0
  }
};

// Usage:
async function speakInHindi(text: string) {
  await sarvamAI.textToSpeech(text, voicePresets.hindi_interview);
}
```

---

## 8. TIPS & BEST PRACTICES

### ✅ DO:
- Check Sarvam status once on component mount
- Implement proper error handling
- Use fallback mechanism
- Cache generated speech if repeated
- Adjust speed for longer questions
- Use appropriate language for location

### ❌ DON'T:
- Make API calls in rapid succession
- Store API key in frontend code
- Ignore error responses
- Assume Sarvam is always available
- Use full-speed for complex questions
- Mix languages in single TTS call

### ⚡ OPTIMIZATION:
- Cache audio for repeated questions
- Use Web Worker for audio processing
- Implement audio pooling for multiple clips
- Pre-generate speech for common questions

---

## Summary

Sarvam AI integration provides professional-grade voice synthesis with:
- Multiple Indian voices and languages
- Automatic fallback mechanism
- Easy TypeScript/React integration
- Backend and frontend examples
- Production-ready error handling
