# Exam Violations Reference Guide

## Overview

The exam security system tracks violations attempting to detect cheating. When you attempt a blocked action, a violation is recorded and you receive a warning message.

## Violation Types

### 🔌 **Keyboard Violations**

#### 1. **Alt+Tab** - Window/Tab Switching
- **Type**: Window Switching Violation
- **Why Blocked**: Prevents looking at other windows (browser tabs, other programs)
- **Error Message**: "Switching tabs/windows is not allowed during exam. Please focus on the interview."
- **Example**: Alt+Tab to switch to Zoom, email, or another browser window
- **Impact**: ⚠️ Moderate - Indicates potential cheating attempt

#### 2. **Ctrl+T** - Open New Tab
- **Type**: Browser Navigation Violation  
- **Why Blocked**: Prevents quick internet searches or accessing other sites
- **Error Message**: "Opening new tabs is not allowed during exam"
- **Example**: Ctrl+T to search Google for answers
- **Impact**: ⚠️ Moderate - Indicates attempt to search for help

#### 3. **Ctrl+Shift+T** - Restore Closed Tab
- **Type**: Browser History Violation
- **Why Blocked**: Prevents accessing previously visited sites
- **Error Message**: "Restoring closed tabs is not allowed during exam"
- **Example**: Ctrl+Shift+T to reopen a closed reference tab
- **Impact**: ⚠️ Moderate - Indicates attempt to access previous resources

#### 4. **Ctrl+R** - Page Refresh
- **Type**: Navigation Violation
- **Why Blocked**: Prevents accidental (or intentional) page reloads
- **Error Message**: "Page refresh is disabled during exam"
- **Example**: Ctrl+R to reload the page
- **Impact**: ⚠️ Low - Usually accidental, but can restart interview

#### 5. **Ctrl+C / Ctrl+V** - Copy/Paste
- **Type**: Clipboard Violation
- **Why Blocked**: Prevents copying exam questions or pasting answers from elsewhere
- **Error Message**: "Copy/Paste is disabled during exam"
- **Example**: Ctrl+C to copy a question, or Ctrl+V to paste a pre-written answer
- **Impact**: 🔴 High - Clear cheating indicator

#### 6. **Right-Click** - Context Menu
- **Type**: Context Menu Violation
- **Why Blocked**: Prevents access to copy/inspect options via right-click
- **Error Message**: "Right-click is disabled during exam"
- **Example**: Right-click on a word to copy
- **Impact**: 🔴 High - Indicates attempt to extract content

#### 7. **Developer Tools (F12, Ctrl+Shift+I, Ctrl+Shift+C, Ctrl+Shift+J)**
- **Type**: Developer Access Violation
- **Why Blocked**: Prevents inspecting exam code or modifying page content
- **Error Messages**:
  - F12: "Developer tools are disabled during exam"
  - Ctrl+Shift+I: "Inspector is disabled during exam"
  - Ctrl+Shift+C: "Inspector is disabled during exam"
  - Ctrl+Shift+J: "Console is disabled during exam"
- **Example**: F12 to open inspector and modify questions
- **Impact**: 🔴 Critical - Indicates attempt to manipulate exam

---

### 📷 **Screenshot Violations**

#### Print Screen & Variants
- **Type**: Screenshot Violation
- **Methods Blocked** (Windows):
  - Print Screen
  - Shift + Print Screen (active window)
  - Ctrl + Print Screen (clipboard)
  - Windows + Shift + S (Windows 11 tool)
  - Windows + Print Screen (Windows 10/11)
  - Ctrl + P (print dialog)

- **Methods Blocked** (Mac):
  - Cmd + Shift + 3 (full screenshot)
  - Cmd + Shift + 4 (partial screenshot)
  - Cmd + Shift + 5 (advanced screenshot)
  - Fn + Print Screen

- **Error Message**: "Screenshots are disabled during exam"
- **Why Blocked**: Prevents sharing exam content externally
- **Impact**: 🔴 Critical - Clear cheating indicator

---

### 📊 **Canvas & Drawing Violations**

#### Canvas Extraction
- **Type**: Data Extraction Violation
- **Why Blocked**: Blocks attempts to save/extract canvas as image
- **Methods Blocked**:
  - `canvas.toDataURL()`
  - `canvas.toBlob()`
  - Screenshot tools using canvas API
- **Error Message**: Logged in console: "Canvas screenshot attempt detected"
- **Impact**: 🔴 Critical - Technical cheating attempt

---

### 🎥 **Camera Violations**

#### Fullscreen Exit
- **Type**: Monitoring Violation  
- **Why Blocked**: Fullscreen mode prevents alt-tabbing
- **Error Message**: "You have exited fullscreen mode. Please return to fullscreen."
- **Example**: Pressing Esc to exit fullscreen
- **Impact**: ⚠️ Moderate - Indicates loss of focus

---

## Violation Severity Levels

| Level | Icon | Examples | Action |
|-------|------|----------|--------|
| **Critical** | 🔴 | Copy/Paste, Dev Tools, Screenshot, Canvas Extract | Immediate warning, exam may be terminated |
| **High** | 🟠 | Right-click, Alt+Tab, Ctrl+T | Warning toast, violation recorded |
| **Moderate** | 🟡 | Page refresh, Tab restoration | Warning recorded, allowed to continue |
| **Low** | 🟢 | Accidental mispress | Tracked but minimal warning |

---

## What Happens When You Violate

### Step 1: Immediate Feedback
- ❌ Action is **blocked** (no effect)
- 🔔 **Toast notification** appears with error message
- 📝 **Violation counted** in security banner

### Step 2: Console Logging
- 📋 Violation logged with timestamp
- 🔍 Visible in browser DevTools → Console
- ⏰ Time of violation recorded

### Step 3: Exam Impact
- Current: ⚠️ Warnings and notifications
- Future: Potential exam termination after X violations
- 📊 Violations recorded for interview evaluation

---

## Example Messages

### Keyboard Violation
```
❌ Toast: "Switching tabs/windows is not allowed during exam. Please focus on the interview."
📋 Console: "[Exam Security] Violation detected: alt+tab at 2024-01-15T10:30:45.123Z"
📊 Violation Counter: +1
```

### Screenshot Violation
```
❌ Toast: "Screenshots are disabled during exam"
📋 Console: "[Exam Security] Screenshot attempt blocked: windows-shift-s"
📊 Violation Counter: +1
```

### Dev Tools Violation
```
❌ Toast: "Developer tools are disabled during exam"
📋 Console: "[Exam Security] Violation detected: f12 at 2024-01-15T10:30:50.456Z"
📊 Violation Counter: +1
```

---

## Why These Violations Matter

### Academic Integrity
- 🎓 Prevents cheating during mock interviews
- ✅ Ensures fair evaluation for all candidates
- 📊 Maintains credibility of scores

### Real Interview Preparation
- 👔 Simulates actual interview environment
- 🎯 Tests real knowledge, not memorized answers
- ⚡ Builds confidence through genuine preparation

### Fair Assessment
- 📈 Scores reflect actual interview skill
- 🔍 Helps identify knowledge gaps
- 💡 Provides accurate feedback

---

## Tips to Avoid Violations

### ✅ DO:
- Stay focused on the interview page
- Prepare your environment before starting
- Keep microphone and camera on
- Speak clearly and thoughtfully
- Write down notes before the interview starts

### ❌ DON'T:
- Switch to other browser tabs
- Look at other windows/programs
- Try to take screenshots
- Copy/paste content
- Minimize the interview
- Open developer tools
- Use search engines mid-interview

---

## Violation Rules

| Action | Allowed | Violation |
|--------|---------|-----------|
| Thinking about answer | ✅ | ❌ |
| Speaking your answer | ✅ | ❌ |
| Using a pen/paper (not shown to camera) | ✅ | ❌ |
| Tab switching | ❌ | ✅ Opening new tab |
| Searching online | ❌ | ✅ Ctrl+T violation |
| Copying questions | ❌ | ✅ Ctrl+C violation |
| Taking notes afterward (after exam) | ✅ | ❌ |
| Looking at reference materials before exam | ✅ | ❌ |

---

## Future Enhancements

Potential future violations that may be tracked:
- 🚫 Mouse leaving window boundaries
- 🚫 Lengthy focus loss (gaze tracking)
- 🚫 Multiple faces in camera frame
- 🚫 Excessive pausing/silence
- 🚫 Looking away from camera
- 🚫 Background noise spikes

---

## Questions?

Check [EXAM_SECURITY.md](EXAM_SECURITY.md) for implementation details.

For microphone issues, see [MICROPHONE_SETUP.md](MICROPHONE_SETUP.md).

---

**Remember**: These violations are designed to ensure fair interviews and genuine assessment. Focus on answering the questions to the best of your ability! 🎯
