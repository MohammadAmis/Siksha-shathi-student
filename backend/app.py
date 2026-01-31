from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
import os
from groq import Groq
from pymongo import MongoClient
import json
import re
import requests
from werkzeug.security import generate_password_hash, check_password_hash

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configure Groq
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
client = Groq(api_key=GROQ_API_KEY)
MODEL = "llama-3.3-70b-versatile"

# Configure MongoDB
import certifi

# Configure MongoDB
MONGO_URI = os.getenv("MONGO_URI")
db = None

try:
    client_mongo = MongoClient(MONGO_URI, tlsCAFile=certifi.where(), tlsAllowInvalidCertificates=True)
    db = client_mongo.shiksha_saathi
    print("Connected to MongoDB")
except Exception as e:
    print(f"Error connecting to MongoDB: {e}")

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "message": "Backend is running with Groq"})

@app.route('/api/heygen-token', methods=['POST'])
def get_heygen_token():
    try:
        url = "https://api.heygen.com/v1/streaming.create_token"
        headers = {
            "x-api-key": os.getenv("HEYGEN_API_KEY")
        }
        
        response = requests.post(url, headers=headers)
        
        if response.status_code != 200:
            print(f"HeyGen Token Error: {response.status_code} - {response.text}")
            return jsonify({"error": "Failed to generate token", "details": response.text}), response.status_code
            
        return jsonify(response.json())
    except Exception as e:
        print(f"Error generating HeyGen token: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/heygen-speak', methods=['POST'])
def heygen_speak():
    try:
        data = request.json
        text = data.get('text')
        session_id = data.get('session_id')
        
        if not text or not session_id:
            return jsonify({"error": "Missing text or session_id"}), 400

        url = "https://api.heygen.com/v1/streaming.task"
        headers = {
            "x-api-key": os.getenv("HEYGEN_API_KEY"),
            "Content-Type": "application/json"
        }
        payload = {
            "session_id": session_id,
            "text": text,
            "task_type": "repeat"
        }
        
        response = requests.post(url, headers=headers, json=payload)
        
        if response.status_code != 200:
            return jsonify({"error": "Failed to send speak task", "details": response.text}), response.status_code
            
        return jsonify(response.json())
    except Exception as e:
        print(f"Error sending speak task: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/diagnose', methods=['POST'])
def generate_diagnostic():
    try:
        data = request.json
        topic = data.get('topic')
        level = data.get('level', 'intermediate')
        
        prompt = f"""
        Generate 5 multiple choice questions for the topic '{topic}' at a '{level}' level.
        Return the response strictly as valid JSON in the following format:
        [
            {{
                "id": "1",
                "question": "Question text here?",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "subject": "{topic}"
            }}
        ]
        Do not include markdown formatting like ```json ... ```. Just the raw JSON array.
        """
        
        completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful education assistant that outputs strictly valid JSON."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model=MODEL,
            temperature=0.7,
        )
        
        text = completion.choices[0].message.content.strip()
        
        # Cleanup potential markdown formatting using regex
        match = re.search(r'\[.*\]', text, re.DOTALL)
        if match:
            text = match.group()
            
        questions = json.loads(text)
        return jsonify(questions)
        
    except Exception as e:
        print(f"Error generating diagnostic: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/generate-lesson', methods=['POST'])
def generate_lesson():
    try:
        data = request.json
        topic = data.get('topic')
        
        prompt = f"""
        Create a short interactive lesson for '{topic}'.
        Return the response strictly as valid JSON array of step objects.
        There are two types of steps: 'explanation' and 'interaction'.
        
        Format example:
        [
            {{
                "type": "explanation",
                "title": "Concept Title",
                "content": "Detailed explanation text..."
            }},
            {{
                "type": "interaction",
                "question": "Practice question?",
                "options": ["A", "B", "C", "D"],
                "correct": "Correct Option Text",
                "hint": "Helpful hint"
            }}
        ]
        Do not include markdown formatting. Just the raw JSON.
        """
        
        completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful education assistant that outputs strictly valid JSON."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model=MODEL,
            temperature=0.7,
        )
        
        text = completion.choices[0].message.content.strip()
        
        # Cleanup potential markdown formatting using regex
        match = re.search(r'\[.*\]', text, re.DOTALL)
        if match:
            text = match.group()
            
        lesson_steps = json.loads(text)
        return jsonify(lesson_steps)
        
    except Exception as e:
        print(f"Error generating lesson: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/save-profile', methods=['POST'])
def save_profile():
    try:
        data = request.json
        user_id = data.get('userId')
        profile = data.get('profile')
        
        if not user_id or not profile:
            return jsonify({"error": "Missing userId or profile data"}), 400
            
        users_collection = db.users
        result = users_collection.update_one(
            {"userId": user_id},
            {"$set": {"profile": profile, "updatedAt": os.popen("date /t").read().strip() if os.name == 'nt' else "now"}}, # Simple timestamp
            upsert=True
        )
        
        return jsonify({"message": "Profile saved successfully", "userId": user_id})
    except Exception as e:
        print(f"Error saving profile: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/enroll', methods=['POST'])
def enroll_course():
    try:
        data = request.json
        user_id = data.get('userId')
        course_id = data.get('courseId')
        
        if not user_id or not course_id:
            return jsonify({"error": "Missing userId or courseId"}), 400
            
        users_collection = db.users
        
        # Add to enrolledCourses if not already present
        result = users_collection.update_one(
            {"userId": user_id},
            {
                "$addToSet": {"enrolledCourses": course_id},
                "$set": {"updatedAt": os.popen("date /t").read().strip() if os.name == 'nt' else "now"}
            }
        )
        
        if result.modified_count > 0:
            return jsonify({"message": "Successfully enrolled", "courseId": course_id})
        else:
            return jsonify({"message": "Already enrolled or user not found"}), 200
            
    except Exception as e:
        print(f"Error enrolling in course: {e}")
        return jsonify({"error": str(e)}), 500



@app.route('/api/register-anonymous', methods=['POST'])
def register_anonymous():
    try:
        data = request.json or {}
        grade = data.get('grade')
        board = data.get('board')
        state = data.get('state')

        # Generate random fun username
        adjectives = ["Cosmic", "Happy", "Curious", "Bright", "Swift", "Clever", "Brave", "Silent", "Wise"]
        nouns = ["Learner", "Explorer", "Scholar", "Student", "Thinker", "Solver", "Pioneer", "Voyager"]
        
        import random
        username = f"{random.choice(adjectives)} {random.choice(nouns)} {random.randint(100, 999)}"
        
        user_id = str(os.urandom(8).hex())
        
        new_user = {
            "userId": user_id,
            "name": username,
            "isAnonymous": True,
            "profile": {
                "grade": grade,
                "board": board,
                "state": state
            },
            "createdAt": os.popen("date /t").read().strip() if os.name == 'nt' else "now",
            "streak": 0,
            "badges": [],
            "stats": {
                "topics_mastered": 0,
                "questions_solved": 0,
                "study_minutes": 0
            }
        }
        
        db.users.insert_one(new_user)
        
        return jsonify({
            "message": "Anonymous account created", 
            "userId": user_id, 
            "name": username,
            "isAnonymous": True,
            "profile": new_user['profile']
        })
    except Exception as e:
        print(f"Error creating anonymous account: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.json
        email = data.get('email')
        password = data.get('password')
        real_name = data.get('name')
        grade = data.get('grade')
        board = data.get('board')
        state = data.get('state')
        
        if not email or not password or not real_name:
            return jsonify({"error": "Missing required fields"}), 400
            
        users_collection = db.users
        
        if users_collection.find_one({"email": email}):
            return jsonify({"error": "User already exists"}), 409
            
        hashed_password = generate_password_hash(password)
        
        user_id = str(os.urandom(8).hex()) # Generate a random userId

        # Generate Pseudonym
        adjectives = ["Cosmic", "Happy", "Curious", "Bright", "Swift", "Clever", "Brave", "Silent", "Wise"]
        nouns = ["Learner", "Explorer", "Scholar", "Student", "Thinker", "Solver", "Pioneer", "Voyager"]
        import random
        public_name = f"{random.choice(adjectives)} {random.choice(nouns)} {random.randint(100, 999)}"
        
        new_user = {
            "userId": user_id,
            "email": email,
            "name": public_name,     # Public Display Name
            "realName": real_name,   # Private Real Name
            "password": hashed_password,
            "profile": {
                "grade": grade,
                "board": board,
                "state": state
            },
            "createdAt": os.popen("date /t").read().strip() if os.name == 'nt' else "now",
            "streak": 0,
            "badges": [],
            "stats": {
                "topics_mastered": 0,
                "questions_solved": 0,
                "study_minutes": 0
            }
        }
        
        users_collection.insert_one(new_user)
        
        return jsonify({
            "message": "User registered successfully", 
            "userId": user_id, 
            "name": public_name,
            "profile": new_user['profile']
        })
    except Exception as e:
        print(f"Error registering user: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.json
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({"error": "Missing email or password"}), 400
            
        users_collection = db.users
        user = users_collection.find_one({"email": email})
        
        if not user or not check_password_hash(user['password'], password):
            return jsonify({"error": "Invalid email or password"}), 401
            
        return jsonify({
            "message": "Login successful",
            "userId": user['userId'],
            "name": user['name'],
            "profile": user.get('profile'),
            "stats": user.get('stats', {}),
            "streak": user.get('streak', 0),
            "badges": user.get('badges', [])
        })
    except Exception as e:
        print(f"Error logging in: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/ask-tutor', methods=['POST'])
def ask_tutor():
    try:
        data = request.json
        query = data.get('query')
        history = data.get('history', [])
        
        # Super-Personalization Params
        grade = data.get('grade', 'Class 10')
        board = data.get('board', 'CBSE')
        language = data.get('language', 'English') 
        style = data.get('style', 'Analogy-based') 

        if not query:
            return jsonify({"error": "Missing query"}), 400
            
        system_prompt = f"""You are a friendly, encouraging AI Tutor for a {grade} student studying the {board} curriculum.
        
        **Your Personality & Constraints:**
        1. **Language**: Answer strictly in {language}. (If Hinglish: use simple English mixed with common Hindi words).
        2. **Teaching Style**: {style}. 
        3. **Level**: Keep explanations suitable for a {grade} student.
        4. **Length**: Keep it SHORT (1-2 conversational sentences).
        5. **Format**: Plain text only. No markdown.
        """
        
        messages = [{"role": "system", "content": system_prompt}]
        
        for msg in history[-2:]:
            messages.append(msg)
            
        messages.append({"role": "user", "content": query})
        
        completion = client.chat.completions.create(
            messages=messages,
            model=MODEL,
            temperature=0.7,
            max_tokens=150
        )
        
        answer = completion.choices[0].message.content.strip()
        return jsonify({"answer": answer})
        
    except Exception as e:
        print(f"Error in ask-tutor: {e}")
        return jsonify({"error": str(e)}), 500

from bson import json_util

@app.route('/api/courses', methods=['GET'])
def get_courses():
    try:
        db = client_mongo['test']
        # Fetch all fields but handle serialization
        courses = list(db.courses.find({}))
        
        # Serialize BSON types (ObjectId, datetime) to JSON-safe format
        return json.loads(json_util.dumps(courses))
    except Exception as e:
        print(f"Error fetching courses: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/course/<course_id>', methods=['GET'])
def get_course_details(course_id):
    try:
        from bson import ObjectId
        db = client_mongo['test']
        course = db.courses.find_one({"_id": ObjectId(course_id)})
        
        if not course:
            return jsonify({"error": "Course not found"}), 404
            
        return json.loads(json_util.dumps(course))
    except Exception as e:
        print(f"Error fetching course details: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/progress/update', methods=['POST'])
def update_progress():
    try:
        from bson import ObjectId
        data = request.json
        course_id = data.get('courseId')
        moduleId = data.get('moduleId')
        # status = data.get('status') # 'completed'
        
        db = client_mongo['test']
        
        # 1. Mark current module as completed
        db.courses.update_one(
            {"_id": ObjectId(course_id), "modules._id": ObjectId(module_id)},
            {"$set": {"modules.$.isCompleted": True}}
        )
        
        # 2. Unlock the NEXT module
        course = test_db.courses.find_one({"_id": ObjectId(course_id)})
        modules = course.get('modules', [])
        
        current_index = next((i for i, m in enumerate(modules) if str(m['_id']) == module_id), -1)
        
        if current_index != -1 and current_index + 1 < len(modules):
            next_module_id = modules[current_index + 1]['_id']
            test_db.courses.update_one(
                {"_id": ObjectId(course_id), "modules._id": next_module_id},
                {"$set": {"modules.$.isLocked": False}}
            )
            return jsonify({"message": "Progress saved & Next module unlocked", "nextModuleId": str(next_module_id)})
            
        return jsonify({"message": "Course Completed!"})

    except Exception as e:
        print(f"Error updating progress: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/viva/generate', methods=['POST'])
def generate_viva_question():
    try:
        data = request.json
        context = data.get('context', '')
        
        prompt = f"""
        Generate ONE tough but fair conceptual question based on this lesson content: "{context[:500]}..."
        It should require understanding, not just recall.
        Return strictly valid JSON:
        {{
            "question": "The actual question text?"
        }}
        """
        
        completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": "You are a strict examiner. Output valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            model=MODEL,
            temperature=0.7,
        )
        
        text = completion.choices[0].message.content.strip()
        match = re.search(r'\{.*\}', text, re.DOTALL)
        if match: text = match.group()
        
        return jsonify(json.loads(text))
    except Exception as e:
        print(f"Viva Gen Error: {e}")
        return jsonify({"question": "What is the core concept of this lesson?"})

@app.route('/api/viva/verify', methods=['POST'])
def verify_viva_answer():
    try:
        data = request.json
        question = data.get('question')
        answer = data.get('answer')
        context = data.get('context', '')
        
        prompt = f"""
        Question: "{question}"
        Context: "{context[:500]}..."
        Student Answer: "{answer}"
        
        Is the answer conceptually correct?
        Return strictly valid JSON:
        {{
            "passed": true/false,
            "feedback": "Short constructive feedback (max 15 words)."
        }}
        """
        
        completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": "You are a fair teacher. Output valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            model=MODEL,
            temperature=0.2, # Lower temp for consistent grading
        )
        
        text = completion.choices[0].message.content.strip()
        match = re.search(r'\{.*\}', text, re.DOTALL)
        if match: text = match.group()
        
        result = json.loads(text)
        
        # If passed, we can optionally mark progress here too, but frontend handles the flow
        return jsonify(result)
        
    except Exception as e:
        print(f"Viva Verify Error: {e}")
        return jsonify({"passed": False, "feedback": "Error verifying answer. Please try again."})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
