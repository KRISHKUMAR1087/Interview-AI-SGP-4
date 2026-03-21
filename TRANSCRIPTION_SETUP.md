# Transcription Setup Guide

## Overview
The interview system uses professional speech-to-text transcription with multiple fallback mechanisms:
- **Primary**: Sarvam AI (via direct API)
- **Fallback**: Web Speech API (browser-native)

## Setup

### 1. Get Sarvam API Key

1. **Visit** https://console.sarvam.ai/
2. **Sign up** for a free account
3. **Create API key** in the console
4. **Copy the key** (it looks like: `8e9a7f1b2c3d4e5f6g7h8i9`)

### 2. Configure Environment Variables

**Create `.env.local` in the project root:**

```bash
# Copy the example file
cp .env.local.example .env.local
```

**Edit `.env.local` and add your Sarvam API key:**

```
VITE_SARVAM_API_KEY=your_actual_sarvam_api_key_here
VITE_API_URL=http://localhost:5000
VITE_PYTHON_API_URL=http://localhost:8000
```

### 3. Start All Services

```bash
# Terminal 1: Frontend (Port 3002)
npm run dev

# Terminal 2: Node Backend (Port 5000)
cd backend && npm start

# Terminal 3: Python Backend (Port 8000)
cd python_backend && python main.py
```

### 4. Test Transcription

1. **Open** http://localhost:3002
2. **Go through** interview setup (Type → Role → Company → Category)
3. **Speak** your answer when prompted
4. **Watch** real-time transcription status:
   - 🎤 Listening... (recording)
   - 📝 Transcribing... (processing)
   - ✅ Transcribed: [your text] (success)

## Troubleshooting

### Transcription Says "No audio detected"

**Problem**: Microphone isn't being captured.

**Solutions**:
1. **Check microphone permission**: Allow browser to access microphone
2. **Test mic**: Go to http://localhost:3002, check browser console for "Starting recording"
3. **Verify audio blob size**: Check console logs - should see "Total audio blob size: XXXX bytes"
4. **Try different browser**: Some browsers have better native support

### "Sarvam API key not configured"

**Problem**: VITE_SARVAM_API_KEY environment variable not set.

**Solutions**:
1. **Create `.env.local`**: Copy from `.env.local.example`
2. **Add your key**: `VITE_SARVAM_API_KEY=your_key_here`
3. **Restart frontend**: Stop and restart `npm run dev`
4. **Clear cache**: Press Ctrl+Shift+Delete in browser to clear cache

### "Invalid Sarvam API key"

**Problem**: API key is wrong or expired.

**Solutions**:
1. **Verify key**: Check it matches exactly from Sarvam console
2. **Check validity**: Log into https://console.sarvam.ai/ to confirm key is active
3. **Regenerate key**: If needed, create a new key in Sarvam console and update `.env.local`

### "Invalid audio format"

**Problem**: Audio format not supported by Sarvam API.

**Solutions**:
1. **Check browser**: Firefox and Chrome both work
2. **Try Web Speech fallback**: If Sarvam fails, system automatically uses browser API
3. **Check audio levels**: Make sure you're speaking clearly and loudly enough

### Transcription Works Intermittently

**Causes**: Rate limiting or network issues.

**Solutions**:
1. **Check rate limits**: Sarvam offers 10 free transcriptions per day (generous limits on paid plans)
2. **Wait between requests**: Don't transcribe too many responses in rapid succession
3. **Check network**: Ensure stable internet connection
4. **Monitor console**: Check browser DevTools → Console for detailed logs

## Console Debugging

### Enable Detailed Logging

Open browser **DevTools → Console** and look for:

```
🔄 Starting transcription (XXXX bytes, audio/webm)...
📝 Method 1: Trying Sarvam AI...
🎤 Sarvam attempt 1/3...
📦 Base64 length: XXXXX characters
📡 Calling Sarvam API with key: 8e9a7f1b2c...
📡 Sarvam API response status: 200
✅ Sarvam success: "[transcribed text]"
```

### Useful Console Commands

```javascript
// Check if Sarvam API key is loaded
localStorage.getItem('VITE_SARVAM_API_KEY')

// Check browser Speech API support
!!(window.webkitSpeechRecognition || window.SpeechRecognition)

// Check microphone stream
navigator.mediaDevices.getUserMedia({ audio: true })
```

## API Specifications

### Sarvam Speech-to-Text

**Endpoint**: `https://api.sarvam.ai/speech-to-text`

**Request**:
```json
{
  "audioContent": "base64_encoded_audio",
  "language": "en-IN"
}
```

**Response**:
```json
{
  "transcript": "your transcribed text",
  "confidence": 0.95
}
```

**Languages Supported**:
- `en-IN` - Indian English (default)
- `en-US` - American English
- `hi-IN` - Hindi
- `ta-IN` - Tamil
- `te-IN` - Telugu
- `kn-IN` - Kannada
- `ml-IN` - Malayalam

### Fallback: Web Speech API

**Browser Support**:
- Chrome ✅
- Firefox ✅ (with lang prefix)
- Safari ⚠️ (limited support)
- Edge ✅

## Performance Tips

1. **Keep audio short** (5-30 seconds per response)
2. **Clear audio**: Minimize background noise
3. **Use wired mic**: Better than built-in laptop mic
4. **Close other apps**: Reduces system load
5. **Use Chrome**: Best Web Speech API support

## Next Steps

- ✅ Setup Sarvam API key
- ✅ Create `.env.local`
- ✅ Start all services
- ✅ Test interview flow
- ✅ Monitor console logs

For issues, check browser console and compare logs with "Console Debugging" section above.
