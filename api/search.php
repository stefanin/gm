<?php
// Sopprime la visualizzazione di errori non fatali che potrebbero "sporcare" il JSON
error_reporting(0);

// Specifica che la risposta è in formato JSON. Deve essere la prima cosa inviata.
header('Content-Type: application/json');

// La session va controllata *dopo* aver impostato l'header per evitare errori
session_start();
if (!isset($_SESSION['loggedin']) || $_SESSION['loggedin'] !== true) {
    http_response_code(401);
    // Usa die() o exit() per terminare lo script subito dopo l'output
    die(json_encode(['error' => 'Non autorizzato']));
}

require_once 'db_connection.php';

// Controlla se 'term' esiste prima di usarlo
$searchTerm = isset($_GET['term']) ? $_GET['term'] : '';
$searchTerm = "%{$searchTerm}%";

$stmt = $conn->prepare("SELECT id, cod, des, qta, sc, img, doc, C, data FROM mag WHERE CONCAT_WS(' ', IFNULL(cod, ''), IFNULL(des, ''), IFNULL(qta, ''), IFNULL(sc, '')) LIKE ?");
if ($stmt === false) {
    // Gestisce un eventuale errore nella preparazione della query
    die(json_encode(['error' => 'Errore nella preparazione della query SQL.']));
}

$stmt->bind_param("s", $searchTerm);
$stmt->execute();
$result = $stmt->get_result();
$items = $result->fetch_all(MYSQLI_ASSOC);

echo json_encode($items);

$stmt->close();
$conn->close();

// Termina esplicitamente lo script per assicurarsi che nient'altro venga inviato
exit;
?>