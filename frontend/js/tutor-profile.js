// Tutor Profile Page Script

let tutorId = null;

document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    tutorId = params.get('id');

    if (!tutorId) {
        window.location.href = 'student-dashboard.html';
        return;
    }

    await loadTutorProfile();
    initBookingModal();
});

async function loadTutorProfile() {
    try {
        const tutor = await API.getTutorProfile(tutorId);
        
        // Update profile header
        document.getElementById('tutorName').textContent = `${tutor.first_name} ${tutor.last_name}`;
        document.getElementById('tutorRating').textContent = (tutor.rating || 0).toFixed(1);
        document.getElementById('reviewCount').textContent = tutor.review_count || 0;
        document.getElementById('tutorRate').textContent = `$${tutor.hourly_rate}`;
        document.getElementById('tutorBio').textContent = tutor.bio || 'No bio available';

        // Load subjects
        if (tutor.subjects && tutor.subjects.length > 0) {
            document.getElementById('tutorSubjects').innerHTML = tutor.subjects
                .map(s => `<span class="subject-badge">${s}</span>`)
                .join('');
        }

        // Load availability
        const availability = await API.getAvailability(tutorId);
        if (availability.length > 0) {
            document.getElementById('tutorAvailability').innerHTML = availability
                .map(slot => {
                    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                    return `<p><strong>${days[slot.day_of_week]}</strong>: ${slot.start_time} - ${slot.end_time}</p>`;
                })
                .join('');
        }

        // Load reviews
        const reviews = await API.getReviews(tutorId);
        const reviewsDiv = document.getElementById('tutorReviews');
        
        if (reviews.length === 0) {
            reviewsDiv.innerHTML = '<div class="empty-state"><p>No reviews yet</p></div>';
        } else {
            reviewsDiv.innerHTML = reviews
                .map(review => `
                    <div class="review-item" style="padding: 15px; border-bottom: 1px solid #e0e0e0;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                            <strong>${review.student_name}</strong>
                            <span class="stars">★ ${review.rating}</span>
                        </div>
                        <p>${review.review_text}</p>
                        <small style="color: #999;">${new Date(review.created_at).toLocaleDateString()}</small>
                    </div>
                `)
                .join('');
        }

        // Store tutor info for booking
        window.tutorInfo = tutor;
        document.getElementById('bookingTutorName').textContent = `${tutor.first_name} ${tutor.last_name}`;

    } catch (error) {
        console.error('Error loading profile:', error);
        alert('Error loading tutor profile');
    }
}

function initBookingModal() {
    document.getElementById('bookBtn').addEventListener('click', () => {
        showModal('bookingModal');
    });

    document.querySelector('.modal-close')?.addEventListener('click', () => {
        hideModal('bookingModal');
    });

    document.getElementById('bookingForm')?.addEventListener('submit', handleBooking);
    document.getElementById('bookingDuration')?.addEventListener('change', updateBookingTotal);
}

function updateBookingTotal() {
    const duration = parseInt(document.getElementById('bookingDuration').value) || 1;
    const rate = window.tutorInfo.hourly_rate;
    const total = rate * duration;
    document.getElementById('bookingTotal').textContent = `$${total.toFixed(2)}`;
}

async function handleBooking(e) {
    e.preventDefault();

    try {
        const currentUser = await API.getCurrentUser();

        const bookingData = {
            student_id: currentUser.id,
            tutor_id: tutorId,
            scheduled_date: document.getElementById('bookingDate').value,
            scheduled_time: document.getElementById('bookingTime').value,
            duration: document.getElementById('bookingDuration').value,
            notes: document.getElementById('bookingNotes').value
        };

        await API.createBooking(bookingData);
        hideModal('bookingModal');
        showAlert('Booking request sent! Waiting for tutor confirmation.');
        
        setTimeout(() => {
            window.location.href = 'student-dashboard.html';
        }, 2000);

    } catch (error) {
        showAlert(error.message, 'error');
    }
}

function showModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

function hideModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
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
