<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

include '../config/db.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';

// Disable error display, log instead
ini_set('display_errors', 0);
ini_set('log_errors', 1);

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
        case 'register':
            registerUser();
            break;

        case 'login':
            loginUser();
            break;

        case 'logout':
            logoutUser();
            break;

        case 'user':
            getCurrentUser();
            break;

        default:
            respond(false, 'Invalid action');
    }
} catch (Exception $e) {
    respond(false, 'Server error: ' . $e->getMessage());
}

function registerUser() {
    global $conn;

    $data = json_decode(file_get_contents('php://input'), true);

    // Validate input
    if (empty($data['email']) || empty($data['password']) || empty($data['firstName']) || empty($data['role'])) {
        respond(false, 'Missing required fields');
    }

    // Check if user exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->bind_param("s", $data['email']);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        respond(false, 'Email already registered');
    }

    // Hash password
    $hashedPassword = password_hash($data['password'], PASSWORD_BCRYPT);

    // Insert user
    $stmt = $conn->prepare("INSERT INTO users (email, password, first_name, last_name, role, created_at) VALUES (?, ?, ?, ?, ?, NOW())");
    $first_name = $data['firstName'];
    $last_name = $data['lastName'] ?? '';
    $role = $data['role'];

    $stmt->bind_param("sssss", $data['email'], $hashedPassword, $first_name, $last_name, $role);

    if (!$stmt->execute()) {
        respond(false, 'Registration failed: ' . $stmt->error);
    }

    $userId = $conn->insert_id;

    // If tutor, create tutor profile
    if ($role === 'tutor') {
        $bio = $data['bio'] ?? '';
        $hourly_rate = floatval($data['hourlyRate'] ?? 0);

        $stmt = $conn->prepare("INSERT INTO tutor_profiles (user_id, bio, hourly_rate, rating, review_count) VALUES (?, ?, ?, 0, 0)");
        $stmt->bind_param("isd", $userId, $bio, $hourly_rate);

        if (!$stmt->execute()) {
            respond(false, 'Failed to create tutor profile: ' . $stmt->error);
        }

        // Add subjects
        if (!empty($data['subjects'])) {
            $tutorId = $conn->insert_id;
            foreach ($data['subjects'] as $subjectId) {
                $stmt = $conn->prepare("INSERT INTO tutor_subjects (tutor_id, subject_id) VALUES (?, ?)");
                $stmt->bind_param("ii", $userId, intval($subjectId));
                $stmt->execute();
            }
        }
    }

    respond(true, 'User registered successfully', ['user_id' => $userId]);
}

function loginUser() {
    global $conn;

    $data = json_decode(file_get_contents('php://input'), true);

    if (empty($data['email']) || empty($data['password'])) {
        respond(false, 'Email and password required');
    }

    $stmt = $conn->prepare("SELECT id, email, password, role, first_name, last_name FROM users WHERE email = ?");
    $stmt->bind_param("s", $data['email']);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        respond(false, 'Invalid email or password');
    }

    $user = $result->fetch_assoc();

    if (!password_verify($data['password'], $user['password'])) {
        respond(false, 'Invalid email or password');
    }

    // Set session
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['role'] = $user['role'];
    $_SESSION['email'] = $user['email'];

    respond(true, 'Login successful', [
        'user_id' => $user['id'],
        'role' => $user['role'],
        'email' => $user['email'],
        'first_name' => $user['first_name'],
        'last_name' => $user['last_name']
    ]);
}

function logoutUser() {
    session_destroy();
    respond(true, 'Logged out successfully');
}

function getCurrentUser() {
    global $conn;

    if (!isset($_SESSION['user_id'])) {
        respond(false, 'Not logged in', null, 401);
    }

    $userId = $_SESSION['user_id'];

    // Get user info
    $stmt = $conn->prepare("SELECT id, email, first_name, last_name, role FROM users WHERE id = ?");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();

    // If tutor, get tutor profile
    if ($user['role'] === 'tutor') {
        $stmt = $conn->prepare("SELECT bio, hourly_rate, rating, review_count FROM tutor_profiles WHERE user_id = ?");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $result = $stmt->get_result();
        $profile = $result->fetch_assoc();

        if ($profile) {
            $user['bio'] = $profile['bio'];
            $user['hourly_rate'] = $profile['hourly_rate'];
            $user['rating'] = $profile['rating'];
            $user['review_count'] = $profile['review_count'];
        }

        // Get subjects
        $stmt = $conn->prepare("
            SELECT s.id, s.name FROM tutor_subjects ts
            JOIN subjects s ON ts.subject_id = s.id
            WHERE ts.tutor_id = ?
        ");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $result = $stmt->get_result();
        $subjects = [];
        while ($row = $result->fetch_assoc()) {
            $subjects[] = $row;
        }
        $user['subjects'] = $subjects;
    }

    respond(true, 'User found', $user);
}

?>
