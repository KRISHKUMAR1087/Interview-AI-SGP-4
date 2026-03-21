# Microphone Permission & Setup Guide

## Issue: "Microphone Access Not Available" Even Though Microphone is On

### Why This Happens

The browser requires **explicit permission** to access your microphone. Even if your microphone is physically working, the browser might not have permission or the audio stream might not be properly initialized.

### Quick Fix (Step-by-Step)

#### **Step 1: Check Browser Permissions**

**Chrome/Edge:**
1. Click the **lock icon** in the URL bar (left of the address)
2. Find **"Microphone"** in the permissions list
3. If it says **"Block"** → Click → Change to **"Allow"**
4. Refresh the page

**Firefox:**
1. Click the **lock icon** in the URL bar
2. Find **"Microphone"** 
3. Click the **X** to remove block → Refresh page
4. You'll see a permission prompt → Click **"Allow"**

**Safari:**
1. System Preferences → Security & Privacy
2. Go to **"Microphone"** tab
3. Find Safari in the list
4. Check the box next to it → Refresh page

#### **Step 2: Test Microphone**

1. Before starting the interview, **check system sound settings**:
   - Windows: Right-click speaker icon → Sound settings → Input → Check microphone level
   - Mac: System Preferences → Sound → Input → Check microphone
   - Linux: Settings → Sound → Input → Check microphone

2. If microphone shows **no input level** when you speak:
   - ❌ Microphone is not connected/recognized
   - ✅ Connect microphone → Wait 2 seconds → Refresh browser

#### **Step 3: Check Browser Console**

1. Press **F12** to open Developer Tools
2. Click **"Console"** tab
3. Look for messages like:
```
✅ Media access granted!
📹 Video tracks: 1
🎤 Audio tracks: 1
✅ State updated - mic and video enabled
```

**If you see these**, microphone is working! ✅

**If you see errors like:**
```
❌ Error accessing media: NotAllowedError - Permission denied
```
→ Go back to Step 1 and allow permissions

#### **Step 4: Interview Session Start**

1. **Allow permissions** when browser asks
2. Should see: ✅ "Media access granted!"
3. Wait for page to fully load (~5 seconds)
4. Start the interview setup
5. When you see "🎤 Listening...", speak clearly
6. Check console to see real-time transcription status

### Detailed Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| "NotAllowedError" | Browser permission denied | Click lock icon → Allow microphone → Refresh |
| "NotFoundError" | No microphone detected | Connect USB microphone → Refresh → Wait 5 seconds |
| "NotReadableError" | Another app using mic | Close Zoom/Teams/Discord → Restart browser |
| Microphone silent | Microphone muted/disabled | Unmute mic in system settings → Restart browser |
| No audio chunks recorded | Audio track disabled | Check console → Should see "Audio track enabled" |
| "No device specified" | Browser confusion | Clear browser cache → Restart browser |

### Console Debugging Messages

**Good Signs (✅):**
```javascript
// You should see messages like:
🎤 Requesting media access (video + audio)...
✅ Media access granted!
📹 Video tracks: 1
🎤 Audio tracks: 1
✅ Video element updated with stream
✅ State updated - mic and video enabled
```

**Bad Signs (❌):**
```javascript
// If you see these, permission was denied:
❌ Error accessing media: NotAllowedError - Permission denied
❌ Could not access camera/microphone: NotAllowedError
```

**Permission Denied Message:**
```
For Windows/Chrome:
"Permission denied. Please allow camera/microphone 
access in browser settings and refresh."

For Linux/Firefox:
"No camera/microphone found. Please connect one."
```

### Browser-Specific Setup

#### **Google Chrome**
1. ✅ Best support for microphone
2. Grant permissions when prompted
3. If blocked, reset in Settings → Privacy → Microphone

#### **Firefox**
1. ✅ Good microphone support
2. Will ask permission each time (or remember)
3. Settings → Privacy → Microphone → Allow site

#### **Microsoft Edge**
1. ✅ Same as Chrome
2. Settings → Privacy → Microphone → Allow

#### **Safari (Mac)**
1. ⚠️ Limited support
2. System Preferences → Security & Privacy → Microphone
3. Allow Safari access

### Hardware Testing

**Before starting interview:**

1. **Test your microphone** (Windows):
   ```
   Settings → Sound → Input
   Speak into your microphone
   Watch input level meter → Should show activity
   ```

2. **Test in another app** (to verify microphone works):
   - Discord voice chat
   - Google Meet
   - Zoom
   - If it works elsewhere, it's a permission issue

3. **Clean your microphone**:
   - Remove dust
   - Check if cable is loose
   - Try different USB port

### Video + Audio Optimization

The system requests audio with these settings:
```javascript
{
  audio: {
    echoCancellation: true,    // Remove echo
    noiseSuppression: true,    // Remove background noise
    autoGainControl: true      // Adjust volume automatically
  }
}
```

This means:
- ✅ Cleaner audio recording
- ✅ Background noise reduced
- ✅ Volume auto-adjusted
- ✅ Works better in noisy environments

### Complete Permission Setup (Windows)

1. **Refresh browser settings:**
   - Settings → Privacy → Microphone
   - Remove this site from blocked list
   - Close and reopen browser

2. **System audio check:**
   - Right-click speaker → Sound settings
   - Input devices → Select your microphone
   - Input volume → Slide to max (right)
   - Test microphone → Speak → Watch meter

3. **Interview start:**
   - Refresh page (Ctrl+R)
   - You'll see browser microphone permission popup
   - Click **✅ Allow**
   - Wait for "Media access granted"
   - Begin interview

### Complete Permission Setup (Mac)

1. **System Preferences:**
   - System Preferences → Security & Privacy
   - Click "Microphone" tab
   - Check ☑️ Safari (or your browser)

2. **Browser settings:**
   - Browser → Preferences → Privacy
   - Ensure microphone is enabled

3. **Audio input:**
   - System Preferences → Sound → Input
   - Select your microphone
   - Check "Use ambient noise reduction"

4. **Interview start:**
   - Refresh page
   - Browser will ask for permission
   - Click **✅ Allow**
   - Wait for "Media access granted"
   - Begin interview

### Common Errors & Fixes

**Error: "Permission denied"**
- ❌ Blocked in browser settings
- ✅ Fix: Click lock icon → Allow Microphone → Refresh

**Error: "No microphone found"**
- ❌ Microphone not connected
- ✅ Fix: Connect USB mic → Wait 2s → Refresh

**Error: "Device already in use"**
- ❌ Another app using microphone
- ✅ Fix: Close Zoom/Teams → Close browser completely → Restart

**Error: "Audio track disabled"**
- ❌ System muted or audio disabled
- ✅ Fix: Unmute microphone → Check system volume → Restart browser

**Error: "State updated - mic OFF"**
- ❌ Permission not granted
- ✅ Fix: Reload page → Click Allow when prompted

### Checking if Stream is Active

Open browser console (F12) and type:
```javascript
// Check if you can access media
navigator.mediaDevices.enumerateDevices().then(devices => {
  console.log(devices);
});
```

You should see:
```
Array(N)
├─ audioinput "microphone name..."
├─ videoinput "camera name..."
└─ (others)
```

If microphone doesn't appear, it's not connected.

### If Still Not Working

1. **Completely close browser:**
   - Windows: Ctrl+Shift+Esc → End "chrome.exe" → Restart
   - Mac: Cmd+Q → Close completely → Restart

2. **Clear browser data:**
   - Settings → Privacy → Clear browsing data (All time)
   - Restart browser

3. **Try different browser:**
   - Chrome ✅ (best)
   - Firefox ✅ (good)
   - Edge ✅ (good)
   - Safari ⚠️ (limited)

4. **Check Windows privacy settings:**
   - Settings → Privacy & Security → Microphone
   - Ensure apps can access microphone (toggle ON)
   - Ensure browser is in allowed list

5. **Contact support with this info:**
   - Browser: (Chrome/Firefox/etc)
   - OS: (Windows/Mac/Linux)
   - Error message from console
   - What devices appear in `enumerateDevices()`

### Next Steps

1. ✅ Grant microphone permissions
2. ✅ Test microphone in another app
3. ✅ Refresh this page
4. ✅ Look for "✅ Media access granted" in console (F12)
5. ✅ Start interview
6. ✅ Speak clearly when "🎤 Listening..." appears

**You should now be able to use transcription properly!** 🎉
