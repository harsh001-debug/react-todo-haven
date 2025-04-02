
from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import uuid
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# In a real app, you would use a database. For simplicity, we'll use JSON files.
USERS_FILE = "users.json"
TODOS_FILE_TEMPLATE = "todos_{}.json"

# Initialize data files if they don't exist
def init_data_files():
    if not os.path.exists(USERS_FILE):
        with open(USERS_FILE, "w") as f:
            json.dump([], f)

# Helper functions
def get_users():
    with open(USERS_FILE, "r") as f:
        return json.load(f)

def save_users(users):
    with open(USERS_FILE, "w") as f:
        json.dump(users, f)

def get_todos(user_id):
    todos_file = TODOS_FILE_TEMPLATE.format(user_id)
    if not os.path.exists(todos_file):
        return []
    with open(todos_file, "r") as f:
        return json.load(f)

def save_todos(user_id, todos):
    todos_file = TODOS_FILE_TEMPLATE.format(user_id)
    with open(todos_file, "w") as f:
        json.dump(todos, f)

# Initialize data
init_data_files()

# Routes
@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    users = get_users()
    
    # Check if email already exists
    if any(user['email'] == data['email'] for user in users):
        return jsonify({"success": False, "message": "Email already registered"}), 400
    
    # Create new user
    user_id = str(uuid.uuid4())
    new_user = {
        "id": user_id,
        "username": data['username'],
        "email": data['email'],
        "password": generate_password_hash(data['password'])
    }
    
    users.append(new_user)
    save_users(users)
    
    # Create default todos for new user
    default_todos = [
        {
            "id": str(uuid.uuid4()),
            "text": "Complete project proposal",
            "completed": False,
            "createdAt": datetime.now().isoformat(),
            "priority": "high",
            "category": "Work"
        },
        {
            "id": str(uuid.uuid4()),
            "text": "Buy groceries",
            "completed": True,
            "createdAt": datetime.now().isoformat(),
            "priority": "medium",
            "category": "Personal"
        },
        {
            "id": str(uuid.uuid4()),
            "text": "Go for a run",
            "completed": False,
            "createdAt": datetime.now().isoformat(),
            "priority": "low",
            "category": "Health"
        }
    ]
    save_todos(user_id, default_todos)
    
    # Return user info without password
    return jsonify({
        "success": True,
        "user": {
            "id": new_user["id"],
            "username": new_user["username"],
            "email": new_user["email"]
        }
    })

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    users = get_users()
    
    # Find user by email
    user = next((user for user in users if user['email'] == data['email']), None)
    
    if not user or not check_password_hash(user['password'], data['password']):
        return jsonify({"success": False, "message": "Invalid credentials"}), 401
    
    # Return user info without password
    return jsonify({
        "success": True,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"]
        }
    })

@app.route('/api/todos', methods=['GET'])
def get_user_todos():
    user_id = request.args.get('userId')
    if not user_id:
        return jsonify({"success": False, "message": "User ID is required"}), 400
    
    todos = get_todos(user_id)
    return jsonify({"success": True, "todos": todos})

@app.route('/api/todos', methods=['POST'])
def add_todo():
    data = request.json
    user_id = data.get('userId')
    if not user_id:
        return jsonify({"success": False, "message": "User ID is required"}), 400
    
    todos = get_todos(user_id)
    
    new_todo = {
        "id": str(uuid.uuid4()),
        "text": data['text'],
        "completed": False,
        "createdAt": datetime.now().isoformat(),
        "priority": data['priority'],
        "category": data.get('category')
    }
    
    todos.insert(0, new_todo)  # Add to beginning of list
    save_todos(user_id, todos)
    
    return jsonify({"success": True, "todo": new_todo})

@app.route('/api/todos/<todo_id>', methods=['PUT'])
def update_todo(todo_id):
    data = request.json
    user_id = data.get('userId')
    if not user_id:
        return jsonify({"success": False, "message": "User ID is required"}), 400
    
    todos = get_todos(user_id)
    
    for todo in todos:
        if todo['id'] == todo_id:
            if 'text' in data:
                todo['text'] = data['text']
            if 'completed' in data:
                todo['completed'] = data['completed']
            if 'priority' in data:
                todo['priority'] = data['priority']
            if 'category' in data:
                todo['category'] = data['category']
            
            save_todos(user_id, todos)
            return jsonify({"success": True, "todo": todo})
    
    return jsonify({"success": False, "message": "Todo not found"}), 404

@app.route('/api/todos/<todo_id>', methods=['DELETE'])
def delete_todo(todo_id):
    user_id = request.args.get('userId')
    if not user_id:
        return jsonify({"success": False, "message": "User ID is required"}), 400
    
    todos = get_todos(user_id)
    
    todos = [todo for todo in todos if todo['id'] != todo_id]
    save_todos(user_id, todos)
    
    return jsonify({"success": True})

if __name__ == '__main__':
    app.run(debug=True)
