from sqlalchemy.orm import Session
from models import InterviewQuestion, InterviewResponse, QuestionBank
from services import ai_service
import hashlib
import json

from sqlalchemy import func
import random

def get_unique_question(db: Session, user_id: str, role: str, interview_type: str, category: str, history: list):
    # 1. Fetch hashes of all questions ever asked to this user
    previous_hashes_query = db.query(InterviewQuestion.question_hash) \
                              .filter(InterviewQuestion.user_id == user_id) \
                              .all()
    previous_hashes = {h[0] for h in previous_hashes_query}

    # 2. Try to fetch from Question Bank first
    # Logic: Get all matching questions from bank, shuffle, pick first that hasn't been asked
    bank_questions = db.query(QuestionBank).filter(
        QuestionBank.category == category,
        (QuestionBank.role == role) | (QuestionBank.role == None) # Match role or generic
    ).all()
    
    random.shuffle(bank_questions)
    
    manual_question_text = None
    for bq in bank_questions:
        # Check if asked
        q_hash = hashlib.sha256(bq.question_text.encode("utf-8")).hexdigest()
        if q_hash not in previous_hashes:
            manual_question_text = bq.question_text
            print(f"Using Question Bank question: {manual_question_text[:30]}...")
            break
            
    question = manual_question_text
    question_hash = None

    # 3. If no manual question, generate via AI
    if not question:
        print("No suitable question in Bank (or all asked). Generating via AI...")
        retries = 3
    
        while retries > 0:
            question_text = ai_service.generate_question(role, interview_type, category, history)
            q_hash = hashlib.sha256(question_text.encode("utf-8")).hexdigest()
    
            if q_hash not in previous_hashes:
                question = question_text
                question_hash = q_hash
                break
            
            print(f"Duplicate question generated: {question_text[:30]}... Retrying.")
            retries -= 1

    if not question:
        print("Warning: Could not generate unique question after retries. Using last generated.")
        question = ai_service.generate_question(role, interview_type, category, history) 
    
    if not question_hash:
        question_hash = hashlib.sha256(question.encode("utf-8")).hexdigest()

    # 4. Mark as Asked (Store in DB immediately)
    new_q = InterviewQuestion(
        user_id=user_id,
        question_text=question,
        question_hash=question_hash,
        category=category,
        difficulty="Medium" 
    )
    db.add(new_q)
    db.commit()
    db.refresh(new_q)
    
    return {"question_text": question, "question_id": str(new_q.id)}

def process_user_answer(db: Session, user_id: str, question_text: str, answer: str, role: str):
    # 5. Evaluate Answer
    response_text = ai_service.evaluate_answer(question_text, answer, role)
    
    # Robust extraction of JSON
    try:
        start_index = response_text.find('{')
        end_index = response_text.rfind('}')
        if start_index != -1 and end_index != -1:
            json_str = response_text[start_index:end_index+1]
            evaluation = json.loads(json_str)
        else:
            # Fallback if no braces found (unlikely with valid prompt)
            print("No JSON braces found in response")
            evaluation = json.loads(response_text) # Attempt raw parse
    except json.JSONDecodeError as e:
        print(f"Failed to parse JSON from AI response: {e}")
        print(f"Raw Response: {response_text}")

    # 6. Find the question ID (We should ideally pass this from frontend, but for now we look up by text/hash to be safe or just text)
    # Optimization: Frontend should pass question_id, but to keep API simple we can query last asked question for this user or generic match
    # For robust linking, we'll try to find the match.
    
    question_hash = hashlib.sha256(question_text.encode("utf-8")).hexdigest()
    question_record = db.query(InterviewQuestion).filter(
        InterviewQuestion.user_id == user_id, 
        InterviewQuestion.question_hash == question_hash
    ).order_by(InterviewQuestion.created_at.desc()).first()

    if question_record:
        # Save Response
        new_resp = InterviewResponse(
            question_id=question_record.id,
            user_id=user_id,
            user_response_text=answer,
            ai_feedback=evaluation.get("feedback", ""),
            technical_score=evaluation.get("scores", {}).get("technical", 0),
            communication_score=evaluation.get("scores", {}).get("communication", 0),
            confidence_score=evaluation.get("scores", {}).get("confidence", 0)
        )
        db.add(new_resp)
        db.commit()
    
    return evaluation
