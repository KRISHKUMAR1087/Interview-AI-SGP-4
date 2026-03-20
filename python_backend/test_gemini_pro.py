# import google.generativeai as genai
from google import genai
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise ValueError("GEMINI_API_KEY not found in environment variables")
genai.configure(api_key=api_key)

model_name = "gemini-2.0-flash"
print(f"Testing Gemini model: {model_name}")

try:
    model = genai.GenerativeModel(model_name)
    response = model.generate_content("Hello, this is a test.")
    print("Success!")
    print(response.text)
except Exception as e:
    print(f"Failed with {model_name}: {e}")
