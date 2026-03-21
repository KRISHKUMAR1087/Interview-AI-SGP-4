from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db, engine
from models import Base, QuestionBank, DSAQuestion
from services import interview_service
import jwt
import os

# Initialize DB
Base.metadata.create_all(bind=engine)

app = FastAPI()

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Auth Dependency
JWT_SECRET = os.getenv("JWT_SECRET", "secret")

def get_current_user(x_auth_token: str = Header(None)):
    if not x_auth_token:
        raise HTTPException(status_code=401, detail="No token, authorization denied")
    try:
        decoded = jwt.decode(x_auth_token, JWT_SECRET, algorithms=["HS256"])
        return decoded["user"]["id"] # Assuming payload structure { user: { id: ... } }
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token is not valid")

# Request Models
class StartInterviewRequest(BaseModel):
    role: str
    type: str
    category: str
    history: list = []

class QuestionBankRequest(BaseModel):
    question: str
    role: str = None
    category: str
    difficulty: str = "Medium"

class AnswerRequest(BaseModel):
    question: str
    answer: str
    role: str

# Endpoints
# ... existing imports ...
from services import interview_service, session_service, code_execution_service, dsa_service, ai_service

# --- Standard AI Interview Models ---
class GenerateQuestionRequest(BaseModel):
    role: str
    type: str
    category: str
    history: list = []
    difficulty: str = "Medium"
    topics: list = None  # New: specific topics to focus on
    focus_areas: list = None  # New: role-specific focus areas
    question_index: int = 1  # New: current question number
    total_questions: int = 15  # New: total questions in interview

class EvaluateAnswerRequest(BaseModel):
    question: str
    answer: str
    role: str

class StartSessionRequest(BaseModel):
    role: str
    company: str
    categories: list
    type: str

class SubmitAnswerRequest(BaseModel):
    session_id: str
    question_id: str
    answer: str

class RunCodeRequest(BaseModel):
    language: str
    code: str
    test_cases: list # Optional custom cases

class SubmitDSARequest(BaseModel):
    question_id: str
    language: str
    code: str

@app.post("/start-interview")
def start_interview_session(req: StartSessionRequest, db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    try:
        session = session_service.start_session(db, user_id, req.role, req.company, req.categories)
        return {"success": True, "session_id": str(session.id)}
    except Exception as e:
        print(f"Error starting session: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/get-question/{session_id}")
def get_next_question(session_id: str, db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    try:
        question = session_service.get_next_question(db, session_id)
        if not question:
            return {"success": True, "completed": True, "message": "Interview Completed"}
        
        return {
            "success": True, 
            "completed": False, 
            "question": {
                "id": str(question.id),
                "text": question.question_text,
                "category": question.category
            }
        }
    except Exception as e:
        print(f"Error getting question: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/submit-interview-answer")
def submit_interview_answer(req: SubmitAnswerRequest, db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    try:
        feedback = session_service.submit_answer(db, req.session_id, req.question_id, req.answer)
        return {"success": True, "feedback": feedback}
    except Exception as e:
        print(f"Error submitting answer: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# --- Standard Interview Endpoints (Stateless) ---

@app.post("/generate-question")
def generate_question_endpoint(req: GenerateQuestionRequest):
    try:
        # Extract context from history if available
        context = {}
        if req.history and len(req.history) > 0:
            last_interaction = req.history[-1]
            # Simple parsing if format is "Q: ... A: ..."
            if "Q:" in last_interaction and "A:" in last_interaction:
                parts = last_interaction.split("A:")
                context['prev_q'] = parts[0].replace("Q:", "").strip()
                context['prev_a'] = parts[1].strip()
        
        question = ai_service.generate_question(
            role=req.role,
            type=req.type,
            category=req.category,
            history=req.history,
            difficulty=req.difficulty,
            context=context,
            topics=req.topics,
            focus_areas=req.focus_areas,
            question_index=req.question_index,
            total_questions=req.total_questions
        )
        
        if not question:
            raise HTTPException(status_code=500, detail="Failed to generate question")
            
        return {"success": True, "question": question}
    except Exception as e:
        print(f"Generate Q Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/evaluate-answer")
def evaluate_answer_endpoint(req: EvaluateAnswerRequest):
    try:
        result_json_str = ai_service.evaluate_answer(req.question, req.answer, req.role)
        # Parse the JSON string from AI service
        import json
        try:
            result_data = json.loads(result_json_str)
        except:
             # Fallback if raw text
            result_data = {
                "scores": {"technical": 0, "communication": 0, "confidence": 0},
                "feedback": result_json_str,
                "ideal_answer": "N/A"
            }
            
        return {"success": True, "data": result_data}
    except Exception as e:
        print(f"Evaluate Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# DSA Endpoints

@app.get("/dsa/question")
def get_dsa_question(difficulty: str = None, db: Session = Depends(get_db)):
    try:
        q = dsa_service.get_random_dsa_question(db, difficulty)
        if not q:
            # Seed if empty? For now return 404
             raise HTTPException(status_code=404, detail="No questions found")
            
        return {
            "success": True, 
            "question": {
                "id": str(q.id),
                "title": q.title,
                "description": q.description,
                "difficulty": q.difficulty,
                "constraints": q.constraints,
                "test_cases": q.test_cases # Public cases
            }
        }
    except Exception as e:
         raise HTTPException(status_code=500, detail=str(e))

@app.post("/dsa/run")
def run_code(req: RunCodeRequest):
    try:
        # Run against provided custom cases or basic sanity
        result = code_execution_service.execute_code(req.language, req.code, req.test_cases or [])
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/dsa/submit")
def submit_dsa(req: SubmitDSARequest, db: Session = Depends(get_db), user_id: str = Depends(get_current_user)):
    try:
        # Fetch question to get hidden test cases
        question = dsa_service.get_dsa_question_by_id(db, req.question_id)
        if not question:
             raise HTTPException(status_code=404, detail="Question not found")
        
        # Combine public + hidden
        all_cases = (question.test_cases or []) + (question.hidden_test_cases or [])
        
        # Execute
        result = code_execution_service.execute_code(req.language, req.code, all_cases)
        
        # Save
        status = "Passed" if result["score"] == 100 else "Failed"
        dsa_service.save_submission(
            db, user_id, req.question_id, req.code, req.language, status, result["passed"], result["total"]
        )
        
        return result
    except Exception as e:
        print(f"DSA Submit Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Admin Endpoints

class CreateDSARequest(BaseModel):
    title: str
    description: str
    difficulty: str
    constraints: str
    test_cases: list
    hidden_test_cases: list

@app.post("/admin/dsa/create")
def create_dsa_question(req: CreateDSARequest, db: Session = Depends(get_db)):
    try:
        new_q = DSAQuestion(
            title=req.title,
            description=req.description,
            difficulty=req.difficulty,
            constraints=req.constraints,
            test_cases=req.test_cases,
            hidden_test_cases=req.hidden_test_cases
        )
        db.add(new_q)
        db.commit()
        return {"success": True, "id": str(new_q.id)}
    except Exception as e:
        print(f"Error creating DSA Q: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/admin/question-bank/create")
def create_question_bank_item(req: QuestionBankRequest, db: Session = Depends(get_db)):
    try:
        new_q = QuestionBank(
            question_text=req.question,
            role=req.role,
            category=req.category,
            difficulty=req.difficulty
        )
        db.add(new_q)
        db.commit()
        return {"success": True, "message": "Added to bank"}
    except Exception as e:
         raise HTTPException(status_code=500, detail=str(e))

# Health Check Endpoints
@app.get("/")
def root():
    return {"message": "AI Interview Pro Python Backend is Running"}

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "Python Backend", "port": 8000}

# Run the server
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
