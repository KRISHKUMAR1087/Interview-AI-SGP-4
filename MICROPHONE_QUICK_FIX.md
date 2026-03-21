# Microphone Error Quick Reference

## 🚨 Common Errors & Quick Fixes

### Error 1: "🔒 Permission Denied"
**What it means**: Browser blocked microphone access

**Quick Fix (30 seconds)**:
```
1. Click 🔒 lock icon (left of address bar)
2. Find "Microphone" in list
3. Click dropdown → Select "Allow"
4. Refresh page (Ctrl+R)
5. Interview should work now ✅
```

**Why it happens**:
- Browser doesn't have permission
- User clicked "Block" by accident
- First time visiting site

---

### Error 2: "🎤 No Microphone Found"
**What it means**: No microphone connected or detected

**Quick Fix (1 minute)**:
```
1. Connect USB microphone to computer
2. Wait 2 seconds for system to detect
3. Refresh page (Ctrl+R)
4. Should work now ✅
```

**Why it happens**:
- Microphone not plugged in
- Microphone not turned on
- Built-in mic not enabled in system

---

### Error 3: "⚠️ Microphone In Use"
**What it means**: Another app is using the microphone

**Quick Fix (15 seconds)**:
```
Close these apps (if running):
- Zoom
- Microsoft Teams
- Discord
- Skype
- OBS Studio
- Any video call app

Then:
1. Refresh page (Ctrl+R)
2. Should work now ✅
```

**Why it happens**:
- Only one app can use microphone at a time
- Another app is blocking access

---

### Error 4: "⚠️ Microphone Constraints Failed"
**What it means**: Browser settings don't match mic capabilities

**Quick Fix**:
```
1. Ensure microphone is enabled in system settings
2. Refresh page (Ctrl+R)
3. Click "Allow" when prompted
4. Should work now ✅
```

If still fails:
- Try different browser (Chrome works best)
- Check microphone is not muted in system volume

---

### Error 5: "❌ Microphone Not Supported"
**What it means**: Browser or system issue

**Quick Fix**:
```
1. Try different browser (Chrome/Firefox best)
2. Clear browser cache:
   - Settings → Privacy
   - Clear browsing data (All time)
3. Restart browser
4. Refresh interview page
5. Should work now ✅

If still fails:
- Try different computer
- Contact support
```

---

## 🎯 Success Indicators

### You'll see these ✅ messages:
```
✅ Media access granted!
✅ Audio track enabled
✅ State updated - mic: true
```

### Or this (audio-only, still OK):
```
✅ Audio-only granted!
✅ Audio access granted. Proceeding without video.
```

---

## 🧪 Test Your Microphone First

**Before starting interview**:

1. **Windows**:
   - Right-click speaker icon → Sound settings
   - Input → Your microphone
   - Speak into microphone
   - Watch input level meter move ✅

2. **Mac**:
   - System Preferences → Sound → Input
   - Select your microphone
   - Speak → Watch level meter move ✅

3. **Test in Discord/Zoom**:
   - Open Zoom or Discord
   - Start call
   - Microphone works? ✅ (then try interview)
   - Microphone doesn't work? ❌ (fix OS issue first)

---

## 🔒 Permission Dialog

When you first visit interview page, you'll see this:

```
╔══════════════════════════════════╗
║ "Interview-AI Pro" would like    ║
║ to access your microphone and    ║
║ camera                           ║
║                                  ║
║        [ Allow ]  [ Block ]      ║
╚══════════════════════════════════╝
```

**Click "Allow"** → System will request both video and audio
- If you allow both → Interview works with video ✅
- If you allow audio only → Interview works without video ✅
- If you block audio → Interview can't record answers ❌

---

## 📱 Browser-Specific Steps

### Chrome
```
1. Click 🔒 lock icon (left of URL)
2. Click "Site permissions"
3. Find "Microphone"
4. Change to "Allow"
5. Refresh page
Done! ✅
```

### Firefox
```
1. Click 🔒 lock icon (left of URL)
2. Click permission list icon
3. Find "Microphone" row
4. Change dropdown to "Allow"
5. Refresh page
Done! ✅
```

### Edge
```
1. Click 🔒 lock icon (left of URL)
2. Click "Permissions for this site"
3. Find "Microphone"
4. Change to "Allow"
5. Refresh page
Done! ✅
```

### Safari
```
System Preferences → Security & Privacy
→ Microphone tab
→ Find Safari
→ Check box ☑️
Done! ✅
```

---

## 🆘 Troubleshooting Flowchart

```
┌─────────────────────────────────────┐
│ Start Interview                      │
└────────────┬────────────────────────┘
             │
             ↓
    ┌────────────────────┐
    │ Permission Prompt  │
    └────────┬───────────┘
             │
    ┌────────┴──────────┐
    ↓                   ↓
  ALLOW              BLOCK ❌
    ↓                   │
    │         "Permission denied"
    │         → See Error 1 fix
    │
    ↓
┌─────────────────┐
│ Microphone OK?  │
└────────┬────────┘
         │
    ┌────┴──────┐
    ↓           ↓
   YES ✅       NO ❌
    │           │
    │      ┌────┴──────────────────┐
    │      ↓                       ↓
    │   Connected?            In Use?
    │      │                       │
    │      ├─ No → Connect it      ├─ Yes → Close apps
    │      │      Error 2 fix      │        Error 3 fix
    │      │                       │
    │      └─ Yes, but not working ├─ Try different browser
    │             Error 4/5 fix    │  Error 5 fix
    │
    ↓
┌──────────────────────────┐
│ Interview Starts ✅      │
│ 🎤 Listening...          │
│ Record your answer       │
└──────────────────────────┘
```

---

## 💡 Pro Tips

1. **Use Chrome/Firefox** - Best browser support
2. **USB headset** - More reliable than built-in mic
3. **Test first** - Try microphone in Zoom/Discord before interview
4. **Privacy concerns** - You can proceed with audio-only (no video required)
5. **Background noise** - Find quiet space, close doors for better audio
6. **Mute other apps**- Discord/Slack can interfere with microphone

---

## 📊 If Error Persists

Check DevTools console (F12) and look for:

**Message** | **Meaning**
----------|----------
`NotAllowedError` | Permission denied - see Error 1
`NotFoundError` | Device not found - see Error 2
`NotReadableError` | Device in use - see Error 3
`OverconstrainedError` | Browser settings - see Error 4
`TypeError` | Not supported - see Error 5

---

## ✅ Final Checklist

Before starting interview:

- [ ] Microphone plugged in
- [ ] Microphone turned on
- [ ] System volume not muted
- [ ] Nothing else using microphone
- [ ] Given permission to browser
- [ ] Using supported browser (Chrome/Firefox)
- [ ] Microphone tested in another app (Zoom/Discord)

Ready! Click "Start Interview" ✅

---

See [MICROPHONE_FIX.md](MICROPHONE_FIX.md) for detailed technical information.

See [MICROPHONE_SETUP.md](MICROPHONE_SETUP.md) for complete setup guide.
