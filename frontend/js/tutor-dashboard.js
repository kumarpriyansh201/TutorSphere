// Tutor Dashboard Script

let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
    await initTutorDashboard();
});

async function initTutorDashboard() {
    try {
        currentUser = await API.getCurrentUser();
        document.getElementById('userName').textContent = currentUser.first_name || 'Tutor';
        
        initMenuListeners();
        initAvailabilityListeners();
        initProfileForm();
        
        // Load initial data
        await loadOverviewStats();
        await loadRecentBookings();
        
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
            showSection(item.dataset.section);
        });
    });
}

function showSection(section) {
    // Update menu
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.toggle('active', item.dataset.section === section);
    });

    // Update content
    document.querySelectorAll('.dashboard-section').forEach(s => {
        s.classList.remove('active');
    });
    
    const sectionElement = document.getElementById(section + 'Section');
    if (sectionElement) {
        sectionElement.classList.add('active');
        
        // Load section-specific data
        if (section === 'bookings') loadBookingRequests();
        if (section === 'availability') loadAvailabilityFromDB();
        if (section === 'earnings') loadEarningsData();
        if (section === 'profile') loadProfileData();
    }
}

async function loadOverviewStats() {
    try {
        const bookings = await API.getBookings({ tutor_id: currentUser.id });
        
        const pending = bookings.filter(b => b.status === 'pending').length;
        const upcoming = bookings.filter(b => b.status === 'accepted').length;
        const completed = bookings.filter(b => b.status === 'completed').length;
        
        let totalEarnings = 0;
        let monthlyEarnings = 0;
        const now = new Date();
        
        bookings.forEach(b => {
            if (b.status === 'completed') {
                totalEarnings += parseFloat(b.price || 0);
                
                const bookingDate = new Date(b.created_at);
                if (bookingDate.getMonth() === now.getMonth() && 
                    bookingDate.getFullYear() === now.getFullYear()) {
                    monthlyEarnings += parseFloat(b.price || 0);
                }
            }
        });

        document.getElementById('pendingCount').textContent = pending;
        document.getElementById('upcomingCount').textContent = upcoming;
        document.getElementById('monthlyEarnings').textContent = `$${monthlyEarnings.toFixed(2)}`;
        document.getElementById('avgRating').textContent = (currentUser.rating || 0).toFixed(1) + '★';
        
    } catch (error) {
        console.error('Error loading overview stats:', error);
    }
}

async function loadRecentBookings() {
    try {
        const bookings = await API.getBookings({ tutor_id: currentUser.id, limit: 5 });
        const container = document.getElementById('recentBookings');
        
        if (bookings.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No bookings yet</p></div>';
            return;
        }

        container.innerHTML = bookings.map(booking => `
            <div class="booking-item">
                <div class="booking-header">
                    <h3>${booking.student_name}</h3>
                    <span class="status status-${booking.status}">${booking.status}</span>
                </div>
                <p><i class="fas fa-calendar"></i> ${booking.scheduled_date} at ${booking.scheduled_time}</p>
                ${booking.status === 'pending' ? `
                    <div style="margin-top: 10px;">
                        <button class="btn-primary" style="padding: 5px 10px; font-size: 12px;" onclick="acceptBooking(${booking.id})">Accept</button>
                        <button class="btn-secondary" style="padding: 5px 10px; font-size: 12px;" onclick="rejectBooking(${booking.id})">Reject</button>
                    </div>
                ` : ''}
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading recent bookings:', error);
    }
}

async function loadBookingRequests() {
    try {
        const bookings = await API.getBookings({ tutor_id: currentUser.id, status: 'pending' });
        const container = document.getElementById('bookingRequestsList');
        
        if (bookings.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>No pending requests</p></div>';
            return;
        }

        container.innerHTML = bookings.map(booking => `
            <div class="booking-item">
                <div class="booking-header">
                    <h3>${booking.student_name}</h3>
                    <span class="status status-pending">Pending</span>
                </div>
                <div class="booking-details">
                    <p><i class="fas fa-calendar"></i> ${booking.scheduled_date} at ${booking.scheduled_time}</p>
                    <p><i class="fas fa-dollar-sign"></i> $${booking.price}</p>
                    ${booking.notes ? `<p><i class="fas fa-note"></i> ${booking.notes}</p>` : ''}
                </div>
                <div style="margin-top: 10px;">
                    <button class="btn-primary" onclick="acceptBooking(${booking.id})">Accept</button>
                    <button class="btn-secondary" onclick="rejectBooking(${booking.id})">Reject</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading booking requests:', error);
    }
}

async function acceptBooking(bookingId) {
    try {
        await API.updateBooking(bookingId, 'accepted');
        showAlert('Booking accepted!');
        await loadRecentBookings();
        await loadBookingRequests();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function rejectBooking(bookingId) {
    try {
        await API.updateBooking(bookingId, 'rejected');
        showAlert('Booking rejected');
        await loadRecentBookings();
        await loadBookingRequests();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function loadProfileData() {
    document.getElementById('profileFirstName').value = currentUser.first_name || '';
    document.getElementById('profileLastName').value = currentUser.last_name || '';
    document.getElementById('profileEmail').value = currentUser.email || '';
    document.getElementById('profileBio').value = currentUser.bio || '';
    document.getElementById('profileRate').value = currentUser.hourly_rate || '';
    document.getElementById('profileName').textContent = `${currentUser.first_name} ${currentUser.last_name}`;
    document.getElementById('profileRatingStar').textContent = (currentUser.rating || 0).toFixed(1) + '★';

    // Load subjects
    if (currentUser.subjects) {
        document.querySelectorAll('input[name="subjects"]').forEach(checkbox => {
            checkbox.checked = currentUser.subjects.includes(parseInt(checkbox.value));
        });
    }
}

function initProfileForm() {
    const form = document.getElementById('profileForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const selectedSubjects = [];
            document.querySelectorAll('input[name="subjects"]:checked').forEach(checkbox => {
                selectedSubjects.push(checkbox.value);
            });

            const updateData = {
                first_name: document.getElementById('profileFirstName').value,
                last_name: document.getElementById('profileLastName').value,
                bio: document.getElementById('profileBio').value,
                hourly_rate: document.getElementById('profileRate').value,
                subjects: selectedSubjects
            };

            try {
                await API.updateTutorProfile(updateData);
                showAlert('Profile updated successfully!');
                await initTutorDashboard();
            } catch (error) {
                showAlert(error.message, 'error');
            }
        });
    }
}

function initAvailabilityListeners() {
    document.getElementById('saveAvailabilityBtn')?.addEventListener('click', saveAvailability);
}

async function saveAvailability() {
    const availabilityData = [];
    
    document.querySelectorAll('.day-availability').forEach(day => {
        const dayNumber = day.querySelector('.start-time').dataset.day;
        const isOffDay = day.querySelector('.off-day').checked;
        
        if (!isOffDay) {
            const startTime = day.querySelector('.start-time').value;
            const endTime = day.querySelector('.end-time').value;
            
            if (startTime && endTime) {
                availabilityData.push({
                    day_of_week: dayNumber,
                    start_time: startTime,
                    end_time: endTime
                });
            }
        }
    });

    try {
        await API.setAvailability(availabilityData);
        showAlert('Availability saved successfully!');
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function loadAvailabilityFromDB() {
    try {
        const availability = await API.getAvailability(currentUser.id);
        
        availability.forEach(slot => {
            const day = document.querySelector(`input[data-day="${slot.day_of_week}"].start-time`);
            if (day) {
                day.value = slot.start_time;
                day.parentElement.querySelector('.end-time').value = slot.end_time;
                day.parentElement.querySelector('.off-day').checked = false;
            }
        });
    } catch (error) {
        console.error('Error loading availability:', error);
    }
}

async function loadEarningsData() {
    try {
        const bookings = await API.getBookings({ tutor_id: currentUser.id, status: 'completed' });
        
        let totalEarnings = 0;
        let monthlyEarnings = 0;
        const now = new Date();

        bookings.forEach(booking => {
            totalEarnings += parseFloat(booking.price || 0);
            
            const bookingDate = new Date(booking.created_at);
            if (bookingDate.getMonth() === now.getMonth() && 
                bookingDate.getFullYear() === now.getFullYear()) {
                monthlyEarnings += parseFloat(booking.price || 0);
            }
        });

        document.getElementById('thisMonthEarnings').textContent = `$${monthlyEarnings.toFixed(2)}`;
        document.getElementById('totalEarnings').textContent = `$${totalEarnings.toFixed(2)}`;
        document.getElementById('completedSessions').textContent = bookings.length;

        // Show earnings history
        const historyDiv = document.getElementById('earningsHistory');
        if (bookings.length === 0) {
            historyDiv.innerHTML = '<div class="empty-state"><p>No completed sessions yet</p></div>';
            return;
        }

        historyDiv.innerHTML = '<table style="width: 100%; border-collapse: collapse;">' +
            '<tr style="border-bottom: 2px solid #e0e0e0; padding: 10px;">' +
            '<th style="text-align: left; padding: 10px;">Student</th>' +
            '<th style="text-align: left; padding: 10px;">Date</th>' +
            '<th style="text-align: right; padding: 10px;">Amount</th>' +
            '</tr>' +
            bookings.map(b => `
                <tr style="border-bottom: 1px solid #e0e0e0;">
                    <td style="padding: 10px;">${b.student_name}</td>
                    <td style="padding: 10px;">${b.scheduled_date}</td>
                    <td style="text-align: right; padding: 10px;">$${b.price}</td>
                </tr>
            `).join('') +
            '</table>';
    } catch (error) {
        console.error('Error loading earnings:', error);
    }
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
