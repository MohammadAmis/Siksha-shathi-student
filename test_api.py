import requests
try:
    print("Testing /api/courses...")
    r = requests.get("http://127.0.0.1:5000/api/courses")
    print(f"Status: {r.status_code}")
    if r.status_code == 200:
        data = r.json()
        print(f"Count: {len(data)}")
        if len(data) > 0:
            print("Sample:", data[0])
    else:
        print("Error:", r.text)
except Exception as e:
    print(f"Request failed: {e}")
