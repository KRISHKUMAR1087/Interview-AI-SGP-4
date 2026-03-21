#!/usr/bin/env python3
"""
Test the updated question generation and fetching endpoints
"""

import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    print("1. Testing Health Endpoint...")
    try:
        r = requests.get(f"{BASE_URL}/health")
        print(f"   Status: {r.status_code}")
        print(f"   Response: {r.json()}")
        return r.status_code == 200
    except Exception as e:
        print(f"   Error: {e}")
        return False

def test_fetch_all_questions():
    """Test fetching all questions"""
    print("\n2. Testing Fetch All Questions...")
    try:
        r = requests.get(f"{BASE_URL}/fetch-all-questions")
        print(f"   Status: {r.status_code}")
        data = r.json()
        print(f"   Total questions: {data.get('count', 0)}")
        if data.get('questions'):
            print(f"   First question: {data['questions'][0].get('question', '')[:60]}...")
        return r.status_code == 200
    except Exception as e:
        print(f"   Error: {e}")
        return False

def test_fetch_by_category():
    """Test fetching questions by category"""
    print("\n3. Testing Fetch Questions by Category...")
    try:
        r = requests.get(f"{BASE_URL}/fetch-questions-by-category/Python")
        print(f"   Status: {r.status_code}")
        data = r.json()
        print(f"   Questions in Python category: {data.get('count', 0)}")
        if data.get('questions'):
            for q in data['questions'][:2]:
                print(f"     - {q.get('question', '')[:50]}...")
        return r.status_code == 200
    except Exception as e:
        print(f"   Error: {e}")
        return False

def test_fetch_by_role():
    """Test fetching questions by role"""
    print("\n4. Testing Fetch Questions by Role...")
    try:
        r = requests.get(f"{BASE_URL}/fetch-questions-by-role/Software%20Engineer")
        print(f"   Status: {r.status_code}")
        data = r.json()
        print(f"   Questions for Software Engineer: {data.get('count', 0)}")
        return r.status_code == 200
    except Exception as e:
        print(f"   Error: {e}")
        return False

def test_generate_question():
    """Test generating a new question"""
    print("\n5. Testing Generate Question (with storage)...")
    try:
        payload = {
            "role": "Backend Engineer",
            "type": "Technical",
            "category": "API Design",
            "history": [],
            "difficulty": "Medium",
            "question_index": 1,
            "total_questions": 15
        }
        r = requests.post(f"{BASE_URL}/generate-question", json=payload)
        print(f"   Status: {r.status_code}")
        data = r.json()
        if data.get('success'):
            print(f"   Generated Question: {data.get('question', '')[:70]}...")
            print(f"   Stored with ID: {data.get('question_id', '')[:8]}...")
            print(f"   Category: {data.get('category')}")
            return True
        else:
            print(f"   Error: {data}")
            return False
    except Exception as e:
        print(f"   Error: {e}")
        return False

def test_evaluate_answer():
    """Test evaluating an answer"""
    print("\n6. Testing Evaluate Answer...")
    try:
        payload = {
            "question": "What is the difference between REST and GraphQL APIs?",
            "answer": "REST uses HTTP methods like GET, POST, PUT, DELETE while GraphQL uses a query language to specify exactly what data is needed.",
            "role": "Backend Engineer"
        }
        r = requests.post(f"{BASE_URL}/evaluate-answer", json=payload)
        print(f"   Status: {r.status_code}")
        data = r.json()
        if data.get('success'):
            scores = data.get('data', {}).get('scores', {})
            print(f"   Scores - Technical: {scores.get('technical')}, Communication: {scores.get('communication')}, Confidence: {scores.get('confidence')}")
            print(f"   Feedback: {data.get('data', {}).get('feedback', '')[:100]}...")
            return True
        else:
            print(f"   Error: {data}")
            return False
    except Exception as e:
        print(f"   Error: {e}")
        return False

def main():
    print("=" * 60)
    print("Testing Interview AI Python Backend")
    print("=" * 60)
    
    # Wait for backend to start
    print("\nWaiting for backend to be ready...")
    for i in range(10):
        try:
            requests.get(f"{BASE_URL}/health", timeout=1)
            print("Backend is ready!")
            break
        except:
            if i < 9:
                print(f"  Attempt {i+1}/10... waiting...")
                time.sleep(1)
    
    tests = [
        test_health,
        test_fetch_all_questions,
        test_fetch_by_category,
        test_fetch_by_role,
        test_generate_question,
        test_evaluate_answer
    ]
    
    results = []
    for test in tests:
        try:
            results.append(test())
        except Exception as e:
            print(f"Test failed: {e}")
            results.append(False)
    
    print("\n" + "=" * 60)
    print(f"Results: {sum(results)}/{len(results)} tests passed")
    print("=" * 60)

if __name__ == "__main__":
    main()
