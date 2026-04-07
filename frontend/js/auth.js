// Authentication Page Script

document.addEventListener('DOMContentLoaded', () => {
    // Check which page we're on
    if (document.getElementById('roleSelection')) {
        initSignupPage();
    } else if (document.getElementById('loginForm')) {
        initLoginPage();
    }
});

// ============ SIGNUP PAGE ============
function initSignupPage() {
    const roleCards = document.querySelectorAll('.role-card');
    const backBtn = document.getElementById('backBtn');
    const signupForm = document.getElementById('signupFormElement');

    // Role Selection
    roleCards.forEach(card => {
        card.querySelector('.role-btn').addEventListener('click', () => {
            selectRole(card.dataset.role);
        });
    });

    // Back Button
    backBtn.addEventListener('click', () => {
        document.getElementById('roleSelection').style.display = 'block';
        document.getElementById('signupForm').style.display = 'none';
    });

    // Form Submission
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleSignup();
    });

    // Subject checkboxes listener for tutors
    const subjectCheckboxes = document.querySelectorAll('input[name="subjects"]');
    subjectCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updateSubjectSelection);
    });

    // Booking duration listener to update total
    const durationInput = document.getElementById('bookingDuration');
    if (durationInput) {
        durationInput.addEventListener('change', updateBookingTotal);
    }
}

function selectRole(role) {
    document.getElementById('roleSelection').style.display = 'none';
    document.getElementById('signupForm').style.display = 'block';
    document.getElementById('roleDisplay').textContent = role.charAt(0).toUpperCase() + role.slice(1);

    // Show/hide tutor fields
    const tutorFields = document.getElementById('tutorFields');
    if (role === 'tutor') {
        tutorFields.style.display = 'block';
    } else {
        tutorFields.style.display = 'none';
    }

    // Store selected role
    document.querySelector('form').dataset.role = role;
}

async function handleSignup() {
    const form = document.getElementById('signupFormElement');
    const role = form.dataset.role;
    
    // Collect form data
    const data = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        role: role
    };

    // Validate passwords
    if (data.password !== data.confirmPassword) {
        showError('passwordError', 'Passwords do not match');
        return;
    }

    if (data.password.length < 8) {
        showError('passwordError', 'Password must be at least 8 characters');
        return;
    }

    // Add tutor fields if applicable
    if (role === 'tutor') {
        data.bio = document.getElementById('bio').value;
        data.hourlyRate = document.getElementById('hourlyRate').value;
        
        const selectedSubjects = [];
        document.querySelectorAll('input[name="subjects"]:checked').forEach(checkbox => {
            selectedSubjects.push(checkbox.value);
        });

        if (selectedSubjects.length === 0) {
            showError('subjectsError', 'Please select at least one subject');
            return;
        }

        data.subjects = selectedSubjects;
    }

    try {
        const response = await API.register(data);
        
        // Show success message
        document.getElementById('signupForm').style.display = 'none';
        document.getElementById('successMessage').style.display = 'block';
        document.getElementById('userName').textContent = data.firstName;

        // Redirect after 2 seconds
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    } catch (error) {
        showError('submitError', error.message || 'Registration failed. Please try again.');
    }
}

// ============ LOGIN PAGE ============
function initLoginPage() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('errorMessage');

    try {
        const response = await API.login(email, password);
        
        // Redirect based on role
        if (response.role === 'student') {
            window.location.href = 'student-dashboard.html';
        } else if (response.role === 'tutor') {
            window.location.href = 'tutor-dashboard.html';
        }
    } catch (error) {
        errorDiv.style.display = 'flex';
        document.getElementById('errorText').textContent = error.message || 'Login failed. Please check your credentials.';
    }
}

// ============ UTILITY FUNCTIONS ============

function showError(elementId, message) {
    const errorElement = document.querySelector(`small[class="error-msg"]`);
    if (errorElement) {
        errorElement.textContent = message;
    } else {
        alert(message);
    }
}

function updateSubjectSelection(e) {
    // Just for visual feedback, can add custom styling here
    if (e.target.checked) {
        e.target.parentElement.classList.add('checked');
    } else {
        e.target.parentElement.classList.remove('checked');
    }
}

function updateBookingTotal(e) {
    const duration = parseInt(e.target.value);
    const rateMatch = document.getElementById('bookingRate')?.textContent?.match(/\d+/);
    if (rateMatch) {
        const rate = parseFloat(rateMatch[0]);
        const total = rate * duration;
        document.getElementById('bookingTotal').textContent = `$${total.toFixed(2)}`;
    }
}
