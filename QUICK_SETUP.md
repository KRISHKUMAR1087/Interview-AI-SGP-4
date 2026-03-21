# 🎤 Quick Transcription Setup

## ⚡ TL;DR - Get Started in 2 Minutes

### Step 1: Add Sarvam API Key

**File**: Create `.env.local` in project root

**Content**:
```
VITE_SARVAM_API_KEY=YOUR_API_KEY_HERE
VITE_API_URL=http://localhost:5000
VITE_PYTHON_API_URL=http://localhost:8000
```

**Get key**: https://console.sarvam.ai/

### Step 2: Start Services

```bash
# Terminal 1 - Frontend (port 3002)
npm run dev

# Terminal 2 - Node Backend (port 5000)  
cd backend && npm start

# Terminal 3 - Python Backend (port 8000)
cd python_backend && python main.py
```

### Step 3: Test
- Open http://localhost:3002
- Complete interview setup
- Speak your answer
- Watch real-time transcription! ✨

## 🎯 What You'll See

| Status | Icon | Meaning |
|--------|------|---------|
| Recording | 🎤 Listening... | Microphone is recording your voice |
| Processing | 📝 Transcribing... | Converting speech to text |
| Success | ✅ Transcribed: [text] | Your answer is ready |
| Error | ❌ | Check console for details |

## 📱 Browser Support

| Browser | Status |
|---------|--------|
| Chrome | ✅ Best support |
| Firefox | ✅ Works great |
| Safari | ⚠️ Limited Web Speech |
| Edge | ✅ Works great |

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| "No audio detected" | Check microphone permission and speak clearly |
| "API key not configured" | Create `.env.local` with VITE_SARVAM_API_KEY |
| "Invalid API key" | Verify key from https://console.sarvam.ai/ |
| Nothing happening | Check browser console (F12) for error logs |

## 📊 How It Works

```
┌─────────────────────────────────────────────┐
│ You speak your interview answer             │
└────────────┬────────────────────────────────┘
             ↓
┌─────────────────────────────────────────────┐
│ Browser records audio (WebM/MP3/WAV)        │
└────────────┬────────────────────────────────┘
             ↓
┌─────────────────────────────────────────────┐
│ Convert to Base64 (digital format)          │
└────────────┬────────────────────────────────┘
             ↓
┌─────────────────────────────────────────────┐
│ PRIMARY: Try Sarvam AI API                  │
│ └─ 3 automatic retries with backoff         │
└────────────┬────────────────────────────────┘
             ↓ (if Sarvam fails)
┌─────────────────────────────────────────────┐
│ FALLBACK: Use Web Speech API (browser)      │
└────────────┬────────────────────────────────┘
             ↓
┌─────────────────────────────────────────────┐
│ Display transcribed text in real-time       │
│ ✅ Transcribed: "Your answer text here"     │
└────────────┬────────────────────────────────┘
             ↓
┌─────────────────────────────────────────────┐
│ Send to backend for AI evaluation           │
└────────────┬────────────────────────────────┘
             ↓
┌─────────────────────────────────────────────┐
│ Get score and next question                 │
└─────────────────────────────────────────────┘
```

## 🚀 Features

✨ **Real-Time Display**: See your transcription as it's being processed
🔄 **Automatic Retry**: Tries Sarvam 3 times with smart backoff
🌐 **Browser Fallback**: If Sarvam fails, uses Web Speech API
📊 **Confidence Scores**: Know how confident the system is
🎯 **Multi-Language**: Supports English, Hindi, Tamil, Telugu, Kannada, Malayalam
⚡ **Fast**: Most transcriptions complete in 2-3 seconds

## 📞 Support

**See detailed guide**: [TRANSCRIPTION_SETUP.md](TRANSCRIPTION_SETUP.md)

**For Sarvam issues**: https://sarvam.ai/support

**Check logs**: Open browser → F12 → Console tab

---

🎉 Ready? Start with Step 1 above!
