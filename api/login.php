<?php
// /api/login.php

error_reporting(0);
header('Content-Type: application/json');

session_start();
require_once 'db_connection.php';

if ($conn->connect_error) {
    die(json_encode(['success' => false, 'message' => 'Errore di connessione al database.']));
}

$data = json_decode(file_get_contents('php://input'), true);
$username = $data['username'] ?? '';
$password = $data['password'] ?? '';

if (empty($username) || empty($password)) {
    die(json_encode(['success' => false, 'message' => 'Username e password sono obbligatori.']));
}

$stmt = $conn->prepare("SELECT password FROM login WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if ($user = $result->fetch_assoc()) {
    if (password_verify($password, $user['password'])) {
        $_SESSION['loggedin'] = true;
        $_SESSION['username'] = $username;
        echo json_encode(['success' => true, 'message' => 'Login effettuato con successo.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Credenziali non valide.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Credenziali non valide.']);
}

$stmt->close();
$conn->close();
exit;
?>