<?php
/* ============================================================
   FasalDoctor AI — config.php
   EDIT ONLY THE LINES MARKED WITH ← CHANGE THIS
   ============================================================ */

// ── DATABASE ───────────────────────────────────────────────
define('DB_HOST', 'localhost');
define('DB_NAME', 'u123456789_fasaldoctor');   // ← CHANGE THIS (Hostinger DB name)
define('DB_USER', 'u123456789_fdadmin');        // ← CHANGE THIS (Hostinger DB user)
define('DB_PASS', 'YourDBPassword123!');        // ← CHANGE THIS (your DB password)
define('DB_CHARSET', 'utf8mb4');

// ── GROQ AI — FREE ─────────────────────────────────────────
// Get free key: console.groq.com → Sign Up → API Keys → Create
define('GROQ_API_KEY', 'gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx');  // ← CHANGE THIS
define('GROQ_MODEL',   'llama-3.3-70b-versatile');

// ── HUGGING FACE — your trained AI model ──────────────────
// After deploying to Hugging Face, paste your Space URL here
// Example: https://john-fasaldoctor-ai.hf.space
define('HF_SPACE_URL', 'https://YOUR_HF_USERNAME-fasaldoctor-ai.hf.space'); // ← CHANGE THIS

// ── GOOGLE CUSTOM SEARCH — FREE 100/day ──────────────────
// console.cloud.google.com → Credentials → API Key
define('GOOGLE_API_KEY', '');   // ← optional, leave empty if not configured
// cse.google.com → New Search Engine → ID
define('GOOGLE_CSE_ID',  '');   // ← optional, leave empty if not configured

// ── MANDI PRICES — data.gov.in FREE ──────────────────────
define('DATAGOV_API_KEY', ''); // ← optional, leave empty for sample data

// ── SMS OTP ───────────────────────────────────────────────
// Leave empty → OTP shown on screen (testing mode)
// Set to 'fast2sms' or 'msg91' for real SMS
define('SMS_PROVIDER', '');
define('SMS_API_KEY',  '');

// ── SITE CONFIG ───────────────────────────────────────────
define('SITE_NAME',      'FasalDoctor AI');
define('ADMIN_EMAIL',    'admin@yourdomain.com');
define('OTP_EXPIRY_MIN', 10);
define('OTP_TEST_MODE',  true);   // true = show OTP on screen
define('CACHE_DAYS',     30);

// ════════════════════════════════════════════════════════════
// DO NOT EDIT BELOW THIS LINE
// ════════════════════════════════════════════════════════════

// Auto-detect config path so require_once works from any subfolder
if (!defined('ROOT_PATH')) {
    define('ROOT_PATH', __DIR__);
}

// ── DB Connection ─────────────────────────────────────────
function getDB(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    try {
        $pdo = new PDO(
            'mysql:host='.DB_HOST.';dbname='.DB_NAME.';charset='.DB_CHARSET,
            DB_USER, DB_PASS,
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]
        );
    } catch (PDOException $e) {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode([
            'ok'    => false,
            'error' => 'Database connection failed. Fix DB_NAME, DB_USER, DB_PASS in config.php',
            'debug' => $e->getMessage()
        ]);
        exit;
    }
    return $pdo;
}

// ── JSON Response ─────────────────────────────────────────
function jsonOut(array $data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('X-Content-Type-Options: nosniff');
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// ── CORS for all API files ────────────────────────────────
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;
