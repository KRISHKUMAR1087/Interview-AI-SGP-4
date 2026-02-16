from sqlalchemy.orm import Session
from models import InterviewSession, InterviewQuestion, InterviewResponse
from services import ai_service
import uuid
import json

def start_session(db: Session, user_id: str, role: str, company: str, categories: list):
    new_session = InterviewSession(
        user_id=user_id,
        interview_type="AI Adaptive",
        role=role,
        company=company,
        categories=categories,
        status="active",
        question_count=0,
        average_scores={"technical": 0, "communication": 0, "confidence": 0}
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    return new_session

def get_next_question(db: Session, session_id: str):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise Exception("Session not found")

    if session.status == "completed" or session.question_count >= 15:
        session.status = "completed"
        db.commit()
        return None  # End of interview

    # Determine Category (Round Robin)
    # categories is a list, e.g., ["React", "Node", "System Design"]
    # If 3 categories, q1->React, q2->Node, q3->System Design, q4->React...
    
    cats = session.categories
    if not cats: 
        cats = ["General"]
    
    current_category = cats[session.question_count % len(cats)]

    # Get Context from previous answer (if any)
    last_response = db.query(InterviewResponse).join(InterviewQuestion).filter(
        InterviewQuestion.session_id == session_id
    ).order_by(InterviewResponse.created_at.desc()).first()

    context = {}
    history = []
    
    if last_response:
        # Get the question text for this response
        last_q = db.query(InterviewQuestion).filter(InterviewQuestion.id == last_response.question_id).first()
        if last_q:
            context = {
                "prev_q": last_q.question_text,
                "prev_a": last_response.user_response_text
            }
            # Simple history
            history = [f"Q: {last_q.question_text}", f"A: {last_response.user_response_text}"]

    # Generate Question
    question_text = ai_service.generate_question(
        role=session.role,
        type="Interview",
        category=current_category,
        history=history,
        context=context
    )

    if not question_text:
        question_text = f"Could you tell me about your experience with {current_category}?"

    # Save Question
    new_q = InterviewQuestion(
        session_id=session_id,
        user_id=session.user_id,
        question_text=question_text,
        category=current_category,
        difficulty="Adaptive"
    )
    db.add(new_q)
    db.commit()
    db.refresh(new_q)
    
    return new_q

def submit_answer(db: Session, session_id: str, question_id: str, answer_text: str):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise Exception("Session not found")

    question = db.query(InterviewQuestion).filter(InterviewQuestion.id == question_id).first()
    if not question:
        raise Exception("Question not found")

    # Evaluate
    evaluation_json = ai_service.evaluate_answer(question.question_text, answer_text, session.role)
    try:
        data = json.loads(evaluation_json)
    except:
        data = {"scores": {"technical": 0, "communication": 0, "confidence": 0}, "feedback": "Error parsing AI response."}

    scores = data.get("scores", {})
    
    # Save Response
    new_resp = InterviewResponse(
        interview_session_id=session_id,
        question_id=question_id,
        user_id=session.user_id,
        user_response_text=answer_text,
        ai_feedback=data.get("feedback", ""),
        technical_score=scores.get("technical", 0),
        communication_score=scores.get("communication", 0),
        confidence_score=scores.get("confidence", 0)
    )
    db.add(new_resp)
    
    # Update Session Stats
    session.question_count += 1
    
    # Update Moving Average
    current_avg = session.average_scores or {"technical": 0, "communication": 0, "confidence": 0}
    count = session.question_count
    
    def update_avg(old_avg, new_val, n):
        return int(((old_avg * (n - 1)) + new_val) / n)

    new_avg = {
        "technical": update_avg(current_avg.get("technical", 0), scores.get("technical", 0), count),
        "communication": update_avg(current_avg.get("communication", 0), scores.get("communication", 0), count),
        "confidence": update_avg(current_avg.get("confidence", 0), scores.get("confidence", 0), count)
    }
    session.average_scores = new_avg
    
    db.commit()
    return data
