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

$cod = $data['cod'] ?? null;
// ... (altre variabili)
$data_ins = date('Y/m');

$stmt = $conn->prepare("INSERT INTO mag (cod, des, qta, sc, doc, data) VALUES (?, ?, ?, ?, ?, ?)");
$stmt->bind_param("ssisss", $cod, $des, $qta, $sc, $doc, $data_ins);

if ($stmt->execute()) {
    // =======================================================
    // NUOVA PARTE: Restituisce l'ID appena creato
    // =======================================================
    $newId = $conn->insert_id;
    echo json_encode(['success' => true, 'message' => 'Articolo creato.', 'id' => $newId]);
} else {
    echo json_encode(['success' => false, 'message' => 'Errore durante la creazione.']);
}

$stmt->close();
$conn->close();
exit;
?>