# 🎓 Tutor Sphere - Quick Start Guide

## ⚡ Quick Setup (5 Minutes)

### Step 1: Start Services
```bash
# Open XAMPP Control Panel and click "Start" for:
- Apache
- MySQL
```

### Step 2: Access Application
```
Open browser → http://localhost/TutorBooking/
```

### Step 3: Initialize Database
```bash
# Option A: phpMyAdmin (easiest)
1. Go to http://localhost/phpmyadmin
2. Click "SQL" tab
3. Paste contents from: backend/sql/schema.sql
4. Click "Go"

# Option B: MySQL Command Line
mysql -u root < backend/sql/schema.sql
```

### Step 4: Start Using!
```
✓ Student: Register → Browse tutors → Book session
✓ Tutor: Register → Set availability → Manage bookings
```

---

## 🧪 Test Credentials (After Setup)

### Create Test Student
- Email: `student@example.com`
- Password: `Password123`
- Role: Student

### Create Test Tutor
- Email: `tutor@example.com`
- Password: `Password123`
- Role: Tutor
- Subject: Select at least one
- Rate: $30/hr

---

## 📍 Important URLs

| Page | URL |
|------|-----|
| **Landing Page** | `http://localhost/TutorBooking/` |
| **Signup** | `http://localhost/TutorBooking/frontend/signup.html` |
| **Login** | `http://localhost/TutorBooking/frontend/login.html` |
| **Student Dashboard** | `http://localhost/TutorBooking/frontend/student-dashboard.html` |
| **Tutor Dashboard** | `http://localhost/TutorBooking/frontend/tutor-dashboard.html` |
| **phpMyAdmin** | `http://localhost/phpmyadmin` |

---

## 🔧 Configuration

### API Base URL (if needed)
File: `frontend/js/api.js` (Line 2)
```javascript
const API_BASE = 'http://localhost/TutorBooking/backend/api/';
```

### Database Credentials
File: `backend/config/db.php`
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'tutor_sphere');
```

---

## 📊 Database

### Subjects (Pre-loaded)
1. Mathematics
2. English
3. Science
4. Physics
5. Chemistry
6. Biology
7. History
8. Geography
9. Programming
10. Art

---

## ✅ Checklist Before Starting

- [ ] XAMPP installed
- [ ] Apache running
- [ ] MySQL running
- [ ] Project in `C:\xampp\htdocs\TutorBooking\`
- [ ] Database initialized with schema.sql
- [ ] Can access `http://localhost/TutorBooking/`

---

## 🎯 Feature Highlights

### For Students
✨ Search tutors by subject, price, rating
✨ View detailed tutor profiles
✨ Book sessions in 3 clicks
✨ Track booking history
✨ Leave reviews

### For Tutors
✨ Professional profile setup
✨ Flexible availability scheduling
✨ Manage booking requests
✨ Track earnings
✨ Build reputation with ratings

---

## 🆘 Troubleshooting

### Can't access the site?
1. Check if XAMPP Apache is running
2. Check if project folder is in `htdocs`
3. Try: `http://localhost/TutorBooking/index.html`

### Database not connecting?
1. Check if MySQL is running in XAMPP
2. Verify schema was imported
3. Check `backend/config/db.php` credentials

### API errors in browser console?
1. Open DevTools (F12)
2. Check Network tab for failed requests
3. Check if API files exist in `backend/api/`

---

**Ready to go? Open http://localhost/TutorBooking/ now! 🚀**
