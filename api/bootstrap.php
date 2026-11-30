<?php
declare(strict_types=1);

/* Shared helpers for every API endpoint: JSON output, DB connection, admin session, safe uploads. */

class UserError extends Exception {}

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

session_set_cookie_params([
    'lifetime' => 0, 'path' => '/', 'httponly' => true,
    'samesite' => 'Lax',                       // browser will not send the cookie on cross-site POST/DELETE
    'secure'   => !empty($_SERVER['HTTPS']),
]);
session_start();

function out($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

set_exception_handler(function (Throwable $e) {
    if ($e instanceof UserError) out(['error' => $e->getMessage()], 400);
    error_log($e);
    out(['error' => 'Server error. Check the PHP error log.'], 500);
});

function config(): array {
    static $c;
    return $c ??= require __DIR__ . '/config.php';
}

function db(): PDO {
    static $pdo;
    if (!$pdo) {
        $c = config();
        $pdo = new PDO("mysql:host={$c['db_host']};dbname={$c['db_name']};charset=utf8mb4", $c['db_user'], $c['db_pass'], [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
    return $pdo;
}

function require_admin(): void {
    if (empty($_SESSION['admin'])) out(['error' => 'Please log in as admin.'], 401);
}

function text(string $key, int $max, bool $required = true): string {
    $v = trim((string)($_POST[$key] ?? ''));
    if ($required && $v === '') throw new UserError(ucfirst($key) . ' is required.');
    if (mb_strlen($v) > $max) throw new UserError(ucfirst($key) . " must be $max characters or fewer.");
    return $v;
}

/* Validates by real file content (not the browser-supplied type) and stores under uploads/<dir>/ with a random name. */
function save_upload(string $field, array $types, int $maxBytes, string $dir): string {
    $f = $_FILES[$field] ?? null;
    if (!$f || $f['error'] === UPLOAD_ERR_NO_FILE) throw new UserError("Please choose a file for '$field'.");
    if ($f['error'] === UPLOAD_ERR_INI_SIZE || $f['error'] === UPLOAD_ERR_FORM_SIZE || $f['size'] > $maxBytes)
        throw new UserError("'$field' is too large (max " . round($maxBytes / 1048576) . ' MB).');
    if ($f['error'] !== UPLOAD_ERR_OK) throw new UserError("Upload of '$field' failed.");
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    if (!isset($types[$mime])) throw new UserError("'$field' is not an allowed file type.");
    $name = bin2hex(random_bytes(12)) . '.' . $types[$mime];
    if (!move_uploaded_file($f['tmp_name'], __DIR__ . "/../uploads/$dir/$name")) throw new UserError("Could not store '$field'.");
    return "uploads/$dir/$name";
}

function save_image(string $field, string $dir): string {
    return save_upload($field, ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'], 5 << 20, $dir);
}

/* Only ever deletes files we created inside uploads/ (seed images under images/ are left alone). */
function delete_file(?string $path): void {
    if ($path && preg_match('#^uploads/(covers|pdfs|events)/[a-f0-9]+\.[a-z]+$#', $path)) @unlink(__DIR__ . '/../' . $path);
}

function method(): string { return $_SERVER['REQUEST_METHOD']; }
function id_param(): int { $id = (int)($_GET['id'] ?? 0); if ($id < 1) throw new UserError('Missing id.'); return $id; }
