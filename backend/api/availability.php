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
        case 'set':
            if (!isset($_SESSION['user_id'])) respond(false, 'Not logged in');
            setAvailability();
            break;

        case 'list':
        default:
            getAvailability();
            break;
    }
} catch (Exception $e) {
    respond(false, 'Server error: ' . $e->getMessage());
}

function setAvailability() {
    global $conn;

    $data = json_decode(file_get_contents('php://input'), true);
    $userId = $_SESSION['user_id'];

    if (!is_array($data)) {
        respond(false, 'Invalid data format');
    }

    // Delete existing availability
    $stmt = $conn->prepare("DELETE FROM availability WHERE tutor_id = ?");
    $stmt->bind_param("i", $userId);
    $stmt->execute();

    // Insert new availability
    foreach ($data as $slot) {
        if (empty($slot['day_of_week']) || empty($slot['start_time']) || empty($slot['end_time'])) {
            continue;
        }

        $stmt = $conn->prepare("
            INSERT INTO availability (tutor_id, day_of_week, start_time, end_time)
            VALUES (?, ?, ?, ?)
        ");
        $stmt->bind_param("iiss", $userId, $slot['day_of_week'], $slot['start_time'], $slot['end_time']);
        $stmt->execute();
    }

    respond(true, 'Availability updated successfully');
}

function getAvailability() {
    global $conn;

    $tutorId = isset($_GET['tutor_id']) ? intval($_GET['tutor_id']) : null;

    if (!$tutorId) {
        respond(false, 'Tutor ID required');
    }

    $stmt = $conn->prepare("
        SELECT id, tutor_id, day_of_week, start_time, end_time
        FROM availability
        WHERE tutor_id = ?
        ORDER BY day_of_week, start_time
    ");
    $stmt->bind_param("i", $tutorId);
    $stmt->execute();
    $result = $stmt->get_result();

    $availability = [];
    while ($row = $result->fetch_assoc()) {
        $availability[] = $row;
    }

    respond(true, 'Availability found', $availability);
}

?>
