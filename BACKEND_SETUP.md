# Backend Setup Instructions

## Staff Login Credentials
- **Email**: staff@ngoindia.org
- **Password**: Ngoindia123@

## How to Start the Backend

1. **Start the Django Backend Server**:
   - Double-click `start-backend.bat` OR
   - Open terminal in project directory and run:
     ```
     cd backend
     python manage.py runserver 8000
     ```

2. **Start the Frontend**:
   - Open another terminal and run:
     ```
     npm run dev
     ```

## Features
- Staff credentials are stored securely in SQLite database
- Password is hashed using Django's built-in password hashing
- Only the specified email/password combination allows access
- Invalid credentials show error message in red
- CORS enabled for frontend-backend communication

## Database
- The staff user is automatically created when you run migrations
- Database file: `backend/db.sqlite3`
- Staff credentials are stored in the `authentication_staffuser` table