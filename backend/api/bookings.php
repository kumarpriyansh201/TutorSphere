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
            createBooking();
            break;

        case 'list':
            getBookings();
            break;

        case 'update':
            if (!isset($_SESSION['user_id'])) respond(false, 'Not logged in');
            updateBooking();
            break;

        default:
            respond(false, 'Invalid action');
    }
} catch (Exception $e) {
    respond(false, 'Server error: ' . $e->getMessage());
}

function createBooking() {
    global $conn;

    $data = json_decode(file_get_contents('php://input'), true);

    if (empty($data['student_id']) || empty($data['tutor_id']) || empty($data['scheduled_date']) || empty($data['scheduled_time'])) {
        respond(false, 'Missing required fields');
    }

    // Get tutor hourly rate
    $stmt = $conn->prepare("SELECT hourly_rate FROM tutor_profiles WHERE user_id = ?");
    $stmt->bind_param("i", $data['tutor_id']);
    $stmt->execute();
    $result = $stmt->get_result();
    $tutor = $result->fetch_assoc();

    if (!$tutor) {
        respond(false, 'Tutor not found');
    }

    $price = $tutor['hourly_rate'] * ($data['duration'] ?? 1);
    $notes = $data['notes'] ?? '';
    $status = 'pending';

    $stmt = $conn->prepare("
        INSERT INTO bookings (student_id, tutor_id, scheduled_date, scheduled_time, price, notes, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    ");
    $stmt->bind_param("iissds", $data['student_id'], $data['tutor_id'], $data['scheduled_date'], $data['scheduled_time'], $price, $notes, $status);

    if (!$stmt->execute()) {
        respond(false, 'Failed to create booking: ' . $stmt->error);
    }

    respond(true, 'Booking created successfully', ['booking_id' => $conn->insert_id]);
}

function getBookings() {
    global $conn;

    $studentId = isset($_GET['student_id']) ? intval($_GET['student_id']) : null;
    $tutorId = isset($_GET['tutor_id']) ? intval($_GET['tutor_id']) : null;
    $status = isset($_GET['status']) ? $_GET['status'] : null;

    $query = "
        SELECT 
            b.id, b.student_id, b.tutor_id, b.scheduled_date, b.scheduled_time,
            b.price, b.notes, b.status, b.created_at,
            u.first_name, u.last_name, u.role
        FROM bookings b
        JOIN users u ON (
            (b.student_id = u.id) OR (b.tutor_id = u.id)
        )
        WHERE 1=1
    ";

    $types = "";
    $params = [];

    if ($studentId) {
        $query .= " AND b.student_id = ?";
        $params[] = $studentId;
        $types .= "i";
    }

    if ($tutorId) {
        $query .= " AND b.tutor_id = ?";
        $params[] = $tutorId;
        $types .= "i";
    }

    if ($status) {
        $query .= " AND b.status = ?";
        $params[] = $status;
        $types .= "s";
    }

    $query .= " ORDER BY b.created_at DESC";

    $stmt = $conn->prepare($query);
    if ($params) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();

    $bookings = [];
    while ($row = $result->fetch_assoc()) {
        // Get the other party name (tutor or student)
        if ($row['role'] === 'tutor') {
            $row['tutor_name'] = $row['first_name'] . ' ' . $row['last_name'];
        } else {
            $row['student_name'] = $row['first_name'] . ' ' . $row['last_name'];
        }

        // If we need the other party, fetch it
        if ($studentId && !$row['tutor_name']) {
            $subStmt = $conn->prepare("SELECT first_name, last_name FROM users WHERE id = ?");
            $subStmt->bind_param("i", $row['tutor_id']);
            $subStmt->execute();
            $subResult = $subStmt->get_result();
            $tutor = $subResult->fetch_assoc();
            $row['tutor_name'] = $tutor['first_name'] . ' ' . $tutor['last_name'];
        } elseif ($tutorId && !$row['student_name']) {
            $subStmt = $conn->prepare("SELECT first_name, last_name FROM users WHERE id = ?");
            $subStmt->bind_param("i", $row['student_id']);
            $subStmt->execute();
            $subResult = $subStmt->get_result();
            $student = $subResult->fetch_assoc();
            $row['student_name'] = $student['first_name'] . ' ' . $student['last_name'];
        }

        // Check if reviewed
        $reviewStmt = $conn->prepare("SELECT id FROM reviews WHERE booking_id = ?");
        $reviewStmt->bind_param("i", $row['id']);
        $reviewStmt->execute();
        $row['reviewed'] = $reviewStmt->get_result()->num_rows > 0;

        $bookings[] = $row;
    }

    respond(true, 'Bookings found', $bookings);
}

function updateBooking() {
    global $conn;

    $data = json_decode(file_get_contents('php://input'), true);

    if (empty($data['id']) || empty($data['status'])) {
        respond(false, 'Booking ID and status required');
    }

    $stmt = $conn->prepare("UPDATE bookings SET status = ? WHERE id = ?");
    $stmt->bind_param("si", $data['status'], $data['id']);

    if (!$stmt->execute()) {
        respond(false, 'Failed to update booking: ' . $stmt->error);
    }

    respond(true, 'Booking updated successfully');
}

?>
