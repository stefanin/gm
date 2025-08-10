<?php
error_reporting(0);
header('Content-Type: application/json');

session_start();
if (!isset($_SESSION['loggedin']) || $_SESSION['loggedin'] !== true) {
    http_response_code(401);
    die(json_encode(['error' => 'Non autorizzato']));
}

require_once 'db_connection.php';
$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? 0;

if ($id <= 0) {
    die(json_encode(['success' => false, 'message' => 'ID articolo non valido.']));
}

$cod = $data['cod'] ?? null;
$des = $data['des'] ?? null;
$qta = $data['qta'] ?? 1;
$sc = $data['sc'] ?? null;
$doc = $data['doc'] ?? null;

$stmt = $conn->prepare("UPDATE mag SET cod = ?, des = ?, qta = ?, sc = ?, doc = ? WHERE id = ?");
$stmt->bind_param("ssissi", $cod, $des, $qta, $sc, $doc, $id);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Articolo aggiornato con successo.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Errore durante l\'aggiornamento.']);
}

$stmt->close();
$conn->close();
exit;
?>