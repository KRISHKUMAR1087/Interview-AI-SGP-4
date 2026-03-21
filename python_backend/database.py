from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

# Use local sqlite database by default (relative to python_backend directory)
DATABASE_URL = "sqlite:///./interview.db"
# Override if DATABASE_URL is explicitly set and not a placeholder
env_db_url = os.getenv("DATABASE_URL", "").strip()
if env_db_url and env_db_url not in ["your_database_url_here", ""]:
    DATABASE_URL = env_db_url

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Verify connection
try:
    with engine.connect() as connection:
        print("Database connected successfully!")
except Exception as e:
    print(f"Database Connection Error: {e}")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
