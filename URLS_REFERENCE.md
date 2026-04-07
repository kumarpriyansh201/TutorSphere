🌐 TUTOR SPHERE - COMPLETE URLs & ENDPOINTS REFERENCE
=====================================================

🖥️ APPLICATION URLs
===================

ROOT ACCESS
│
├─ http://localhost/TutorBooking/
│  └─ Redirects to landing page (index.html)
│
├─ http://localhost/TutorBooking/index.html
│  └─ Root redirect file

PAGES
│
├─ LANDING PAGE
│  └─ http://localhost/TutorBooking/frontend/landing.html
│     • Hero section with gradient background
│     • Features showcase (6 feature cards)
│     • How it works (4-step process)
│     • Statistics section
│     • Call-to-action buttons
│     • Responsive navbar & footer
│
├─ AUTHENTICATION PAGES
│  │
│  ├─ Sign Up Page
│  │  └─ http://localhost/TutorBooking/frontend/signup.html
│  │     • Role selection (Student/Tutor)
│  │     • Multi-step form
│  │     • Subject selection for tutors
│  │     • Form validation
│  │     • Success confirmation
│  │
│  └─ Login Page
│     └─ http://localhost/TutorBooking/frontend/login.html
│        • Email & password login
│        • Remember me option
│        • Error messages
│        • Forgot password link
│
├─ DASHBOARD PAGES
│  │
│  ├─ Student Dashboard
│  │  └─ http://localhost/TutorBooking/frontend/student-dashboard.html
│  │     • Browse tutors section
│  │     • Search & filter functionality
│  │     • My bookings section
│  │     • Profile management
│  │     • Booking modal
│  │     • Sidebar navigation
│  │
│  └─ Tutor Dashboard
│     └─ http://localhost/TutorBooking/frontend/tutor-dashboard.html
│        • Overview stats dashboard
│        • My profile section
│        • Availability scheduler
│        • Booking requests
│        • Earnings tracker
│        • Quick action buttons
│
├─ PROFILE PAGE
│  └─ http://localhost/TutorBooking/frontend/tutor-profile.html?id=X
│     • Public tutor profile
│     • About & subjects
│     • Availability display
│     • Reviews section
│     • Booking modal
│
└─ LOGOUT
   └─ http://localhost/TutorBooking/frontend/logout.php
      • Destroys session
      • Redirects to landing page

⚙️ PHP API ENDPOINTS
====================

BASE URL: http://localhost/TutorBooking/backend/api/

AUTHENTICATION (auth.php)
│
├─ POST /auth.php?action=register
│  ├─ Purpose: User registration
│  ├─ Parameters:
│  │  ├─ email (string, required)
│  │  ├─ password (string, required, min 8 chars)
│  │  ├─ firstName (string, required)
│  │  ├─ lastName (string, optional)
│  │  ├─ role (string, required: 'student' or 'tutor')
│  │  ├─ bio (string, optional, tutor only)
│  │  ├─ hourlyRate (number, optional, tutor only)
│  │  └─ subjects (array, optional, tutor only)
│  └─ Returns: {success, message, data: {user_id}}
│
├─ POST /auth.php?action=login
│  ├─ Purpose: User login
│  ├─ Parameters:
│  │  ├─ email (string, required)
│  │  └─ password (string, required)
│  └─ Returns: {success, message, data: {user_id, role, ...}}
│
├─ POST /auth.php?action=logout
│  ├─ Purpose: User logout
│  └─ Returns: {success, message}
│
└─ GET /auth.php?action=user
   ├─ Purpose: Get current logged-in user
   └─ Returns: {success, message, data: {user details}}

TUTORS (tutors.php)
│
├─ GET /tutors.php
│  ├─ Purpose: List all tutors with filters
│  ├─ Query Parameters:
│  │  ├─ search (optional: search by name/bio)
│  │  ├─ subject (optional: filter by subject ID)
│  │  ├─ price_range (optional: price range)
│  │  └─ min_rating (optional: minimum rating)
│  └─ Returns: {success, message, data: [tutors]}
│
├─ GET /tutors.php?action=profile&id=X
│  ├─ Purpose: Get specific tutor profile
│  ├─ Query Parameters:
│  │  └─ id (required: tutor ID)
│  └─ Returns: {success, message, data: {tutor details}}
│
└─ POST /tutors.php?action=update
   ├─ Purpose: Update tutor profile
   ├─ Body Parameters:
   │  ├─ first_name (optional)
   │  ├─ last_name (optional)
   │  ├─ bio (optional)
   │  ├─ hourly_rate (optional)
   │  └─ subjects (array, optional)
   └─ Returns: {success, message}

BOOKINGS (bookings.php)
│
├─ POST /bookings.php?action=create
│  ├─ Purpose: Create new booking
│  ├─ Body Parameters:
│  │  ├─ student_id (required)
│  │  ├─ tutor_id (required)
│  │  ├─ scheduled_date (required: YYYY-MM-DD)
│  │  ├─ scheduled_time (required: HH:MM)
│  │  ├─ duration (required: hours)
│  │  └─ notes (optional)
│  └─ Returns: {success, message, data: {booking_id}}
│
├─ GET /bookings.php
│  ├─ Purpose: Get bookings
│  ├─ Query Parameters:
│  │  ├─ student_id (optional: filter by student)
│  │  ├─ tutor_id (optional: filter by tutor)
│  │  └─ status (optional: pending/accepted/completed/rejected)
│  └─ Returns: {success, message, data: [bookings]}
│
└─ POST /bookings.php?action=update
   ├─ Purpose: Update booking status
   ├─ Body Parameters:
   │  ├─ id (required: booking ID)
   │  └─ status (required: new status)
   └─ Returns: {success, message}

AVAILABILITY (availability.php)
│
├─ POST /availability.php?action=set
│  ├─ Purpose: Set tutor availability
│  ├─ Body Parameters:
│  │  └─ [array of slots]
│  │     ├─ day_of_week (0-6, where 0=Sunday)
│  │     ├─ start_time (HH:MM)
│  │     └─ end_time (HH:MM)
│  └─ Returns: {success, message}
│
└─ GET /availability.php?tutor_id=X
   ├─ Purpose: Get tutor availability
   ├─ Query Parameters:
   │  └─ tutor_id (required)
   └─ Returns: {success, message, data: [availability slots]}

REVIEWS (reviews.php)
│
├─ POST /reviews.php?action=create
│  ├─ Purpose: Create review for completed booking
│  ├─ Body Parameters:
│  │  ├─ booking_id (required)
│  │  ├─ rating (required: 1-5)
│  │  └─ review_text (required)
│  └─ Returns: {success, message, data: {review_id}}
│
└─ GET /reviews.php?tutor_id=X
   ├─ Purpose: Get reviews for tutor
   ├─ Query Parameters:
   │  └─ tutor_id (required)
   └─ Returns: {success, message, data: [reviews]}

🗄️ DATABASE URLs
================

PHPMYADMIN
│
├─ http://localhost/phpmyadmin
│  └─ Database management interface
│
├─ http://localhost/phpmyadmin/db_structure.php?db=tutor_sphere
│  └─ Database structure viewer
│
└─ http://localhost/phpmyadmin/sql.php?db=tutor_sphere
   └─ SQL query interface

DATABASE DETAILS
│
├─ Database Name: tutor_sphere
├─ Connection: localhost:3306
├─ User: root
├─ Password: (empty - default XAMPP)
│
├─ Tables:
│  ├─ users
│  ├─ tutor_profiles
│  ├─ subjects
│  ├─ tutor_subjects
│  ├─ availability
│  ├─ bookings
│  ├─ reviews
│  ├─ notifications
│  └─ chat_messages

📚 DOCUMENTATION URLS (Local Files)
===================================

Project Root: C:\xampp\htdocs\TutorBooking\

START_HERE.md
└─ Welcome guide and quick overview

README.md
└─ Complete setup & features documentation

QUICKSTART.md
└─ 5-minute quick start guide

PROJECT_SUMMARY.md
└─ Complete project overview & details

ARCHITECTURE.md
└─ Technical architecture documentation

DELIVERY_CHECKLIST.md
└─ Complete delivery checklist

🛠️ DEVELOPMENT TOOLS
====================

XAMPP PANEL
│
└─ http://localhost/xampp/
   • Apache control
   • MySQL control
   • PHP info
   • Security settings

BROWSER DEVELOPER TOOLS
│
├─ Press: F12 or Ctrl+Shift+I (Windows)
│  └─ Console tab: View JavaScript errors
│  └─ Network tab: Monitor API calls
│  └─ Sources tab: Debug JavaScript
│
└─ Application tab: View cookies & local storage

🔐 IMPORTANT ENDPOINTS (No Direct Access)
==========================================

These are called automatically by the application:

Backend Files (Not directly accessible via URL):
├─ /backend/config/db.php (database connection)
├─ /backend/sql/schema.sql (database structure)
└─ /frontend/logout.php (session termination)

JavaScript API Wrapper:
└─ /frontend/js/api.js (automatically calls all endpoints)

CSS & Assets:
├─ /frontend/css/style.css (all styling)
└─ Font Awesome CDN: https://cdnjs.cloudflare.com/...

📱 TESTING URLS
===============

Test Student Flow:
1. http://localhost/TutorBooking/frontend/landing.html
2. Click "Book a Tutor"
3. Follow registration flow
4. Login and browse tutors

Test Tutor Flow:
1. http://localhost/TutorBooking/frontend/landing.html
2. Click "Become a Tutor"
3. Follow registration flow
4. Login and set availability

Test Admin:
1. http://localhost/phpmyadmin
2. Verify database structure
3. Check user records

🎯 QUICK REFERENCE CARD
=======================

MOST USED URLS:
┌──────────────────────────────────────────────────────────┐
│ Landing:          http://localhost/TutorBooking/          │
│ Student Dashboard: .../frontend/student-dashboard.html    │
│ Tutor Dashboard:  .../frontend/tutor-dashboard.html       │
│ phpMyAdmin:       http://localhost/phpmyadmin/            │
│ Register Student: .../frontend/signup.html?role=student   │
│ Register Tutor:   .../frontend/signup.html?role=tutor     │
│ Login:            .../frontend/login.html                 │
└──────────────────────────────────────────────────────────┘

MOST USED API ENDPOINTS:
┌──────────────────────────────────────────────────────────┐
│ POST   /api/auth.php?action=register                     │
│ POST   /api/auth.php?action=login                        │
│ GET    /api/auth.php?action=user                         │
│ GET    /api/tutors.php                                   │
│ POST   /api/bookings.php?action=create                   │
│ GET    /api/bookings.php                                 │
│ POST   /api/availability.php?action=set                  │
│ POST   /api/reviews.php?action=create                    │
└──────────────────────────────────────────────────────────┘

STATUS CODES:
┌──────────────────────────────────────────────────────────┐
│ 200 OK            - Request successful                   │
│ 400 Bad Request   - Invalid parameters                   │
│ 401 Unauthorized  - Not logged in                        │
│ 404 Not Found     - Endpoint not found                   │
│ 500 Server Error  - Internal server error               │
└──────────────────────────────────────────────────────────┘

JSON RESPONSE FORMAT:
┌──────────────────────────────────────────────────────────┐
│ {                                                         │
│   "success": true/false,                                 │
│   "message": "Description of result",                    │
│   "data": {...} or [...]                                │
│ }                                                         │
└──────────────────────────────────────────────────────────┘

📋 QUERY PARAMETERS REFERENCE
=============================

Subjects (Filter):
├─ 1 = Mathematics
├─ 2 = English
├─ 3 = Science
├─ 4 = Physics
├─ 5 = Chemistry
├─ 6 = Biology
├─ 7 = History
├─ 8 = Geography
├─ 9 = Programming
└─ 10 = Art

Days of Week:
├─ 0 = Sunday
├─ 1 = Monday
├─ 2 = Tuesday
├─ 3 = Wednesday
├─ 4 = Thursday
├─ 5 = Friday
└─ 6 = Saturday

Booking Status:
├─ pending = Awaiting tutor response
├─ accepted = Tutor accepted
├─ completed = Session finished
├─ rejected = Tutor rejected
└─ cancelled = Student cancelled

Rating Scale:
├─ 1 = Poor
├─ 2 = Fair
├─ 3 = Good
├─ 4 = Very Good
└─ 5 = Excellent

═══════════════════════════════════════════════════════════

🎯 NEXT STEPS:
1. Start XAMPP (Apache + MySQL)
2. Initialize database (copy schema.sql to phpMyAdmin)
3. Visit http://localhost/TutorBooking/
4. Register & test all features!

═══════════════════════════════════════════════════════════
