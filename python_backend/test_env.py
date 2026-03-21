from dotenv import load_dotenv
import os

load_dotenv()

url = os.getenv('DATABASE_URL')
print(f'URL: [{url}]')
print(f'Length: {len(url) if url else 0}')
print(f'Repr: {repr(url)}')

# Try to create engine
from sqlalchemy import create_engine

try:
    engine = create_engine(url, connect_args={"check_same_thread": False} if "sqlite" in url else {})
    print("Engine created successfully!")
except Exception as e:
    print(f"Error: {e}")
    print(f"Error type: {type(e)}")
