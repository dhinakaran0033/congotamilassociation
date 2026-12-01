<?php
require __DIR__ . '/bootstrap.php';
$pdo = db();

if (method() === 'GET') {
    $rows = $pdo->query('SELECT id, event_date, title, title_ta, description, description_ta, image_path, photos_url FROM events ORDER BY event_date DESC, id DESC')->fetchAll();
    out(array_map(fn($r) => [
        'id' => (int)$r['id'], 'date' => $r['event_date'], 'title' => $r['title'], 'titleTa' => $r['title_ta'],
        'description' => $r['description'], 'descriptionTa' => $r['description_ta'],
        'imageUrl' => $r['image_path'], 'photosUrl' => $r['photos_url'],
    ], $rows));
}

require_admin();

if (method() === 'POST' && isset($_GET['id'])) {   // update; image is optional (kept if not re-uploaded)
    $id = id_param();
    $st = $pdo->prepare('SELECT image_path FROM events WHERE id = ?');
    $st->execute([$id]);
    $old = $st->fetch();
    if (!$old) throw new UserError('Event not found.');
    $date = text('date', 10);
    $d = DateTime::createFromFormat('Y-m-d', $date);
    if (!$d || $d->format('Y-m-d') !== $date) throw new UserError('Invalid event date.');
    $title = text('title', 150);
    $description = text('description', 600);
    $photos = text('photosUrl', 500, false);
    if ($photos !== '' && !preg_match('#^https?://#i', $photos)) throw new UserError('Photos link must start with http:// or https://');
    $hasNew = isset($_FILES['image']) && $_FILES['image']['error'] !== UPLOAD_ERR_NO_FILE;
    $image = $hasNew ? save_image('image', 'events') : $old['image_path'];
    try {
        $pdo->prepare('UPDATE events SET event_date = ?, title = ?, description = ?, title_ta = NULL, description_ta = NULL, image_path = ?, photos_url = ? WHERE id = ?')
            ->execute([$date, $title, $description, $image, $photos !== '' ? $photos : null, $id]);
    } catch (Throwable $e) { if ($hasNew) delete_file($image); throw $e; }
    if ($hasNew) delete_file($old['image_path']);
    out(['ok' => true]);
}

if (method() === 'POST') {
    $date = text('date', 10);
    $d = DateTime::createFromFormat('Y-m-d', $date);
    if (!$d || $d->format('Y-m-d') !== $date) throw new UserError('Invalid event date.');
    $title = text('title', 150);
    $description = text('description', 600);
    $photos = text('photosUrl', 500, false);
    if ($photos !== '' && !preg_match('#^https?://#i', $photos)) throw new UserError('Photos link must start with http:// or https://');
    $image = save_image('image', 'events');
    try {
        $pdo->prepare('INSERT INTO events (event_date, title, description, image_path, photos_url) VALUES (?,?,?,?,?)')
            ->execute([$date, $title, $description, $image, $photos !== '' ? $photos : null]);
    } catch (Throwable $e) { delete_file($image); throw $e; }
    out(['id' => (int)$pdo->lastInsertId()], 201);
}

if (method() === 'DELETE') {
    $id = id_param();
    $st = $pdo->prepare('SELECT image_path FROM events WHERE id = ?');
    $st->execute([$id]);
    if ($row = $st->fetch()) {
        $pdo->prepare('DELETE FROM events WHERE id = ?')->execute([$id]);
        delete_file($row['image_path']);
    }
    out(['ok' => true]);
}

out(['error' => 'Method not allowed'], 405);
