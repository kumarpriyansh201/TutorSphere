// Student Dashboard Script

let currentUser = null;
let selectedTutorId = null;

document.addEventListener('DOMContentLoaded', async () => {
    await initDashboard();
});

async function initDashboard() {
    try {
        // Get current user
        currentUser = await API.getCurrentUser();
        document.getElementById('userName').textContent = currentUser.first_name || 'Student';
        
        // Initialize event listeners
        initMenuListeners();
        initFilterListeners();
        initModalListeners();
        
        // Load tutors by default
        await loadTutors();
    } catch (error) {
        console.error('Dashboard init error:', error);
        window.location.href = 'login.html';
    }
}

function initMenuListeners() {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all items
            menuItems.forEach(m => m.classList.remove('active'));
            item.classList.add('active');
            
            // Hide all sections
            document.querySelectorAll('.dashboard-section').forEach(s => {
                s.classList.remove('active');
            });
            
            // Show selected section
            const section = document.getElementById(item.dataset.section + 'Section');
            if (section) {
                section.classList.add('active');
                
                // Load data for specific sections
                if (item.dataset.section === 'bookings') {
                    loadBookings();
                }
            }
        });
    });
}

function initFilterListeners() {
    document.getElementById('searchInput')?.addEventListener('input', debounce(filterTutors, 300));
    document.getElementById('subjectFilter')?.addEventListener('change', filterTutors);
    document.getElementById('priceFilter')?.addEventListener('change', filterTutors);
    document.getElementById('ratingFilter')?.addEventListener('change', filterTutors);
}

function initModalListeners() {
    // Close modal
    document.querySelector('.modal-close')?.addEventListener('click', () => {
        hideModal('bookingModal');
    });

    // Booking form
    document.getElementById('bookingForm')?.addEventListener('submit', handleBooking);
    
    // Update total on duration change
    document.getElementById('bookingDuration')?.addEventListener('change', updateBookingTotal);
}

async function loadTutors() {
    const grid = document.getElementById('tutorsGrid');
    if (!grid) return;

    grid.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><p>Loading tutors...</p></div>';

    try {
        const tutors = await API.getTutors();
        
        if (tutors.length === 0) {
            grid.innerHTML = '<div class="empty-state"><p>No tutors available</p></div>';
            return;
        }

        grid.innerHTML = tutors.map(tutor => `
            <div class="tutor-card">
                <div class="tutor-header">
                    <div class="tutor-avatar">
                        <i class="fas fa-user-circle"></i>
                    </div>
                    <div class="tutor-info">
                        <h3>${tutor.first_name} ${tutor.last_name}</h3>
                        <div class="tutor-rating">
                            <span class="stars">★ ${tutor.rating || 0}</span>
                            <span class="reviews">(${tutor.review_count || 0} reviews)</span>
                        </div>
                    </div>
                </div>
                <div class="tutor-bio">${tutor.bio || 'No bio available'}</div>
                <div class="tutor-subjects">
                    ${(tutor.subjects || []).map(s => `<span class="subject-badge">${s}</span>`).join('')}
                </div>
                <div class="tutor-footer">
                    <span class="hourly-rate">$${tutor.hourly_rate}/hr</span>
                    <button class="btn-primary" onclick="viewTutorProfile(${tutor.id})">View Profile</button>
                    <button class="btn-secondary" onclick="bookTutor(${tutor.id}, '${tutor.first_name} ${tutor.last_name}', ${tutor.hourly_rate})">Book</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        grid.innerHTML = `<div class="empty-state"><p>Error loading tutors: ${error.message}</p></div>`;
    }
}

async function filterTutors() {
    const filters = {
        search: document.getElementById('searchInput')?.value || '',
        subject: document.getElementById('subjectFilter')?.value || '',
        price_range: document.getElementById('priceFilter')?.value || '',
        min_rating: document.getElementById('ratingFilter')?.value || ''
    };

    // Remove empty filters
    Object.keys(filters).forEach(key => {
        if (!filters[key]) delete filters[key];
    });

    await loadTutors();
}

async function loadBookings() {
    const list = document.getElementById('bookingsList');
    if (!list) return;

    list.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i></div>';

    try {
        const bookings = await API.getBookings({ student_id: currentUser.id });
        
        if (bookings.length === 0) {
            list.innerHTML = '<div class="empty-state"><i class="fas fa-calendar"></i><p>No bookings yet</p></div>';
            return;
        }

        list.innerHTML = bookings.map(booking => `
            <div class="booking-item">
                <div class="booking-header">
                    <h3>${booking.tutor_name}</h3>
                    <span class="status status-${booking.status}">${booking.status}</span>
                </div>
                <div class="booking-details">
                    <p><i class="fas fa-calendar"></i> ${booking.scheduled_date} at ${booking.scheduled_time}</p>
                    <p><i class="fas fa-dollar-sign"></i> $${booking.price}</p>
                </div>
                ${booking.status === 'completed' && !booking.reviewed ? 
                    `<button class="btn-secondary" onclick="reviewBooking(${booking.id})">Leave Review</button>` 
                    : ''}
            </div>
        `).join('');
    } catch (error) {
        list.innerHTML = `<div class="empty-state"><p>Error loading bookings</p></div>`;
    }
}

function viewTutorProfile(tutorId) {
    window.location.href = `tutor-profile.html?id=${tutorId}`;
}

function bookTutor(tutorId, tutorName, hourlyRate) {
    selectedTutorId = tutorId;
    document.getElementById('bookingTutorName').textContent = tutorName;
    document.getElementById('bookingRate').value = `$${hourlyRate}`;
    document.getElementById('bookingDuration').value = '1';
    updateBookingTotal();
    showModal('bookingModal');
}

function updateBookingTotal() {
    const duration = parseInt(document.getElementById('bookingDuration').value) || 1;
    const rateText = document.getElementById('bookingRate').value;
    const rate = parseFloat(rateText.replace('$', ''));
    const total = rate * duration;
    document.getElementById('bookingTotal').textContent = `$${total.toFixed(2)}`;
}

async function handleBooking(e) {
    e.preventDefault();

    const bookingData = {
        tutor_id: selectedTutorId,
        student_id: currentUser.id,
        scheduled_date: document.getElementById('bookingDate').value,
        scheduled_time: document.getElementById('bookingTime').value,
        duration: document.getElementById('bookingDuration').value,
        notes: document.getElementById('bookingNotes').value
    };

    try {
        await API.createBooking(bookingData);
        hideModal('bookingModal');
        showAlert('Booking created successfully! Waiting for tutor acceptance.');
        loadBookings();
        document.getElementById('bookingsSection').click();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

function reviewBooking(bookingId) {
    alert('Review functionality coming soon!');
}

// Utility function for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showAlert(message, type = 'success') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(alert);
    
    setTimeout(() => {
        alert.style.opacity = '0';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

function showModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

function hideModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}
