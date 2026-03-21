import requests
import jwt
import datetime
import sys
import os
from dotenv import load_dotenv

load_dotenv()

BASE_URL = "http://localhost:8000"
JWT_SECRET = "secret"

def test_connection():
    """Test if backend is running"""
    print("🔍 Testing connection to Python backend...")
    try:
        response = requests.get(f"{BASE_URL}/docs", timeout=2)
        if response.status_code == 200:
            print("✅ Backend is running!")
            return True
        else:
            print(f"❌ Backend returned status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to backend on port 8000")
        print("   Make sure to run: cd python_backend && python main.py")
        return False
    except Exception as e:
        print(f"❌ Connection error: {e}")
        return False

def check_env():
    """Check if environment is set up correctly"""
    print("\n🔍 Checking environment setup...")
    
    gemini_key = os.getenv("GEMINI_API_KEY")
    if gemini_key:
        masked_key = gemini_key[:10] + "..." + gemini_key[-5:]
        print(f"✅ GEMINI_API_KEY is set: {masked_key}")
        return True
    else:
        print("❌ GEMINI_API_KEY is not set in python_backend/.env")
        print("   Add it: echo 'GEMINI_API_KEY=your_key_here' >> python_backend/.env")
        return False

# Generate Token
token = jwt.encode({
    "user": {"id": "test-user-id-123"},
    "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=1)
}, JWT_SECRET, algorithm="HS256")

headers = {"x-auth-token": token}

print("=" * 60)
print("Interview System - Backend Test")
print("=" * 60)

# Check env first
if not check_env():
    print("\n⚠️  Setup required. See SETUP_SARVAM_GEMINI.md")
    sys.exit(1)

# Test connection
if not test_connection():
    print("\n⚠️  Backend not running!")
    print("   Start it with: cd python_backend && python main.py")
    sys.exit(1)

print(f"\nTesting with Token: {token}")

# 2. Test Generate Question
print("\n--- Testing Generate Question ---")
try:
    payload = {
        "role": "Software Engineer",
        "type": "Technical",
        "category": "System Design",
        "history": [],
        "difficulty": "Medium",
        "question_index": 1,
        "total_questions": 15
    }
    print(f"Sending payload: {payload}")
    response = requests.post(f"{BASE_URL}/generate-question", json=payload, headers=headers, timeout=30)
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Response: {data}")
    
    if data.get("success"):
        print(f"✅ Question generated: {data['question'][:100]}...")
    else:
        print(f"❌ Failed: {data}")
        
except requests.exceptions.Timeout:
    print("❌ Request timed out (30 seconds)")
    print("   This usually means Gemini API is slow or not responding")
except Exception as e:
    print(f"❌ Failed: {e}")

# 3. Test Evaluate Answer
print("\n--- Testing Evaluate Answer ---")
try:
    payload = {
        "question": "Tell me about yourself.",
        "answer": "I am a software engineer with 5 years of experience in Python and React.",
        "role": "Software Engineer"
    }
    response = requests.post(f"{BASE_URL}/evaluate-answer", json=payload, headers=headers, timeout=30)
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Response: {data}")
    
    if data.get("success"):
        print(f"✅ Evaluation complete: {data['data']['feedback'][:100]}...")
    else:
        print(f"❌ Failed: {data}")
        
except requests.exceptions.Timeout:
    print("❌ Request timed out (30 seconds)")
    print("   This usually means Gemini API is slow or not responding")
except Exception as e:
    print(f"❌ Failed: {e}")

print("\n" + "=" * 60)
