<?php
/* Command-line tool to create a login user or reset a password. Refuses to run from a web request.

   Local (XAMPP):   C:\xampp\php\php.exe api\create-user.php "Full Name" username password
   Hash only:       C:\xampp\php\php.exe api\create-user.php --hash password
                    (prints a bcrypt hash you can paste into the `password` column in phpMyAdmin,
                     useful on hosting where you have no command line)
*/
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }

if (($argv[1] ?? '') === '--hash') {
    if (!isset($argv[2])) exit("Usage: php create-user.php --hash <password>\n");
    echo password_hash($argv[2], PASSWORD_DEFAULT), "\n";
    exit;
}

if (count($argv) !== 4) exit("Usage: php create-user.php \"Full Name\" username password\n");
[, $name, $username, $password] = $argv;
$username = strtolower(trim($username));
if ($username === '' || strlen($username) > 50 || trim($name) === '' || strlen($password) < 8) exit("Name and username are required; password must be at least 8 characters.\n");

$c = require __DIR__ . '/config.php';
$pdo = new PDO("mysql:host={$c['db_host']};dbname={$c['db_name']};charset=utf8mb4", $c['db_user'], $c['db_pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$pdo->prepare('INSERT INTO users (name, username, password) VALUES (?,?,?) ON DUPLICATE KEY UPDATE name = VALUES(name), password = VALUES(password)')
    ->execute([trim($name), $username, password_hash($password, PASSWORD_DEFAULT)]);
echo "User '$username' saved.\n";
