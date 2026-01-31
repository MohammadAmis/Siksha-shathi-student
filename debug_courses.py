import os
from pymongo import MongoClient
import certifi
from dotenv import load_dotenv
import json

# Hardcoded for debugging to bypass dotenv issues
uri = "mongodb+srv://msaliquekhan:tIHK2KzbkTAhh41b@cluster0.xgu4a19.mongodb.net/?retryWrites=true&w=majority"


try:
    client = MongoClient(uri, tlsCAFile=certifi.where(), tlsAllowInvalidCertificates=True)
    
    # Check 'test' DB
    print(f"Databases: {client.list_database_names()}")
    
    if 'test' in client.list_database_names():
        db = client.test
        print(f"Collections in 'test': {db.list_collection_names()}")
        
        count = db.courses.count_documents({})
        print(f"Count in 'courses': {count}")
        
        if count > 0:
            doc = db.courses.find_one({}, {'_id': 0})
            print(f"Sample Document: {doc}")
        else:
            print("Collection is empty!")
            # Optional: Insert dummy if empty to test
            # db.courses.insert_one({"title": "MongoDB Physics", "subject": "Physics"})
            # print("Inserted 1 sample doc")
    else:
        print("'test' database does NOT exist.")

except Exception as e:
    print(f"Error: {e}")
