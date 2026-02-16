from google import genai
import os
import json
from dotenv import load_dotenv

load_dotenv()

# Initialize Client with new SDK
# Ensure GEMINI_API_KEY is set in your .env file
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    # Fallback or error logging could go here
    print("Warning: GEMINI_API_KEY not found in environment variables.")

client = genai.Client(api_key="AIzaSyAJ03oMsRVscyJPcg0iUn6TtHIKAmypXNU")

# Use the requested model
MODEL_ID = "gemini-2.0-flash"

import time

def generate_question(role: str, type: str, category: str, history: list, difficulty: str = "Medium", context: dict = None):
    
    prev_q = context.get('prev_q') if context else None
    prev_a = context.get('prev_a') if context else None

    prompt = f"""
    You are an expert technical interviewer for a {role} position. 
    The interview type is {type} and current category is {category}.
    Target Difficulty: {difficulty}.

    Your task is to generate ONE interview question.
    
    Context History (Last few questions):
    {history[-3:] if history else "None"}

    Previous Interaction (ADAPTIVE LOGIC):
    Previous Question: {prev_q}
    Previous Answer: {prev_a}
    
    Requirements:
    1. The question must be relevant to {category}.
    2. ADAPTIVE LOGIC: 
       - If the previous answer was good/detailed, ask a deeper, more advanced follow-up question.
       - If the previous answer was weak/wrong, ask a simpler foundational question to check basics.
       - If no previous context, ask a standard {difficulty} question.
    3. Do NOT repeat any questions from the context history.
    4. Keep it concise, clear, and professional.
    5. Output ONLY the question text. No preamble.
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
