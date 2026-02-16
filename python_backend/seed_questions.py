from database import SessionLocal, engine
from models import Base, QuestionBank
import hashlib

# Ensure tables exist
Base.metadata.create_all(bind=engine)

def seed_database():
    db = SessionLocal()
    
    # Define questions structure
    # Categories: "Behavioral", "Technical", "Case Study"
    # Roles: "Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer", "Data Scientist", "Product Manager", "UX Designer", "DevOps Engineer"
    
    questions = []

    # --- 1. Behavioral (Generic - role=None means applicable to all) ---
    behavioral_questions = [
        "Tell me about a time you failed. How did you deal with the situation?",
        "Describe a situation where you had a conflict with a coworker. How did you resolve it?",
        "Tell me about a time you took the lead on a difficult project.",
        "What is your greatest professional achievement?",
        "Describe a time when you had to manage multiple deadlines. How did you prioritize?",
        "Tell me about a time you had to learn a new technology quickly.",
        "How do you handle constructive criticism?",
        "Describe a time you disagreed with a manager's decision. What did you do?",
        "Tell me about a time you optimized a process to be more efficient.",
        "Where do you see yourself in 5 years?"
    ]
    for q in behavioral_questions:
        questions.append({"text": q, "category": "Behavioral", "role": None, "difficulty": "Medium"})

    # --- 2. Technical (Role Specific) ---
    
    # Software Engineer / Backend / Full Stack (General CS)
    general_tech = [
        "What is the difference between a process and a thread?",
        "Explain the difference between TCP and UDP.",
        "How does a Hash Map work? What is its time complexity?",
        "What is REST? What are its key principles?",
        "Explain the concept of CAP theorem in distributed systems.",
        "What is the difference between SQL and NoSQL databases?",
        "How does Garbage Collection work in your primary language?",
        "What is a race condition and how do you prevent it?",
        "Explain the SOLID principles.",
        "What happens when you type a URL into a browser and hit Enter?"
    ]
    for role in ["Software Engineer", "Backend Developer", "Full Stack Developer"]:
        for q in general_tech:
            questions.append({"text": q, "category": "Technical", "role": role, "difficulty": "Medium"})

    # Frontend Developer
    frontend_tech = [
        "What is the Virtual DOM and how does it work?",
        "Explain the difference between `var`, `let`, and `const` in JavaScript.",
        "What is the difference between Local Storage, Session Storage, and Cookies?",
        "How do you optimize the performance of a React application?",
        "Explain the Box Model in CSS.",
        "What are Promises and Async/Await in JavaScript?",
        "What is CORS and how does it work?",
        "Explain Event Bubbling and Event Capturing.",
        "What is the purpose of the `useEffect` hook in React?",
        "How do you ensure your website is accessible (a11y)?"
    ]
    for q in frontend_tech:
        questions.append({"text": q, "category": "Technical", "role": "Frontend Developer", "difficulty": "Medium"})
        questions.append({"text": q, "category": "Technical", "role": "Full Stack Developer", "difficulty": "Medium"}) # Also relevant for Full Stack

    # Data Scientist
    ds_tech = [
        "What is the difference between supervised and unsupervised learning?",
        "Explain the bias-variance tradeoff.",
        "How do you handle missing data in a dataset?",
        "What is overfitting and how do you prevent it?",
        "Explain the difference between L1 and L2 regularization.",
        "What is a confusion matrix?",
        "How does the Random Forest algorithm work?",
        "What is the difference between a Bagging and Boosting?",
        "What is SQL Window Functions?",
        "Explain the Central Limit Theorem."
    ]
    for q in ds_tech:
        questions.append({"text": q, "category": "Technical", "role": "Data Scientist", "difficulty": "Hard"})

    # DevOps Engineer
    devops_tech = [
        "What is CI/CD? Explain the difference.",
        "What is the difference between Docker and a Virtual Machine?",
        "Explain the concept of Infrastructure as Code (IaC).",
        "How does Kubernetes manage container scaling?",
        "What is a reverse proxy?",
        "How do you monitor a production system?",
        "What is Blue-Green deployment?",
        "Explain the concept of High Availability.",
        "What is GitOps?",
        "How do you secure a public-facing API?"
    ]
    for q in devops_tech:
        questions.append({"text": q, "category": "Technical", "role": "DevOps Engineer", "difficulty": "Hard"})

    # --- 3. Case Study (Business/PM/System Design) ---
    case_study = [
        "Estimate the number of piano tuners in Chicago.",
        "How would you design a URL shortening service like Bit.ly?",
        "Design a system for a ride-sharing app like Uber.",
        "How would you improve Google Maps?",
        "Should Netflix launch a sports streaming service? Analyze the pros and cons.",
        "How would you monetize a free messaging app?",
        "Design a vending machine for the blind.",
        "Estimate the daily revenue of a Starbucks in New York City.",
        "How would you reduce the churn rate for a SaaS product?",
        "Design an elevator system for a 100-story building."
    ]
    # Assign to Case Study category - Role agnostic or specific
    for q in case_study:
        questions.append({"text": q, "category": "Case Study", "role": None, "difficulty": "Hard"})
        questions.append({"text": q, "category": "Case Study", "role": "Product Manager", "difficulty": "Hard"})


    print(f"Seeding {len(questions)} questions...")
    
    count = 0
    for q_data in questions:
        # Check if exists to avoid duplicates on re-run
        exists = db.query(QuestionBank).filter(
            QuestionBank.question_text == q_data["text"],
            QuestionBank.category == q_data["category"],
            QuestionBank.role == q_data["role"]
        ).first()
        
        if not exists:
            new_q = QuestionBank(
                question_text=q_data["text"],
                category=q_data["category"],
                role=q_data["role"],
                difficulty=q_data["difficulty"]
            )
            db.add(new_q)
            count += 1
    
    db.commit()
    print(f"Successfully added {count} new questions to the Question Bank.")
    db.close()

if __name__ == "__main__":
    seed_database()
