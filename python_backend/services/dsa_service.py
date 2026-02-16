from sqlalchemy.orm import Session
from models import DSAQuestion, DSASubmission
import random

def get_random_dsa_question(db: Session, difficulty: str = None):
    query = db.query(DSAQuestion)
    if difficulty:
        query = query.filter(DSAQuestion.difficulty == difficulty)
    
    questions = query.all()
    if not questions:
        return None
    
    return random.choice(questions)

def get_dsa_question_by_id(db: Session, question_id: str):
    return db.query(DSAQuestion).filter(DSAQuestion.id == question_id).first()

def save_submission(db: Session, user_id: str, question_id: str, code: str, language: str, status: str, passed: int, total: int):
    sub = DSASubmission(
        user_id=user_id,
        question_id=question_id,
        code=code,
        language=language,
        status=status,
        passed_cases=passed,
        total_cases=total
    )
    db.add(sub)
    db.commit()
    return sub
