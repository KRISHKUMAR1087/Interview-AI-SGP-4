# Troubleshooting: "Cannot Connect to AI Server (Port 8000)"

## ⚠️ The Problem

Your frontend is trying to connect to the Python backend at `http://localhost:8000`, but it's not running or not accessible.

---

## ✅ Solution: Start the Python Backend

### Step 1: Open a NEW Terminal

Open a new PowerShell/Terminal window (keep your current one running the Node backend):

```bash
# Your current setup should be:
# Terminal 1: Backend (Node) - npm run dev (running on port 5000)
# Terminal 2: Frontend (Vite) - npm run dev (running on port 5173)
# Terminal 3: Python Backend - (needs to be started on port 8000)
```

### Step 2: Navigate to Python Backend

```bash
cd python_backend
```

### Step 3: Install Python Dependencies (First time only)

```bash
# Install required packages
pip install -r requirements.txt

# Or if using conda:
conda install -r requirements.txt
```

### Step 4: Start the Python Backend

```bash
# Using uvicorn directly
python -m uvicorn main:app --reload --port 8000

# Or using the run command if available
python main.py
```

### Step 5: Verify It's Running

Open a new browser tab and go to:
```
http://localhost:8000/docs
```

You should see the Swagger UI documentation. If you see it, the server is running! ✅

---

## 🔍 Complete Startup Checklist

### Before Starting Interview:

```
Terminal 1 (Backend/Node):
- Location: interview-ai/backend
- Command: npm run dev
- Port: 5000
- Status: ✅ Should say "Server running on port 5000"

Terminal 2 (Frontend/Vite):
- Location: interview-ai
- Command: npm run dev
- Port: 5173
- Status: ✅ Should show "VITE v5.x.x ready in XXXms"

Terminal 3 (Python Backend):
- Location: interview-ai/python_backend
- Command: python -m uvicorn main:app --reload --port 8000
- Port: 8000
- Status: ✅ Should show "Uvicorn running on http://0.0.0.0:8000"
```

---

## 🐛 Troubleshooting Steps

### Issue 1: "ModuleNotFoundError: No module named 'fastapi'"

**Solution**: Install requirements
```bash
cd python_backend
pip install -r requirements.txt
```

### Issue 2: "Port 8000 already in use"

**Solution**: Kill process on port 8000
```bash
# Windows PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess | Stop-Process -Force

# OR use different port:
python -m uvicorn main:app --reload --port 8001
# Then update frontend to use port 8001
```

### Issue 3: "Python command not found"

**Solution**: Make sure Python is installed
```bash
python --version
# Should show Python 3.9+ 

# If not found, add Python to PATH or use:
python3 -m uvicorn main:app --reload --port 8000
```

### Issue 4: "Still getting 'Cannot connect' error after starting server"

**Check these**:
1. Are all 3 terminals running?
   ```bash
   # In a new terminal, test if port 8000 is accessible:
   curl http://localhost:8000/docs
   ```

2. Is frontend pointing to correct URL?
   ```bash
   # Check src/pages/InterviewSession.tsx line 152:
   const PYTHON_API_URL = "http://localhost:8000";
   ```

3. CORS issues? Check `python_backend/main.py`:
   ```python
   app.add_middleware(
       CORSMiddleware,
       allow_origins=["*"],  # Should allow all for dev
       allow_credentials=True,
       allow_methods=["*"],
       allow_headers=["*"],
   )
   ```

---

## 📋 Quick Start Command

Run all 3 servers at once (use this for reference):

**Terminal 1 - Backend**:
```bash
cd backend && npm run dev
```

**Terminal 2 - Frontend**:
```bash
cd .. && npm run dev
```

**Terminal 3 - Python Backend** (NEW):
```bash
cd python_backend && python -m uvicorn main:app --reload --port 8000
```

---

## ✔️ Verify Everything is Connected

1. Open http://localhost:5173 (Frontend) - should load
2. Go to Interview section
3. Try to start an interview
4. Should NOT see "Cannot connect to AI Server" error ✅

---

## 🎯 Success Indicators

**All 3 servers running correctly when you see**:

Terminal 1:
```
Server running on port 5000
Database connected successfully: 2026-03-21 10:30:15.123456
```

Terminal 2:
```
VITE v5.0.0 ready in 234 ms
➜ Local: http://localhost:5173/
```

Terminal 3:
```
INFO: Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO: Application startup complete
```

---

## 📚 Full Architecture

```
Browser (Port 5173)
    ↓
Frontend React App + Vite
    ↓
Node Backend (Port 5000)     [Routes, Auth, DB]
    ↓
PostgreSQL (Port 5432)       [Database]

    ↓ (Separate)
Frontend React App
    ↓
Python Backend (Port 8000)   [AI, Interview Logic]
    ↓
Google Gemini API            [Question Generation, Answer Evaluation]
```

---

## 🚀 Next Steps

1. ✅ Start Python backend on port 8000
2. ✅ Verify with http://localhost:8000/docs
3. ✅ Try interview again - error should be gone
4. ✅ If still failing, add SARVAM_API_KEY to backend/.env
5. ✅ If Python questions fail, check Google Gemini API key

**All set?** Interview should now work without the "Cannot connect" error! 🎉
