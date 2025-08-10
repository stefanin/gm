<?php
error_reporting(0);
header('Content-Type: application/json');

session_start();
if (!isset($_SESSION['loggedin']) || $_SESSION['loggedin'] !== true) {
    http_response_code(401);
    die(json_encode(['error' => 'Non autorizzato']));
}

require_once 'db_connection.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if ($id <= 0) {
    http_response_code(400);
    die(json_encode(['error' => 'ID non fornito o non valido']));
}

// AGGIUNTO IL CAMPO 'img' ALLA QUERY
$stmt = $conn->prepare("SELECT id, cod, des, qta, sc, doc, img FROM mag WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();
$item = $result->fetch_assoc();

if ($item) {
    echo json_encode($item);
} else {
    http_response_code(404);
    echo json_encode(['error' => 'Articolo non trovato']);
}

$stmt->close();
$conn->close();
exit;
?>