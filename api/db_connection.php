<?php
// /api/db_connection.php

// Includi il file con le credenziali.
// Se il file non esiste, lo script si bloccherà per sicurezza.
require_once 'credential.php';

// Crea la connessione al database usando le variabili dal file credential.php
$conn = new mysqli($host, $username, $password, $dbname);

// Controlla se la connessione è fallita.
// L'errore verrà gestito dagli script che includono questo file.
if ($conn->connect_error) {
    // In un ambiente di produzione, sarebbe meglio loggare l'errore invece di mostrarlo.
    // Per ora, lo lasciamo gestire dagli script che lo chiamano.
}
?>