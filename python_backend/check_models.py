import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise ValueError("GEMINI_API_KEY not found in environment variables")
genai.configure(api_key=api_key)

try:
    with open("available_models.txt", "w") as f:
        f.write("Checking models...\n")
        try:
            for m in genai.list_models():
                if 'generateContent' in m.supported_generation_methods:
                    f.write(f"{m.name}\n")
        except Exception as inner_e:
            f.write(f"Error looping models: {inner_e}\n")
    print("Done listing.")
except Exception as e:
    print(f"Error: {e}")
