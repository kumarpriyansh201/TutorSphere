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
        case 'list':
            getTutors();
            break;

        case 'profile':
            getTutorProfile();
            break;

        case 'update':
            if (!isset($_SESSION['user_id'])) {
                respond(false, 'Not logged in');
            }
            updateTutorProfile();
            break;

        default:
            respond(false, 'Invalid action');
    }
} catch (Exception $e) {
    respond(false, 'Server error: ' . $e->getMessage());
}

function getTutors() {
    global $conn;

    $search = isset($_GET['search']) ? '%' . $_GET['search'] . '%' : '%';
    $subject = isset($_GET['subject']) ? intval($_GET['subject']) : null;
    $min_rating = isset($_GET['min_rating']) ? floatval($_GET['min_rating']) : 0;

    $query = "
        SELECT DISTINCT
            u.id, u.first_name, u.last_name, u.email,
            tp.bio, tp.hourly_rate, tp.rating, tp.review_count
        FROM users u
        JOIN tutor_profiles tp ON u.id = tp.user_id
        WHERE u.role = 'tutor'
        AND (u.first_name LIKE ? OR u.last_name LIKE ? OR tp.bio LIKE ?)
        AND tp.rating >= ?
    ";

    $params = [$search, $search, $search, $min_rating];
    $types = "sssd";

    if ($subject) {
        $query .= " AND u.id IN (SELECT tutor_id FROM tutor_subjects WHERE subject_id = ?)";
        $params[] = $subject;
        $types .= "i";
    }

    $query .= " ORDER BY tp.rating DESC LIMIT 50";

    $stmt = $conn->prepare($query);
    if (!$stmt) {
        respond(false, 'Database error: ' . $conn->error);
    }

    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $result = $stmt->get_result();

    $tutors = [];
    while ($row = $result->fetch_assoc()) {
        // Get subjects
        $subStmt = $conn->prepare("
            SELECT s.name FROM tutor_subjects ts
            JOIN subjects s ON ts.subject_id = s.id
            WHERE ts.tutor_id = ?
        ");
        $subStmt->bind_param("i", $row['id']);
        $subStmt->execute();
        $subResult = $subStmt->get_result();
        $subjects = [];
        while ($subRow = $subResult->fetch_assoc()) {
            $subjects[] = $subRow['name'];
        }
        $row['subjects'] = $subjects;
        $tutors[] = $row;
    }

    respond(true, 'Tutors found', $tutors);
}

function getTutorProfile() {
    global $conn;

    $tutorId = isset($_GET['id']) ? intval($_GET['id']) : 0;

    if (!$tutorId) {
        respond(false, 'Tutor ID required');
    }

    $stmt = $conn->prepare("
        SELECT u.id, u.first_name, u.last_name, u.email,
               tp.bio, tp.hourly_rate, tp.rating, tp.review_count
        FROM users u
        JOIN tutor_profiles tp ON u.id = tp.user_id
        WHERE u.id = ? AND u.role = 'tutor'
    ");
    $stmt->bind_param("i", $tutorId);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        respond(false, 'Tutor not found');
    }

    $tutor = $result->fetch_assoc();

    // Get subjects
    $stmt = $conn->prepare("
        SELECT s.id, s.name FROM tutor_subjects ts
        JOIN subjects s ON ts.subject_id = s.id
        WHERE ts.tutor_id = ?
    ");
    $stmt->bind_param("i", $tutorId);
    $stmt->execute();
    $result = $stmt->get_result();
    $subjects = [];
    while ($row = $result->fetch_assoc()) {
        $subjects[] = $row['name'];
    }
    $tutor['subjects'] = $subjects;

    respond(true, 'Tutor profile found', $tutor);
}

function updateTutorProfile() {
    global $conn;

    $data = json_decode(file_get_contents('php://input'), true);
    $userId = $_SESSION['user_id'];

    // Update user table
    if (!empty($data['first_name']) || !empty($data['last_name'])) {
        $stmt = $conn->prepare("UPDATE users SET first_name = ?, last_name = ? WHERE id = ?");
        $stmt->bind_param("ssi", $data['first_name'], $data['last_name'], $userId);
        $stmt->execute();
    }

    // Update tutor profile
    $stmt = $conn->prepare("UPDATE tutor_profiles SET bio = ?, hourly_rate = ? WHERE user_id = ?");
    $stmt->bind_param("sdi", $data['bio'], $data['hourly_rate'], $userId);
    $stmt->execute();

    // Update subjects
    if (isset($data['subjects'])) {
        // Delete existing subjects
        $stmt = $conn->prepare("DELETE FROM tutor_subjects WHERE tutor_id = ?");
        $stmt->bind_param("i", $userId);
        $stmt->execute();

        // Add new subjects
        foreach ($data['subjects'] as $subjectId) {
            $stmt = $conn->prepare("INSERT INTO tutor_subjects (tutor_id, subject_id) VALUES (?, ?)");
            $stmt->bind_param("ii", $userId, intval($subjectId));
            $stmt->execute();
        }
    }

    respond(true, 'Profile updated successfully');
}

?>
