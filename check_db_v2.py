import os
from pymongo import MongoClient
import certifi
from dotenv import load_dotenv

load_dotenv()
print("Starting connection...")
uri = os.getenv("MONGO_URI")

try:
    client = MongoClient(uri, tlsCAFile=certifi.where(), tlsAllowInvalidCertificates=True, serverSelectionTimeoutMS=5000)
    print("Client created.")
    
    # List DBs
    dbs = client.list_database_names()
    print(f"Databases: {dbs}")
    
    # Check 'test' specifically
    if 'test' in dbs:
        print("Checking 'test' DB...")
        cols = client.test.list_collection_names()
        print(f"Collections in test: {cols}")
        if 'courses' in cols:
            count = client.test.courses.count_documents({})
            print(f"Found {count} courses in test.courses")
            print("Sample:", client.test.courses.find_one())
            
    # Check 'shiksha_saathi' specifically
    if 'shiksha_saathi' in dbs:
        print("Checking 'shiksha_saathi' DB...")
        cols = client.shiksha_saathi.list_collection_names()
        print(f"Collections in shiksha_saathi: {cols}")
        if 'courses' in cols:
            print("Found 'courses' in shiksha_saathi")

except Exception as e:
    print(f"Connection failed: {e}")
