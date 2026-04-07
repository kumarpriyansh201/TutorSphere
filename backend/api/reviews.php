<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

include '../config/db.php';

$action = isset($_GET['action']) ? $_GET['action'] : 'list';

function respond($success, $message = '', $data = null) {
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ]);
    exit;
}

try {
    switch ($action) {
        case 'create':
            if (!isset($_SESSION['user_id'])) respond(false, 'Not logged in');
            createReview();
            break;

        case 'list':
        default:
            getReviews();
            break;
    }
} catch (Exception $e) {
    respond(false, 'Server error: ' . $e->getMessage());
}

function createReview() {
    global $conn;

    $data = json_decode(file_get_contents('php://input'), true);
    $studentId = $_SESSION['user_id'];

    if (empty($data['booking_id']) || empty($data['rating']) || empty($data['review_text'])) {
        respond(false, 'Missing required fields');
    }

    // Verify booking belongs to student
    $stmt = $conn->prepare("SELECT tutor_id FROM bookings WHERE id = ? AND student_id = ?");
    $stmt->bind_param("ii", $data['booking_id'], $studentId);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        respond(false, 'Invalid booking');
    }

    $booking = $result->fetch_assoc();
    $tutorId = $booking['tutor_id'];

    // Check if review already exists
    $stmt = $conn->prepare("SELECT id FROM reviews WHERE booking_id = ?");
    $stmt->bind_param("i", $data['booking_id']);
    $stmt->execute();

    if ($stmt->get_result()->num_rows > 0) {
        respond(false, 'Review already exists for this booking');
    }

    // Insert review
    $stmt = $conn->prepare("
        INSERT INTO reviews (booking_id, tutor_id, student_id, rating, review_text, created_at)
        VALUES (?, ?, ?, ?, ?, NOW())
    ");
    $stmt->bind_param("iiis", $data['booking_id'], $tutorId, $studentId, $data['rating'], $data['review_text']);

    if (!$stmt->execute()) {
        respond(false, 'Failed to create review: ' . $stmt->error);
    }

    // Update tutor rating
    updateTutorRating($tutorId);

    respond(true, 'Review created successfully', ['review_id' => $conn->insert_id]);
}

function getReviews() {
    global $conn;

    $tutorId = isset($_GET['tutor_id']) ? intval($_GET['tutor_id']) : null;

    if (!$tutorId) {
        respond(false, 'Tutor ID required');
    }

    $stmt = $conn->prepare("
        SELECT r.id, r.booking_id, r.rating, r.review_text, r.created_at,
               u.first_name, u.last_name
        FROM reviews r
        JOIN users u ON r.student_id = u.id
        WHERE r.tutor_id = ?
        ORDER BY r.created_at DESC
    ");
    $stmt->bind_param("i", $tutorId);
    $stmt->execute();
    $result = $stmt->get_result();

    $reviews = [];
    while ($row = $result->fetch_assoc()) {
        $row['student_name'] = $row['first_name'] . ' ' . $row['last_name'];
        $reviews[] = $row;
    }

    respond(true, 'Reviews found', $reviews);
}

function updateTutorRating($tutorId) {
    global $conn;

    // Calculate average rating and review count
    $stmt = $conn->prepare("
        SELECT AVG(rating) as avg_rating, COUNT(*) as review_count
        FROM reviews
        WHERE tutor_id = ?
    ");
    $stmt->bind_param("i", $tutorId);
    $stmt->execute();
    $result = $stmt->get_result();
    $stats = $result->fetch_assoc();

    // Update tutor profile
    $stmt = $conn->prepare("UPDATE tutor_profiles SET rating = ?, review_count = ? WHERE user_id = ?");
    $stmt->bind_param("dii", $stats['avg_rating'], $stats['review_count'], $tutorId);
    $stmt->execute();
}

?>
