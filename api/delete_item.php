<?php
// Impostazioni di sicurezza e header
error_reporting(0);
header('Content-Type: application/json');

session_start();
if (!isset($_SESSION['loggedin']) || $_SESSION['loggedin'] !== true) {
    http_response_code(401);
    die(json_encode(['success' => false, 'message' => 'Non autorizzato']));
}

require_once 'db_connection.php';

// Ricevi i dati in formato JSON
$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? 0;

if ($id <= 0) {
    http_response_code(400); // Bad Request
    die(json_encode(['success' => false, 'message' => 'ID articolo non valido o mancante.']));
}

// Prepara ed esegui la query DELETE
$stmt = $conn->prepare("DELETE FROM mag WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    // Controlla se una riga è stata effettivamente eliminata
    if ($stmt->affected_rows > 0) {
        echo json_encode(['success' => true, 'message' => 'Articolo eliminato con successo.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Nessun articolo trovato con questo ID.']);
    }
} else {
    http_response_code(500); // Internal Server Error
    echo json_encode(['success' => false, 'message' => 'Errore durante l\'eliminazione dell\'articolo.']);
}

$stmt->close();
$conn->close();
exit;
?>