#!/usr/bin/env python3
"""
Complete Test Suite for Interview AI Backend
Verifies all question generation, storage, and retrieval functionality
"""

import requests
import json
import time
import sys

BASE_URL = "http://localhost:8000"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_header(text):
    print(f"\n{Colors.BLUE}{'='*70}{Colors.END}")
    print(f"{Colors.BLUE}{text.center(70)}{Colors.END}")
    print(f"{Colors.BLUE}{'='*70}{Colors.END}\n")

def print_success(text):
    print(f"{Colors.GREEN}✓ {text}{Colors.END}")

def print_error(text):
    print(f"{Colors.RED}✗ {text}{Colors.END}")

def print_info(text):
    print(f"{Colors.BLUE}ℹ {text}{Colors.END}")

def test_health():
    """Test health endpoint"""
    print_info("Testing Health Endpoint...")
    try:
        r = requests.get(f"{BASE_URL}/health", timeout=5)
        if r.status_code == 200:
            print_success(f"Backend is running: {r.json()}")
            return True
        else:
            print_error(f"Health check failed: {r.status_code}")
            return False
    except Exception as e:
        print_error(f"Connection error: {e}")
        return False

def test_fetch_all_questions():
    """Test fetching all questions from database"""
    print_info("Testing Fetch All Questions...")
    try:
        r = requests.get(f"{BASE_URL}/fetch-all-questions", timeout=5)
        if r.status_code == 200:
            data = r.json()
            count = data.get('count', 0)
            print_success(f"Retrieved {count} questions from database")
            
            if data.get('questions'):
                q = data['questions'][0]
                print(f"  - Category: {q['category']}")
                print(f"  - Role: {q['role']}")
                print(f"  - Text: {q['question'][:60]}...")
            return True
        else:
            print_error(f"Request failed: {r.status_code}")
            return False
    except Exception as e:
        print_error(f"Error: {e}")
        return False

def test_fetch_by_category():
    """Test fetching questions by category"""
    print_info("Testing Fetch Questions by Category...")
    try:
        categories = ["Python", "JavaScript/React", "System Design"]
        
        for category in categories:
            r = requests.get(
                f"{BASE_URL}/fetch-questions-by-category/{category.replace('/', '%2F')}",
                timeout=5
            )
            if r.status_code == 200:
                data = r.json()
                count = data.get('count', 0)
                print_success(f"{category}: {count} questions")
            else:
                print_error(f"{category}: Request failed")
                return False
        
        return True
    except Exception as e:
        print_error(f"Error: {e}")
        return False

def test_fetch_by_role():
    """Test fetching questions by role"""
    print_info("Testing Fetch Questions by Role...")
    try:
        roles = ["Software Engineer", "Backend Engineer", "Frontend Engineer"]
        
        for role in roles:
            r = requests.get(
                f"{BASE_URL}/fetch-questions-by-role/{role.replace(' ', '%20')}",
                timeout=5
            )
            if r.status_code == 200:
                data = r.json()
                count = data.get('count', 0)
                print_success(f"{role}: {count} questions")
            else:
                print_error(f"{role}: Request failed")
                return False
        
        return True
    except Exception as e:
        print_error(f"Error: {e}")
        return False

def test_generate_and_store_question():
    """Test generating a question (which gets stored to DB)"""
    print_info("Testing Generate Question (AI Generation + Storage)...")
    try:
        payload = {
            "role": "Software Engineer",
            "type": "Technical",
            "category": "Python",
            "history": [],
            "difficulty": "Medium",
            "question_index": 1,
            "total_questions": 15
        }
        
        print("  Sending request to AI (this may take 5-15 seconds)...")
        r = requests.post(
            f"{BASE_URL}/generate-question",
            json=payload,
            timeout=30  # Longer timeout for AI generation
        )
        
        if r.status_code == 200:
            data = r.json()
            if data.get('success'):
                question_id = data.get('question_id', '')[:8]
                print_success(f"Question generated and stored!")
                print(f"  - ID: {question_id}...")
                print(f"  - Category: {data.get('category')}")
                print(f"  - Difficulty: {data.get('difficulty')}")
                print(f"  - Question: {data.get('question', '')[:70]}...")
                return True
            else:
                print_error(f"Generation failed: {data.get('error', 'Unknown error')}")
                return False
        else:
            print_error(f"Request failed: {r.status_code}")
            return False
    except requests.Timeout:
        print_error("Request timed out (AI generation is slow, try shorter timeout)")
        return False
    except Exception as e:
        print_error(f"Error: {e}")
        return False

def test_evaluate_answer():
    """Test answer evaluation"""
    print_info("Testing Evaluate Answer...")
    try:
        payload = {
            "question": "What is the difference between list and tuple in Python?",
            "answer": "Lists are mutable and ordered, allowing modification of elements. Tuples are immutable and ordered, fixed after creation.",
            "role": "Software Engineer"
        }
        
        print("  Sending request to AI (this may take 5-10 seconds)...")
        r = requests.post(
            f"{BASE_URL}/evaluate-answer",
            json=payload,
            timeout=30
        )
        
        if r.status_code == 200:
            data = r.json()
            if data.get('success'):
                scores = data.get('data', {}).get('scores', {})
                print_success("Answer evaluated!")
                print(f"  - Technical: {scores.get('technical')}/100")
                print(f"  - Communication: {scores.get('communication')}/100")
                print(f"  - Confidence: {scores.get('confidence')}/100")
                feedback = data.get('data', {}).get('feedback', '')
                print(f"  - Feedback: {feedback[:100]}...")
                return True
            else:
                print_error(f"Evaluation failed: {data}")
                return False
        else:
            print_error(f"Request failed: {r.status_code}")
            return False
    except requests.Timeout:
        print_error("Request timed out (AI evaluation is slow)")
        return False
    except Exception as e:
        print_error(f"Error: {e}")
        return False

def verify_database_persistence():
    """Verify that generated questions are persisted in database"""
    print_info("Verifying Database Persistence...")
    try:
        r = requests.get(f"{BASE_URL}/fetch-all-questions", timeout=5)
        if r.status_code == 200:
            data = r.json()
            count = data.get('count', 0)
            
            if count >= 35:
                print_success(f"Database has {count} persistent questions")
                print(f"  (35 initial seeded + {count - 35} newly generated)")
                return True
            else:
                print_error(f"Database has only {count} questions (expected at least 35)")
                return False
        else:
            print_error(f"Request failed: {r.status_code}")
            return False
    except Exception as e:
        print_error(f"Error: {e}")
        return False

def wait_for_backend(max_retries=30):
    """Wait for backend to be ready"""
    print_info(f"Waiting for backend to be ready (max {max_retries} seconds)...")
    
    for i in range(max_retries):
        try:
            requests.get(f"{BASE_URL}/health", timeout=1)
            print_success("Backend is ready!")
            return True
        except:
            if i < max_retries - 1:
                sys.stdout.write(f"\r  Attempt {i+1}/{max_retries}...")
                sys.stdout.flush()
                time.sleep(1)
    
    print_error(f"Backend did not respond after {max_retries} seconds")
    return False

def main():
    print_header("Interview AI Backend - Complete Test Suite")
    print_info(f"Backend URL: {BASE_URL}")
    print_info("This test suite verifies:")
    print("  ✓ Database connectivity")
    print("  ✓ Question storage and retrieval")
    print("  ✓ Question generation with AI")
    print("  ✓ Answer evaluation")
    print("  ✓ Filtering by category and role")
    
    # Wait for backend
    if not wait_for_backend():
        print_error("Backend is not running!")
        print_info("Start the backend with: python -m uvicorn main:app --reload --port 8000")
        sys.exit(1)
    
    # Run tests
    tests = [
        ("Health Check", test_health),
        ("Fetch All Questions", test_fetch_all_questions),
        ("Fetch by Category", test_fetch_by_category),
        ("Fetch by Role", test_fetch_by_role),
        ("Database Persistence", verify_database_persistence),
        ("Generate Question (AI)", test_generate_and_store_question),
        ("Evaluate Answer (AI)", test_evaluate_answer),
    ]
    
    results = []
    for test_name, test_func in tests:
        print_header(test_name)
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print_error(f"Test crashed: {e}")
            results.append((test_name, False))
    
    # Summary
    print_header("Test Summary")
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        if result:
            print_success(f"{test_name}")
        else:
            print_error(f"{test_name}")
    
    print()
    if passed == total:
        print_success(f"All tests passed! ({passed}/{total})")
        print_info("Question generation and storage system is fully functional!")
    else:
        print_error(f"Some tests failed: {passed}/{total} passed")
        print_info("Check error messages above for details")
    
    print()
    print_info("API Endpoints Available:")
    print("  GET  /health                             - Health check")
    print("  GET  /fetch-all-questions                - All stored questions")
    print("  GET  /fetch-questions-by-category/{cat}  - Questions by category")
    print("  GET  /fetch-questions-by-role/{role}     - Questions by role")
    print("  GET  /fetch-question/{id}                - Single question by ID")
    print("  POST /generate-question                  - Generate + store new question")
    print("  POST /evaluate-answer                    - Evaluate user answer")
    print()

if __name__ == "__main__":
    main()
