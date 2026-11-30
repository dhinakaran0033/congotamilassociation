<?php
require __DIR__ . '/bootstrap.php';

if (method() === 'GET') out(['admin' => !empty($_SESSION['admin']), 'name' => $_SESSION['name'] ?? null]);
if (method() !== 'POST') out(['error' => 'Method not allowed'], 405);

if (($_POST['action'] ?? '') === 'logout') {
    $_SESSION = [];
    session_destroy();
    out(['admin' => false]);
}

$username = strtolower(trim((string)($_POST['username'] ?? '')));
$password = (string)($_POST['password'] ?? '');

$st = db()->prepare('SELECT userid, name, password FROM users WHERE username = ?');
$st->execute([$username]);
$user = $st->fetch();

$stored = $user ? trim((string)$user['password']) : '';
$legacy = $user && password_get_info($stored)['algo'] === null; // not a hash: password was typed in by hand
if ($legacy) {
    $ok = hash_equals($stored, $password);
} else {
    // Always run a hash check so response time doesn't reveal whether the username exists
    $ok = password_verify($password, $user ? $stored : '$2y$10$usesomesillystringforsaltvalidhashxxxxxxxxxxxxxxxxxxxxxx') && $user;
}
if ($ok) {
    session_regenerate_id(true);
    $_SESSION['admin'] = true;
    $_SESSION['userid'] = (int)$user['userid'];
    $_SESSION['name'] = $user['name'];
    // A hand-typed plain-text password is replaced by a bcrypt hash on its first successful login
    if ($legacy || password_needs_rehash($stored, PASSWORD_DEFAULT)) {
        db()->prepare('UPDATE users SET password = ? WHERE userid = ?')->execute([password_hash($password, PASSWORD_DEFAULT), $user['userid']]);
    }
    out(['admin' => true, 'name' => $user['name']]);
}
sleep(1); // slows down password guessing
out(['admin' => false, 'error' => 'Invalid username or password.'], 401);
