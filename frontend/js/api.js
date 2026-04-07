// API Base URL
const API_BASE = 'http://localhost/TutorBooking/backend/api/';

// API Wrapper with error handling
class API {
    static async request(endpoint, method = 'GET', data = null) {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include'
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(API_BASE + endpoint, options);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'API Error');
            }
            return result;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth endpoints
    static register(data) {
        return this.request('auth.php?action=register', 'POST', data);
    }

    static login(email, password) {
        return this.request('auth.php?action=login', 'POST', { email, password });
    }

    static logout() {
        return this.request('auth.php?action=logout', 'POST');
    }

    static getCurrentUser() {
        return this.request('auth.php?action=user', 'GET');
    }

    // Tutors endpoints
    static getTutors(filters = {}) {
        const params = new URLSearchParams(filters);
        return this.request(`tutors.php?${params.toString()}`, 'GET');
    }

    static getTutorProfile(tutorId) {
        return this.request(`tutors.php?action=profile&id=${tutorId}`, 'GET');
    }

    static updateTutorProfile(data) {
        return this.request('tutors.php?action=update', 'POST', data);
    }

    // Availability endpoints
    static setAvailability(availabilityData) {
        return this.request('availability.php?action=set', 'POST', availabilityData);
    }

    static getAvailability(tutorId) {
        return this.request(`availability.php?tutor_id=${tutorId}`, 'GET');
    }

    // Bookings endpoints
    static createBooking(bookingData) {
        return this.request('bookings.php?action=create', 'POST', bookingData);
    }

    static getBookings(filters = {}) {
        const params = new URLSearchParams(filters);
        return this.request(`bookings.php?${params.toString()}`, 'GET');
    }

    static updateBooking(bookingId, status) {
        return this.request('bookings.php?action=update', 'POST', { id: bookingId, status });
    }

    // Reviews endpoints
    static createReview(reviewData) {
        return this.request('reviews.php?action=create', 'POST', reviewData);
    }

    static getReviews(tutorId) {
        return this.request(`reviews.php?tutor_id=${tutorId}`, 'GET');
    }
}
