from services import ai_service
import os
from dotenv import load_dotenv

load_dotenv()

print("Testing Gemini 1.5 Flash generation...")
try:
    question = ai_service.generate_question(
        role="Frontend Developer",
        type="Behavioral",
        category="Teamwork",
        history=[]
    )
    print("\nSUCCESS! Generated Question:")
    print(question)
except Exception as e:
    print("\nFAILED with error:")
    print(e)
