<?php
require __DIR__ . '/bootstrap.php';
$pdo = db();

if (method() === 'GET') {
    $rows = $pdo->query('SELECT id, title, title_ta, description, description_ta FROM announcements ORDER BY id DESC')->fetchAll();
    out(array_map(fn($r) => [
        'id' => (int)$r['id'], 'title' => $r['title'], 'titleTa' => $r['title_ta'],
        'description' => $r['description'], 'descriptionTa' => $r['description_ta'],
    ], $rows));
}

require_admin();

if (method() === 'POST') {
    $pdo->prepare('INSERT INTO announcements (title, description) VALUES (?,?)')->execute([text('title', 150), text('description', 500)]);
    out(['id' => (int)$pdo->lastInsertId()], 201);
}

if (method() === 'DELETE') {
    $pdo->prepare('DELETE FROM announcements WHERE id = ?')->execute([id_param()]);
    out(['ok' => true]);
}

out(['error' => 'Method not allowed'], 405);
