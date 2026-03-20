import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise ValueError("GEMINI_API_KEY not found in environment variables")
genai.configure(api_key=api_key)

model_name = "gemini-2.0-flash"
print(f"Testing model: {model_name}")

try:
    model = genai.GenerativeModel(model_name)
    response = model.generate_content("Hello")
    print("Success!")
    print(response.text)
except Exception as e:
    print(f"Failed with {model_name}: {e}")

print("-" * 20)
model_name_pro = "gemini-pro"
print(f"Testing model: {model_name_pro}")
try:
    model = genai.GenerativeModel(model_name_pro)
    response = model.generate_content("Hello")
    print("Success!")
    print(response.text)
except Exception as e:
    print(f"Failed with {model_name_pro}: {e}")
