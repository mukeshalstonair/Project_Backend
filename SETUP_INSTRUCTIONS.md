# PHP Backend Setup Instructions

## Prerequisites
1. XAMPP must be running (Apache and MySQL)

## Database Setup
1. Open phpMyAdmin (http://localhost/phpmyadmin)
2. Import or run the SQL from `backend/create_staff_table.sql`
3. This creates the database and inserts the staff credentials

## Staff Login Credentials
- **Email**: staff@ngoindia.org  
- **Password**: Ngoindia123@

## Files Created
- `backend/config.php` - Database connection
- `backend/login.php` - Authentication endpoint
- `backend/create_staff_table.sql` - Database setup

## How to Test
1. Start XAMPP (Apache + MySQL)
2. Run your frontend: `npm run dev`
3. Login with the staff credentials
4. Invalid credentials will show red error message