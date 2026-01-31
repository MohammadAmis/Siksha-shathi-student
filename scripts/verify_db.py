
import os
from pymongo import MongoClient
from dotenv import load_dotenv
import certifi

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
if not MONGO_URI:
    print("ERROR: MONGO_URI not found in .env")
    exit(1)

print(f"Connecting to MongoDB...")
try:
    client = MongoClient(MONGO_URI, tlsCAFile=certifi.where(), tlsAllowInvalidCertificates=True)
    db = client['shiksha_saathi']
    
    # Ping to check connection
    client.admin.command('ping')
    print("Connected successfully!")
    
    courses = list(db.courses.find({}, {"title": 1, "_id": 1}))

    print(f"Found {len(courses)} courses:")
    for c in courses:
        print(f"- {c.get('title')} ({c.get('_id')})")
        
except Exception as e:
    print(f"Connection Failed: {e}")
