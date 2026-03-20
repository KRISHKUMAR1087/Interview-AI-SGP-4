from google import genai
import os
import json
from dotenv import load_dotenv

load_dotenv()

# Initialize Client with new SDK
# Ensure GEMINI_API_KEY is set in your .env file
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise ValueError("⚠️ GEMINI_API_KEY not found in environment variables. Add it to python_backend/.env")

client = genai.Client(api_key=api_key)

# Use the requested model
MODEL_ID = "gemini-2.0-flash"

import time

def generate_question(
    role: str, 
    type: str, 
    category: str, 
    history: list, 
    difficulty: str = "Medium", 
    context: dict = None,
    topics: list = None,
    focus_areas: list = None,
    question_index: int = 1,
    total_questions: int = 15
):
    """
    Generate an interview question based on comprehensive parameters.
    
    Args:
        role: Target role (e.g., "Software Engineer")
        type: Interview type (Behavioral, Technical, Case Study)
        category: Category/topic of question
        history: Previous Q&A history
        difficulty: Easy, Medium, Hard, Mixed
        context: Dict with prev_q, prev_a for adaptive logic
        topics: List of selected topics to focus on
        focus_areas: List of focus areas for the role
        question_index: Current question number (1-15)
        total_questions: Total questions in interview (default 15)
    """
    
    prev_q = context.get('prev_q') if context else None
    prev_a = context.get('prev_a') if context else None
    
    # Build topics string for the prompt
    topics_str = ", ".join(topics) if topics else category
    focus_areas_str = ", ".join(focus_areas) if focus_areas else "General knowledge"
    
    # Determine actual difficulty for this question (for Mixed difficulty)
    if difficulty == "Mixed":
        # Adaptive difficulty: start easy, gradually increase
        if question_index <= 5:
            actual_difficulty = "Easy"
        elif question_index <= 10:
            actual_difficulty = "Medium"
        else:
            actual_difficulty = "Hard"
    else:
        actual_difficulty = difficulty

    prompt = f"""
    You are an expert technical interviewer for a {role} position conducting a {type} interview.
    
    CONTEXT:
    - Position: {role}
    - Interview Type: {type}
    - Topics: {topics_str}
    - Focus Areas: {focus_areas_str}
    - Question {question_index} of {total_questions}
    - Difficulty Level: {actual_difficulty}
    
    QUESTION HISTORY (Last few Q&A):
    {json.dumps(history[-3:]) if history else "None - This is the first question"}
    
    PREVIOUS INTERACTION (for adaptive follow-ups):
    Previous Question: {prev_q if prev_q else "N/A"}
    Candidate's Answer: {prev_a if prev_a else "N/A"}
    
    REQUIREMENTS:
    1. Generate a {actual_difficulty} level interview question for {role}
    2. Question must be relevant to one of these topics: {topics_str}
    3. Align with focus area(s): {focus_areas_str}
    4. ADAPTIVE LOGIC:
       - If previous answer was strong/detailed → ask deeper, follow-up question
       - If previous answer was weak/generic → ask foundational question
       - If no previous context → ask a standalone {actual_difficulty} question
    5. Avoid repeating any questions from the history
    6. Keep it concise, clear, and professional (2-3 sentences max)
    7. Output ONLY the question text. No explanations, no preamble, no markdown.
    """
    
    retries = 3
    base_delay = 5 # seconds

    for attempt in range(retries):
        try:
            response = client.models.generate_content(
                model=MODEL_ID,
                contents=prompt
            )
            return response.text.strip()
        except Exception as e:
            error_str = str(e)
            print(f"Gen Question Error: {error_str}")
            if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                if attempt < retries - 1:
                    wait_time = base_delay * (2 ** attempt) 
                    print(f"Rate limit hit. Retrying in {wait_time} seconds...")
                    time.sleep(wait_time)
                    continue
            return None # Return None on failure
    
    return None

def evaluate_answer(question: str, answer: str, role: str):
    prompt = f"""
    You are an expert interviewer for a {role} position.
    
    Question: {question}
    Candidate Answer: {answer}
    
    Task:
    1. Evaluate the answer based on:
       - Technical Accuracy (0-100)
       - Communication Style (0-100)
       - Confidence (inferred from text) (0-100)
    2. Provide constructive feedback (what was good, what was missing).
    3. Provide a better/ideal answer.
    4. Suggest the NEXT question category/topic based on this answer (if applicable).
    
    IMPORTANT: Output STRICTLY VALID JSON. Do not include markdown formatting like ```json ... ```. 
    Just the raw JSON object.
    
    Output Format (JSON):
    {{
        "scores": {{
            "technical": <int>,
            "communication": <int>,
            "confidence": <int>
        }},
        "feedback": "<string>",
        "ideal_answer": "<string>"
    }}
    """
    
    retries = 3
    base_delay = 5

    for attempt in range(retries):
        try:
            response = client.models.generate_content(
                model=MODEL_ID,
                contents=prompt
            )
            text = response.text.strip()
            # Cleanup potential markdown formatting
            if text.startswith("```json"):
                text = text[7:]
            if text.startswith("```"):
                text = text[3:]
            if text.endswith("```"):
                text = text[:-3]
            return text.strip()
        except Exception as e:
            error_str = str(e)
            if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                if attempt < retries - 1:
                    wait_time = base_delay * (2 ** attempt)
                    print(f"Rate limit hit (Evaluation). Retrying in {wait_time} seconds...")
                    time.sleep(wait_time)
                    continue
            
            # If not rate limit or retries exhausted, return fallback
            return json.dumps({
                "scores": {"technical": 0, "communication": 0, "confidence": 0},
                "feedback": f"Error evaluating answer: {error_str}",
                "ideal_answer": "N/A"
            })
    
    return json.dumps({
        "scores": {"technical": 0, "communication": 0, "confidence": 0},
        "feedback": "Error: Service temporarily unavailable (Rate Limit).",
        "ideal_answer": "N/A"
    })
