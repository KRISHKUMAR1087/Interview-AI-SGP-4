#!/usr/bin/env python3
import subprocess
import sys

result = subprocess.run([sys.executable, "-c", """
from dotenv import load_dotenv
import os
load_dotenv()
db_url = os.getenv('DATABASE_URL')
print(f'DATABASE_URL={db_url}')
"""], capture_output=True, text=True, cwd='c:\\Users\\ASUS\\Documents\\GitHub\\interview-ai\\python_backend')

print(result.stdout)
if result.stderr:
    print("STDERR:", result.stderr)
