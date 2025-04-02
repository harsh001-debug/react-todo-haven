
# TodoHaven

A full-stack Todo application built with React, TypeScript, and Flask.

## Frontend Features
- User authentication
- Todo management with categories and priorities
- Task filtering and searching
- Responsive design with Tailwind CSS
- Advanced UI components with Shadcn UI

## Backend Features
- RESTful API built with Flask
- User authentication
- Todo CRUD operations
- Data persistence (JSON file-based for simplicity)

## Getting Started

### Prerequisites
- Node.js
- Python 3.6+
- npm or yarn

### Running the Frontend
1. Install dependencies:
```
npm install
```

2. Start the development server:
```
npm run dev
```

The frontend will be available at http://localhost:5173

### Running the Backend
1. Navigate to the server directory:
```
cd server
```

2. Create a virtual environment (optional but recommended):
```
python -m venv venv
```

3. Activate the virtual environment:
- On Windows:
  ```
  venv\Scripts\activate
  ```
- On macOS/Linux:
  ```
  source venv/bin/activate
  ```

4. Install dependencies:
```
pip install -r requirements.txt
```

5. Start the Flask server:
```
python app.py
```

The backend API will be available at http://localhost:5000

## API Endpoints

### Authentication
- POST /api/auth/register - Register a new user
- POST /api/auth/login - Login existing user

### Todo Management
- GET /api/todos - Get all todos for a user
- POST /api/todos - Create a new todo
- PUT /api/todos/:id - Update a todo
- DELETE /api/todos/:id - Delete a todo
