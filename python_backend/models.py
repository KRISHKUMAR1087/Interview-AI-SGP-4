from sqlalchemy import Column, String, Integer, ForeignKey, DateTime, Text, JSON, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String)
    email = Column(String, unique=True)
    # ... other fields ignored for now

class InterviewSession(Base):
    __tablename__ = "interview_sessions"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    interview_type = Column(String) # e.g., 'Behavioral', 'Technical'
    role = Column(String)
    company = Column(String)
    categories = Column(JSON) # List of selected categories
    status = Column(String, default="active") # active, completed
    question_count = Column(Integer, default=0)
    current_question_index = Column(Integer, default=0)
    average_scores = Column(JSON) # { "technical": 0, "communication": 0, "confidence": 0 }
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class InterviewQuestion(Base):
    __tablename__ = "interview_questions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    session_id = Column(UUID(as_uuid=True), ForeignKey("interview_sessions.id"), nullable=True) # Linked to session
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id")) # Keep for backward compat/analytics
    question_text = Column(Text, nullable=False)
    question_hash = Column(String, index=True)
    category = Column(String)
    difficulty = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class InterviewResponse(Base):
    __tablename__ = "interview_responses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    interview_session_id = Column(UUID(as_uuid=True), ForeignKey("interview_sessions.id"), nullable=True)
    question_id = Column(UUID(as_uuid=True), ForeignKey("interview_questions.id"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    user_response_text = Column(Text)
    ai_feedback = Column(Text)
    technical_score = Column(Integer)
    communication_score = Column(Integer)
    confidence_score = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class QuestionBank(Base):
    __tablename__ = "question_bank"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    question_text = Column(Text, nullable=False)
    category = Column(String)
    role = Column(String, nullable=True) 
    difficulty = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class DSAQuestion(Base):
    __tablename__ = "dsa_questions"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    difficulty = Column(String)
    tags = Column(JSON) 
    constraints = Column(Text)
    test_cases = Column(JSON) # Public test cases for user
    hidden_test_cases = Column(JSON) # Hidden cases for submission
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class DSASubmission(Base):
    __tablename__ = "dsa_submissions"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    question_id = Column(UUID(as_uuid=True), ForeignKey("dsa_questions.id"))
    code = Column(Text, nullable=False)
    language = Column(String, nullable=False)
    status = Column(String) # Passed, Failed, Error
    passed_cases = Column(Integer)
    total_cases = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
