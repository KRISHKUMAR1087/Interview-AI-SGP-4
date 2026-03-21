import os
from dotenv import load_dotenv

load_dotenv()
key = os.getenv('GEMINI_API_KEY')
print(f'GEMINI_API_KEY set: {bool(key)}')
if key:
    print(f'Key starts with: {key[:10]}...')
else:
    print('Key NOT SET')
