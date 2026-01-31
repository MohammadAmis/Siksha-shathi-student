import os
from pymongo import MongoClient
import certifi
from bson import ObjectId

# Hardcoded URI (Same as debug script)
uri = "mongodb+srv://msaliquekhan:tIHK2KzbkTAhh41b@cluster0.xgu4a19.mongodb.net/?retryWrites=true&w=majority"

try:
    client = MongoClient(uri, tlsCAFile=certifi.where(), tlsAllowInvalidCertificates=True)
    db = client.test
    
    # 1. Find the Blockchain Course
    course = db.courses.find_one({"name": {"$regex": "Blockchain", "$options": "i"}})
    
    if not course:
        print("Blockchain course not found! Creating one...")
        course_id = db.courses.insert_one({
            "name": "Introduction to Blockchain",
            "subject": "Computer Science",
            "description": "Learn the basics of Web3",
            "status": "published"
        }).inserted_id
    else:
        course_id = course["_id"]
        print(f"Found Course: {course['name']} ({course_id})")

    # 2. Define Modules (Video + Quiz)
    modules = [
        {
            "_id": ObjectId(),
            "title": "Module 1: What is a Blockchain?",
            "type": "video",
            "contentUrl": "https://www.w3schools.com/html/mov_bbb.mp4", # Dummy video
            "duration": 60, # seconds
            "isLocked": False, # First one open
            "isCompleted": False,
            "quiz": [
                {"question": "Is Blockchain decentralized?", "options": ["Yes", "No"], "answer": "Yes"}
            ]
        },
        {
            "_id": ObjectId(),
            "title": "Module 2: Hashing & Cryptography",
            "type": "video",
            "contentUrl": "https://www.w3schools.com/html/movie.mp4",
            "duration": 120,
            "isLocked": True, # Locked by default
            "isCompleted": False,
            "quiz": [
                {"question": "What is SHA-256?", "options": ["Function", "Hash Algorithm"], "answer": "Hash Algorithm"}
            ]
        },
        {
            "_id": ObjectId(),
            "title": "Module 3: Smart Contracts",
            "type": "text",
            "content": "Smart contracts are self-executing contracts...",
            "duration": 300, # reading time
            "isLocked": True,
            "isCompleted": False
        }
    ]

    # 3. Update Course with Modules
    result = db.courses.update_one(
        {"_id": course_id},
        {"$set": {"modules": modules}}
    )
    
    print(f"Updated Course with {len(modules)} modules. Modified: {result.modified_count}")

except Exception as e:
    print(f"Error: {e}")
