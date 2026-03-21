#!/usr/bin/env python3
"""
Seed sample questions to database for testing.
This script generates and stores sample questions for different roles and categories.
"""

import sys
sys.path.insert(0, '.')

from database import SessionLocal
from models import QuestionBank
import json

# Sample questions organized by role and category
SAMPLE_QUESTIONS = {
    "Software Engineer": {
        "Python": [
            "Explain the difference between list and tuple in Python.",
            "What is the GIL (Global Interpreter Lock) and how does it affect multithreading?",
            "How does garbage collection work in Python?",
            "Explain decorators in Python and provide an example."
        ],
        "JavaScript/React": [
            "What is the difference between var, let, and const in JavaScript?",
            "Explain the React component lifecycle hooks.",
            "What is the Virtual DOM and how does it improve performance?",
            "How do you handle state management in React applications?"
        ],
        "System Design": [
            "Design a URL shortening service like bit.ly.",
            "How would you design a real-time notification system?",
            "Explain how you would design a distributed cache system."
        ]
    },
    "Data Scientist": {
        "Machine Learning": [
            "Explain the difference between overfitting and underfitting.",
            "What is cross-validation and why is it important?",
            "Explain the bias-variance tradeoff.",
            "What are the differences between supervised and unsupervised learning?"
        ],
        "Statistics": [
            "What is the Central Limit Theorem?",
            "Explain p-values and statistical significance.",
            "What is hypothesis testing and type I/II errors?",
            "Explain correlation vs causation."
        ]
    },
    "Frontend Engineer": {
        "HTML/CSS": [
            "Explain the CSS box model.",
            "What is the difference between em and rem units?",
            "How do CSS media queries work for responsive design?",
            "Explain flexbox vs grid layout."
        ],
        "JavaScript": [
            "What is event delegation and why is it useful?",
            "Explain asynchronous JavaScript and Promises.",
            "What is closure in JavaScript?",
            "Explain the event loop in JavaScript."
        ]
    },
    "Backend Engineer": {
        "Database Design": [
            "Explain normalization in database design.",
            "What is the difference between SQL and NoSQL databases?",
            "How do database indexes improve query performance?",
            "Explain ACID properties in databases."
        ],
        "API Design": [
            "What are the principles of RESTful API design?",
            "Explain rate limiting and why it's important.",
            "How do you handle authentication in APIs?",
            "What is pagination and why is it needed?"
        ]
    }
}

def seed_questions():
    """Seed sample questions to database"""
    db = SessionLocal()
    
    try:
        # Count existing questions
        existing_count = db.query(QuestionBank).count()
        print(f"Existing questions in database: {existing_count}")
        
        if existing_count > 0:
            print("Database already has questions. Skipping seed.")
            return
        
        # Add sample questions
        total_added = 0
        for role, categories in SAMPLE_QUESTIONS.items():
            for category, questions in categories.items():
                for question_text in questions:
                    new_question = QuestionBank(
                        question_text=question_text,
                        category=category,
                        role=role,
                        difficulty="Medium"
                    )
                    db.add(new_question)
                    total_added += 1
        
        db.commit()
        print(f"\nSuccessfully seeded {total_added} questions!")
        
        # Show summary
        print("\nDatabase Summary:")
        for role, categories in SAMPLE_QUESTIONS.items():
            total_questions = sum(len(questions) for questions in categories.values())
            print(f"  {role}: {total_questions} questions")
            for category, questions in categories.items():
                print(f"    - {category}: {len(questions)} questions")
        
        # Verify
        total_in_db = db.query(QuestionBank).count()
        print(f"\nTotal questions in database: {total_in_db}")
        
    except Exception as e:
        print(f"Error seeding questions: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("Seeding sample questions to database...")
    seed_questions()
    print("\nDone!")
