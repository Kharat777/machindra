<?php
/*
 * FasalDoctor — Diagnostic Test File
 * Upload this to public_html/test.php
 * Open: yourdomain.com/test.php
 * DELETE after fixing!
 */
header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html>
<head>
<title>FasalDoctor Diagnostic</title>
<style>
body{font-family:monospace;padding:20px;background:#f0fdf4;color:#111}
h2{color:#14532d;margin-bottom:20px}
.ok{color:#15803d;font-weight:bold}
.fail{color:#dc2626;font-weight:bold}
.warn{color:#d97706;font-weight:bold}
.box{background:#fff;border:1px solid #d1fae5;border-radius:8px;padding:16px;margin:12px 0}
.box h3{color:#14532d;margin-bottom:10px;font-size:14px}
pre{font-size:13px;line-height:1.7;white-space:pre-wrap;word-break:break-word}
.test{padding:6px 0;border-bottom:1px solid #f0fdf4}
</style>
</head>
<body>
<h2>🌾 FasalDoctor — Server Diagnostic</h2>

<div class="box">
<h3>📁 File Paths</h3>
<pre>
<?php
echo "DOCUMENT_ROOT: " . $_SERVER['DOCUMENT_ROOT'] . "\n";
echo "Script file:   " . __FILE__ . "\n";
echo "Script dir:    " . __DIR__ . "\n";
echo "Request URI:   " . $_SERVER['REQUEST_URI'] . "\n";
echo "HTTP Host:     " . $_SERVER['HTTP_HOST'] . "\n";
?>
</pre>
</div>

<div class="box">
<h3>⚙️ Config.php Check</h3>
<pre>
<?php
// Try to find config.php
$config_paths = [
    __DIR__ . '/config.php',
    $_SERVER['DOCUMENT_ROOT'] . '/config.php',
    dirname(__DIR__) . '/config.php',
];

$config_found = false;
foreach ($config_paths as $path) {
    if (file_exists($path)) {
        echo "<span class='ok'>✅ Found: $path</span>\n";
        $config_found = $path;
        break;
    } else {
        echo "<span class='fail'>❌ Not found: $path</span>\n";
    }
}

if ($config_found) {
    require_once $config_found;
    echo "\n";
    echo "DB_HOST: " . (defined('DB_HOST') ? DB_HOST : 'NOT SET') . "\n";
    echo "DB_NAME: " . (defined('DB_NAME') ? DB_NAME : 'NOT SET') . "\n";
    echo "DB_USER: " . (defined('DB_USER') ? DB_USER : 'NOT SET') . "\n";
    echo "DB_PASS: " . (defined('DB_PASS') ? (strlen(DB_PASS) > 3 ? '***SET***' : '❌ EMPTY') : 'NOT SET') . "\n";
    echo "\n";
    
    // Check GROQ key
    if (defined('GROQ_API_KEY')) {
        $key = GROQ_API_KEY;
        if (str_starts_with($key, 'gsk_') && strlen($key) > 10 && $key !== 'gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx') {
            echo "<span class='ok'>✅ GROQ_API_KEY: Set correctly (" . substr($key, 0, 8) . "...)</span>\n";
        } else {
            echo "<span class='fail'>❌ GROQ_API_KEY: Not properly set — Value: " . htmlspecialchars(substr($key, 0, 20)) . "</span>\n";
        }
    } else {
        echo "<span class='fail'>❌ GROQ_API_KEY: NOT DEFINED</span>\n";
    }
    
    // Check HF URL
    if (defined('HF_SPACE_URL') && !empty(HF_SPACE_URL) && HF_SPACE_URL !== 'https://YOUR_HF_USERNAME-fasaldoctor-ai.hf.space') {
        echo "<span class='ok'>✅ HF_SPACE_URL: " . htmlspecialchars(HF_SPACE_URL) . "</span>\n";
    } else {
        echo "<span class='warn'>⚠️ HF_SPACE_URL: Not configured (OK if model not deployed yet)</span>\n";
    }
}
?>
</pre>
</div>

<div class="box">
<h3>🗄️ Database Check</h3>
<pre>
<?php
if ($config_found) {
    try {
        $pdo = new PDO(
            'mysql:host='.DB_HOST.';dbname='.DB_NAME.';charset=utf8mb4',
            DB_USER, DB_PASS,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        echo "<span class='ok'>✅ Database connected!</span>\n\n";
        
        $tables = ['users','otps','blogs','disease_cache','analysis_logs','contact_messages'];
        foreach ($tables as $t) {
            try {
                $count = $pdo->query("SELECT COUNT(*) FROM `$t`")->fetchColumn();
                echo "<span class='ok'>✅ Table '$t': $count rows</span>\n";
            } catch (Exception $e) {
                echo "<span class='fail'>❌ Table '$t': MISSING — Run setup.sql in phpMyAdmin</span>\n";
            }
        }
    } catch (PDOException $e) {
        echo "<span class='fail'>❌ Database FAILED: " . htmlspecialchars($e->getMessage()) . "</span>\n\n";
        echo "Fix: Check DB_NAME, DB_USER, DB_PASS in config.php\n";
        echo "Remember Hostinger adds prefix: u123456789_yourname\n";
    }
}
?>
</pre>
</div>

<div class="box">
<h3>🔌 API Files Check</h3>
<pre>
<?php
$api_files = [
    'api/ai/analyze.php'       => 'Main AI Analysis',
    'api/users/send-otp.php'   => 'OTP Send',
    'api/users/verify-otp.php' => 'OTP Verify',
    'api/blog/list.php'        => 'Blog List',
    'api/mandi.php'            => 'Mandi Prices',
    'api/contact.php'          => 'Contact Form',
    'api/health/index.php'     => 'Health Check',
];

foreach ($api_files as $file => $name) {
    $path = __DIR__ . '/' . $file;
    if (file_exists($path)) {
        echo "<span class='ok'>✅ $file ($name)</span>\n";
    } else {
        echo "<span class='fail'>❌ $file ($name) — FILE MISSING!</span>\n";
    }
}
?>
</pre>
</div>

<div class="box">
<h3>🌐 Live API Test</h3>
<pre>
<?php
// Test analyze.php directly with a simple POST
$test_url = 'http://' . $_SERVER['HTTP_HOST'] . '/api/ai/analyze.php';
echo "Testing: $test_url\n\n";

$ch = curl_init($test_url);
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => ['crop' => 'Tomato', 'problem' => 'test', 'lang' => 'en'],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 15,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_FOLLOWLOCATION => true,
]);
$resp = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$err  = curl_error($ch);
curl_close($ch);

echo "HTTP Status: $code\n";
if ($err) echo "<span class='fail'>cURL Error: $err</span>\n";
echo "Response (first 500 chars):\n";
echo htmlspecialchars(substr($resp ?: 'EMPTY', 0, 500)) . "\n";

// Decode JSON
$json = json_decode($resp, true);
if ($json) {
    if (!empty($json['ok'])) {
        echo "\n<span class='ok'>✅ API is working! AI answer received.</span>\n";
    } elseif (!empty($json['error'])) {
        echo "\n<span class='fail'>❌ API error: " . htmlspecialchars($json['error']) . "</span>\n";
    }
} else {
    echo "\n<span class='fail'>❌ Response is not valid JSON — possible PHP error above</span>\n";
}
?>
</pre>
</div>

<div class="box">
<h3>🔧 PHP Info</h3>
<pre>
<?php
echo "PHP Version: " . PHP_VERSION . "\n";
echo "cURL:        " . (function_exists('curl_init') ? '✅ Available' : '❌ Missing') . "\n";
echo "PDO MySQL:   " . (extension_loaded('pdo_mysql') ? '✅ Available' : '❌ Missing') . "\n";
echo "JSON:        " . (function_exists('json_encode') ? '✅ Available' : '❌ Missing') . "\n";
echo "File Uploads:" . (ini_get('file_uploads') ? '✅ Enabled' : '❌ Disabled') . "\n";
echo "Upload Max:  " . ini_get('upload_max_filesize') . "\n";
?>
</pre>
</div>

<div class="box" style="background:#fef9c3;border-color:#fde047">
<h3>🗑️ IMPORTANT — Delete this file after fixing!</h3>
<pre>Delete public_html/test.php from Hostinger File Manager after diagnosis is done.
It exposes server information.</pre>
</div>

</body>
</html>
