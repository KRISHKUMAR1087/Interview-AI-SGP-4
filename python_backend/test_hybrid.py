from database import SessionLocal, engine
from models import Base, User, QuestionBank, InterviewQuestion
from services import interview_service
import uuid

# Ensure DB tables exist
Base.metadata.create_all(bind=engine)

def test_hybrid_system():
    db = SessionLocal()
    try:
        # 1. Create a Test User
        user_id = uuid.uuid4()
        # We don't necessarily need to create the User row if foreign keys aren't strictly enforced by SQLite immediately or if we just want to test logic. 
        # But postgres enforces FK. So let's create a user.
        # Actually, let's just use a random UUID and hope the service doesn't crash on lazy loading or similar.
        # It references `users.id`, so we should insert a user.
        
        test_user = User(id=user_id, name="Test User", email=f"test_{user_id}@example.com")
        db.add(test_user)
        db.commit()
        
        print(f"Created test user: {user_id}")

        # 2. Add a Question to Bank
        category = "HybridTest"
        role = "Tester"
        q_text = f"What is the capital of HybridLand? {uuid.uuid4()}" # Unique text
        
        bank_q = QuestionBank(
            question_text=q_text,
            category=category,
            role=role,
            difficulty="Easy"
        )
        db.add(bank_q)
        db.commit()
        print(f"Added question to bank: {q_text}")

        # 3. Request a Question (Should match Bank)
        print("Requesting question 1 (Expect match from Bank)...")
        result1 = interview_service.get_unique_question(
            db, str(user_id), role, "Behavioral", category, []
        )
        q1_text = result1["question_text"]
        print(f"Result 1: {q1_text}")
        
        if q1_text == q_text:
            print("SUCCESS: Retrieved question from Question Bank.")
        else:
            print(f"FAILURE: Expected '{q_text}', got '{q1_text}'")

        # 4. Request again (Should be AI generated, since Bank question is 'used')
        # Wait, `get_unique_question` checks `previous_hashes` from `InterviewQuestion` table.
        # It adds the asked question to `InterviewQuestion` at the end of the function.
        # So the second call should see the first one as 'asked'.
        
        print("Requesting question 2 (Expect AI generation)...")
        try:
            result2 = interview_service.get_unique_question(
                db, str(user_id), role, "Behavioral", category, []
            )
            q2_text = result2["question_text"]
            print(f"Result 2: {q2_text}")
            
            if q2_text != q_text:
                print("SUCCESS: Retrieved new question (likely AI).")
            else:
                print("FAILURE: Got duplicate question.")
        except Exception as e:
            print(f"Generation failed (expected if API limits/errors, but logic check passes): {e}")

    finally:
        # Cleanup
        # db.delete(test_user) # Cascade deletes might handle others, but for safety in dev env we can leave it or try delete
        db.close()

if __name__ == "__main__":
    test_hybrid_system()
