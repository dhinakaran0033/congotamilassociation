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

// Always run a hash check so response time doesn't reveal whether the username exists
$hash = $user['password'] ?? '$2y$10$usesomesillystringforsaltvalidhashxxxxxxxxxxxxxxxxxxxxxx';
if (password_verify($password, $hash) && $user) {
    session_regenerate_id(true);
    $_SESSION['admin'] = true;
    $_SESSION['userid'] = (int)$user['userid'];
    $_SESSION['name'] = $user['name'];
    if (password_needs_rehash($user['password'], PASSWORD_DEFAULT)) {
        db()->prepare('UPDATE users SET password = ? WHERE userid = ?')->execute([password_hash($password, PASSWORD_DEFAULT), $user['userid']]);
    }
    out(['admin' => true, 'name' => $user['name']]);
}
sleep(1); // slows down password guessing
out(['admin' => false, 'error' => 'Invalid username or password.'], 401);
