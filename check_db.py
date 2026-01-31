import os
from pymongo import MongoClient
import certifi
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

try:
    client = MongoClient(MONGO_URI, tlsCAFile=certifi.where(), tlsAllowInvalidCertificates=True)
    print("Databases:", client.list_database_names())
    
    db = client.test
    print("Collections in 'test':", db.list_collection_names())
    
    # Check if 'courses' exists in 'test'
    if 'courses' in db.list_collection_names():
        print("Found 'courses' in 'test' DB. Sample doc:")
        print(db.courses.find_one())
    else:
        print("'courses' not found in 'test'")
        
except Exception as e:
    print(f"Error: {e}")
