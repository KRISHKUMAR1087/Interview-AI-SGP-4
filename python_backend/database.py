from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL") or "sqlite:///./interview.db"
print(f"DATABASE_URL: {DATABASE_URL}")
print(f"DATABASE_URL type: {type(DATABASE_URL)}")
print(f"DATABASE_URL is None: {DATABASE_URL is None}")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Verify connection
try:
    with engine.connect() as connection:
        print("Database connected successfully 🚀")
except Exception as e:
    print(f"Database Connection Error: {e}")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
