import requests
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("HEYGEN_API_KEY")

def try_endpoint(url):
    print(f"Trying {url}...")
    headers = {
        "x-api-key": api_key,
        "content-type": "application/json"
    }
    try:
        response = requests.get(url, headers=headers)
        if response.status_code == 200:
            print("SUCCESS")
            data = response.json()
            # Print first 5 avatars
            if 'data' in data:
                avatars = data['data'].get('avatars', [])
                if not avatars and isinstance(data['data'], list):
                    avatars = data['data']
                
                print(f"Found {len(avatars)} avatars.")
                for av in avatars:
                    aid = av.get('avatar_id') or av.get('id')
                    name = av.get('name')
                    # Search for known public streaming avatars
                    if 'silas' in str(aid).lower() or 'josh' in str(aid).lower() or 'anna' in str(aid).lower():
                        print(f"MATCH: ID: {aid}, Name: {name}")
                    # Also print first 5
                    if avatars.index(av) < 5:
                        print(f"ID: {aid}, Name: {name}")
            else:
                print(data)
        else:
            print(f"Failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"Error: {e}")

# Try standard avatar list
try_endpoint("https://api.heygen.com/v2/avatars")
# Try streaming specific if exists (often not documented publicly distinct from v2)
