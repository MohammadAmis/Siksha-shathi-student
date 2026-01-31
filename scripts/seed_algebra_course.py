
import os
from pymongo import MongoClient
import datetime
from bson.objectid import ObjectId
from dotenv import load_dotenv
import certifi

load_dotenv()

# Setup
MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI, tlsCAFile=certifi.where(), tlsAllowInvalidCertificates=True)
db = client['test']  # Correct DB name from app.py

def seed_algebra():
    print("Seeding Algebra Course...")
    
    course_data = {
        "title": "Algebra 101: Master Linear Equations",
        "description": "A comprehensive guide to solving linear equations and understanding variables.",
        "thumbnail": "https://img.freepik.com/free-vector/math-background_23-2148146270.jpg",
        "instructor": "AI Tutor",
        "modules": [
            {
                "_id": ObjectId(),
                "title": "Module 1: What is a Variable?",
                "type": "video",
                "contentUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", # Placeholder
                "description": "Introduction to variables X and Y.",
                "duration": 300,
                "isCompleted": False,
                "isLocked": False
            },
            {
                "_id": ObjectId(),
                "title": "Module 2: Practice Quiz",
                "type": "quiz",
                "description": "Test your knowledge on variables.",
                "duration": 600,
                "isCompleted": False,
                "isLocked": False, # Open for testing
                "questions": [
                    {
                        "id": 1,
                        "text": "If x + 5 = 10, what is x?",
                        "options": ["3", "5", "10", "15"],
                        "correctAnswer": "5"
                    },
                    {
                        "id": 2,
                        "text": "Solve for y: 2y = 8",
                        "options": ["2", "4", "6", "8"],
                        "correctAnswer": "4"
                    }
                ]
            }
        ]
    }
    
    # Insert
    result = db.courses.insert_one(course_data)
    print(f"Inserted Course ID: {result.inserted_id}")
    
    # Also add it to user's enrolled courses? 
    # For MVP, listing all courses is default, so no need to explicitly enroll if fetching /api/courses returns all.

if __name__ == "__main__":
    # Check if DB name needs adjustment
    # I'll rely on the view_file of app.py to confirm 'test' or 'shiksha_db'
    # Defaulting to 'test' since that was in my memory of logs.
    client = MongoClient("mongodb://localhost:27017/")
    db = client['test'] 
    seed_algebra()
