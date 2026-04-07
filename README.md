# 🎓 Tutor Sphere - Setup & Installation Guide

## ✅ Project Complete Overview

**Tutor Sphere** is a fully-functional online tutor booking platform with modern UI/UX, built with:
- **Frontend**: HTML5, CSS3, JavaScript (Fetch API)
- **Backend**: PHP, MySQL
- **Design**: Modern gradients, glassmorphism, responsive layout

---

## 📁 Project Structure

```
TutorBooking/
├── frontend/
│   ├── index.html                    (Landing page)
│   ├── landing.html                  (Hero + Features)
│   ├── signup.html                   (Registration with role selection)
│   ├── login.html                    (User login)
│   ├── student-dashboard.html        (Browse tutors, view bookings)
│   ├── tutor-dashboard.html          (Manage profile, availability, earnings)
│   ├── tutor-profile.html            (Public tutor profile view)
│   ├── logout.php                    (Logout endpoint)
│   ├── css/
│   │   └── style.css                 (1700+ lines of modern styling)
│   └── js/
│       ├── api.js                    (API wrapper & helper functions)
│       ├── auth.js                   (Login/Signup logic)
│       ├── dashboard.js              (Student dashboard functionality)
│       ├── tutor-dashboard.js        (Tutor dashboard functionality)
│       ├── tutor-profile.js          (Tutor profile page logic)
│       └── ui.js                     (Common UI utilities)
├── backend/
│   ├── config/
│   │   └── db.php                    (MySQL connection & initialization)
│   ├── sql/
│   │   └── schema.sql                (Database schema with 9 tables)
│   └── api/
│       ├── auth.php                  (Register, Login, Logout, Get User)
│       ├── tutors.php                (List tutors, Get profile, Update profile)
│       ├── bookings.php              (Create, Get, Update bookings)
│       ├── availability.php          (Set & Get tutor availability)
│       └── reviews.php               (Create & Get reviews)
└── README.md                         (This file)
```

---

## 🚀 Setup Instructions

### 1. Prerequisites
- **XAMPP** (or similar) installed and running
- **PHP 7.4+** with MySQL support
- **MySQL 5.7+**

### 2. Installation Steps

#### Step 1: Start XAMPP Services
```bash
1. Open XAMPP Control Panel
2. Start Apache
3. Start MySQL
```

#### Step 2: Place Project in htdocs
```bash
Copy TutorBooking folder to: C:\xampp\htdocs\
```

#### Step 3: Create Database
```bash
1. Open phpMyAdmin: http://localhost/phpmyadmin
2. Go to "SQL" tab and paste contents of backend/sql/schema.sql
3. Click "Go" to execute
4. Or run: mysql -u root < backend/sql/schema.sql
```

#### Step 4: Configure PHP API Base URL
Edit `frontend/js/api.js` and update API_BASE if needed:
```javascript
const API_BASE = 'http://localhost/TutorBooking/backend/api/';
```

#### Step 5: Access Application
Open your browser and go to:
```
http://localhost/TutorBooking/frontend/landing.html
```

---

## 📋 Features Implemented

### ✅ Authentication
- [x] User Registration (Student/Tutor role selection)
- [x] Login with session handling
- [x] Logout functionality
- [x] Password hashing with bcrypt
- [x] Current user endpoint

### ✅ Student Features
- [x] Browse all tutors
- [x] Search by name
- [x] Filter by subject, price, rating
- [x] View tutor profiles
- [x] Book tutoring sessions
- [x] View booking history
- [x] Leave reviews (UI ready)
- [x] Dashboard with sidebar navigation

### ✅ Tutor Features
- [x] Create and edit profile
- [x] Add/manage subjects
- [x] Set hourly rate
- [x] Manage availability (7-day schedule)
- [x] View pending booking requests
- [x] Accept/reject bookings
- [x] View earnings (monthly + total)
- [x] Track completed sessions
- [x] Dashboard with comprehensive stats

### ✅ Booking System
- [x] Create bookings with date & time
- [x] Booking status tracking (pending, accepted, completed)
- [x] Automatic price calculation
- [x] Booking notes/requirements

### ✅ Additional Features
- [x] Ratings & reviews system
- [x] Tutor rating calculation
- [x] Modern, responsive UI
- [x] Smooth animations & transitions
- [x] Glassmorphism card design
- [x] Gradient buttons (orange→pink)
- [x] Mobile-friendly layout
- [x] Dark-aware color palette

### ✅ UI Pages
- [x] Landing page with hero section
- [x] Signup page with role selection
- [x] Login page
- [x] Student dashboard
- [x] Tutor dashboard
- [x] Tutor profile public page
- [x] Footer with links

---

## 🧪 Testing the Application

### Test Flow 1: Student Path
```
1. Go to http://localhost/TutorBooking/frontend/landing.html
2. Click "Get Started" → Select "Student"
3. Register as a student
4. Login with credentials
5. Browse tutors on dashboard
6. Click "View Profile" on a tutor
7. Click "Book" and schedule a session
8. View booking in "My Bookings" section
```

### Test Flow 2: Tutor Path
```
1. Go to landing page
2. Click "Get Started" → Select "Tutor"
3. Register with at least one subject
4. Login as tutor
5. Go to "Availability" → Set working hours
6. View "Booking Requests" when students book
7. Accept/Reject requests
8. Check "Earnings" for session revenue
```

### Test Flow 3: Search & Filter
```
1. On Student Dashboard → Browse Tutors
2. Use search box to find by name
3. Filter by subject, price range, rating
4. Verify results update in real-time
```

---

## 🗄️ Database Schema

### Users Table
```sql
- id (PK)
- email (UNIQUE)
- password (hashed)
- first_name
- last_name
- role (student/tutor)
- created_at
```

### Tutor Profiles
```sql
- id (PK)
- user_id (FK → users)
- bio
- hourly_rate
- rating
- review_count
```

### Subjects & Tutor_Subjects
```sql
- 10 pre-loaded subjects
- Many-to-many relationship
```

### Bookings
```sql
- id (PK)
- student_id (FK)
- tutor_id (FK)
- scheduled_date
- scheduled_time
- price (calculated)
- status (pending/accepted/rejected/completed)
```

### Reviews
```sql
- id (PK)
- booking_id (FK)
- rating (1-5)
- review_text
- Auto-updates tutor average rating
```

### Availability
```sql
- day_of_week (0=Sunday, 6=Saturday)
- start_time, end_time
```

---

## 🎨 Design System

### Colors
- **Primary**: #FF6B35 → #E63E7B (orange to pink gradient)
- **Secondary**: #6366F1 (purple)
- **Background**: #F8F9FA (light cream)
- **Text**: #2D3748 (dark) / #FFFFFF (light)
- **Accent**: #FF6B35

### Components
- **Buttons**: Gradient primary (orange→pink), solid secondary
- **Cards**: Glassmorphism with backdrop blur
- **Forms**: Clean, spacious layout
- **Navigation**: Fixed top navbar with responsive burger menu

### Animations
- Smooth fade-in on page load
- Floating cards in hero section (6-8s loop)
- Slide-in on scroll
- Hover transforms on interactive elements

---

## 📝 API Endpoints

### Authentication
- `POST /api/auth.php?action=register` - Create account
- `POST /api/auth.php?action=login` - Login
- `POST /api/auth.php?action=logout` - Logout
- `GET /api/auth.php?action=user` - Get current user

### Tutors
- `GET /api/tutors.php` - List all tutors (with filters)
- `GET /api/tutors.php?action=profile&id=X` - Get tutor profile
- `POST /api/tutors.php?action=update` - Update tutor profile

### Bookings
- `POST /api/bookings.php?action=create` - Create booking
- `GET /api/bookings.php` - Get bookings (student_id or tutor_id)
- `POST /api/bookings.php?action=update` - Update booking status

### Availability
- `POST /api/availability.php?action=set` - Set availability
- `GET /api/availability.php?tutor_id=X` - Get tutor availability

### Reviews
- `POST /api/reviews.php?action=create` - Create review
- `GET /api/reviews.php?tutor_id=X` - Get tutor reviews

---

## 🔐 Security Features

- ✅ Password hashing with bcrypt
- ✅ PHP sessions for auth
- ✅ Prepared statements (SQL injection protection)
- ✅ CORS headers configured
- ✅ User authorization checks
- ✅ Data validation on backend

---

## 🐛 Common Issues & Solutions

### Issue: "Page not found" when accessing landing.html
**Solution**: Ensure XAMPP Apache is running and project is in correct htdocs path

### Issue: Database connection error
**Solution**: 
1. Ensure MySQL is running in XAMPP
2. Verify schema.sql was executed
3. Check db.php credentials (default: root, no password)

### Issue: API returns 404
**Solution**: Verify API_BASE URL in js/api.js matches your project path

### Issue: CORS errors in browser console
**Solution**: The API endpoints already have CORS headers configured

---

## 📱 Responsive Breakpoints

- **Desktop**: 1920px+
- **Tablet**: 768px - 1024px
- **Mobile**: Below 768px (480px minimum)

All pages are fully responsive and tested on various devices.

---

## 🚀 Future Enhancements

- [ ] Real-time chat system with WebSockets
- [ ] Video call integration (Zoom API)
- [ ] Payment gateway integration (Stripe/PayPal)
- [ ] Email notifications
- [ ] Push notifications
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Dark mode toggle
- [ ] Multi-language support
- [ ] Advanced search with AI recommendations

---

## 📞 Support

For issues or questions, check:
1. Database is initialized correctly
2. XAMPP services are running
3. File paths match your system
4. Browser console for JavaScript errors
5. PHP error logs in XAMPP

---

## 📄 License

This project is open-source and free to use.

---

**Built with ❤️ using HTML5, CSS3, JavaScript, PHP & MySQL**
