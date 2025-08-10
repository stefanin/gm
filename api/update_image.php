<?php
error_reporting(0);
header('Content-Type: application/json');

session_start();
if (!isset($_SESSION['loggedin']) || $_SESSION['loggedin'] !== true) {
    http_response_code(401);
    die(json_encode(['error' => 'Non autorizzato']));
}

require_once 'db_connection.php';

if (isset($_FILES['image']) && isset($_POST['id'])) {
    $id = $_POST['id'];
    $image = $_FILES['image'];
    
    $targetDir = "../img/";
    // Crea la cartella img se non esiste
    if (!is_dir($targetDir)) {
        mkdir($targetDir, 0755, true);
    }

    $imageFileType = strtolower(pathinfo($image["name"], PATHINFO_EXTENSION));
    $newFileName = uniqid('img_', true) . '.' . $imageFileType;
    $targetFile = $targetDir . $newFileName;

    if ($image['size'] > 5000000) { // 5MB
        die(json_encode(['success' => false, 'message' => 'File troppo grande.']));
    }
    $allowedTypes = ['jpg', 'jpeg', 'png', 'gif'];
    if (!in_array($imageFileType, $allowedTypes)) {
        die(json_encode(['success' => false, 'message' => 'Formato file non permesso.']));
    }

    if (move_uploaded_file($image['tmp_name'], $targetFile)) {
        $stmt = $conn->prepare("UPDATE mag SET img = ? WHERE id = ?");
        $stmt->bind_param("si", $newFileName, $id);
        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Immagine caricata.', 'filePath' => $newFileName]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Errore aggiornamento database.']);
        }
        $stmt->close();
    } else {
        echo json_encode(['success' => false, 'message' => 'Errore durante il caricamento del file.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Dati mancanti.']);
}

$conn->close();
exit;
?>