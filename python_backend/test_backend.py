import requests
import jwt
import datetime

BASE_URL = "http://localhost:8000"
JWT_SECRET = "secret"

# 1. Generate Token
token = jwt.encode({
    "user": {"id": "test-user-id-123"},
    "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=1)
}, JWT_SECRET, algorithm="HS256")

headers = {"x-auth-token": token}

print(f"Testing with Token: {token}")

# 2. Test Generate Question
print("\n--- Testing Generate Question ---")
try:
    payload = {
        "role": "Software Engineer",
        "type": "Behavioral",
        "category": "Introduction",
        "history": []
    }
    response = requests.post(f"{BASE_URL}/generate-question", json=payload, headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Failed: {e}")

# 3. Test Evaluate Answer
print("\n--- Testing Evaluate Answer ---")
try:
    payload = {
        "question": "Tell me about yourself.",
        "answer": "I am a software engineer with 5 years of experience in Python and React.",
        "role": "Software Engineer"
    }
    response = requests.post(f"{BASE_URL}/evaluate-answer", json=payload, headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Failed: {e}")
