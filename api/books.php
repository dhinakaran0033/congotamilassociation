<?php
require __DIR__ . '/bootstrap.php';
$pdo = db();

if (method() === 'GET') {
    $rows = $pdo->query('SELECT id, title, description, image_path, pdf_path FROM books ORDER BY id DESC')->fetchAll();
    out(array_map(fn($r) => [
        'id' => (int)$r['id'], 'title' => $r['title'],
        'description' => $r['description'],
        'imageUrl' => $r['image_path'], 'pdfUrl' => $r['pdf_path'],
    ], $rows));
}

require_admin();

if (method() === 'POST' && isset($_GET['id'])) {   // update; cover image and PDF are optional (kept if not re-uploaded)
    $id = id_param();
    $st = $pdo->prepare('SELECT image_path, pdf_path FROM books WHERE id = ?');
    $st->execute([$id]);
    $old = $st->fetch();
    if (!$old) throw new UserError('Book not found.');
    $title = text('title', 150);
    $description = text('description', 500);
    $image = $old['image_path']; $pdf = $old['pdf_path'];
    $newImg = $newPdf = null;
    $has = fn($f) => isset($_FILES[$f]) && $_FILES[$f]['error'] !== UPLOAD_ERR_NO_FILE;
    try {
        if ($has('image')) $image = $newImg = save_image('image', 'covers');
        if ($has('pdf')) $pdf = $newPdf = save_upload('pdf', ['application/pdf' => 'pdf'], 25 << 20, 'pdfs');
        $pdo->prepare('UPDATE books SET title = ?, description = ?, image_path = ?, pdf_path = ? WHERE id = ?')
            ->execute([$title, $description, $image, $pdf, $id]);
    } catch (Throwable $e) { delete_file($newImg); delete_file($newPdf); throw $e; }
    if ($newImg) delete_file($old['image_path']);
    if ($newPdf) delete_file($old['pdf_path']);
    out(['ok' => true]);
}

if (method() === 'POST') {
    $title = text('title', 150);
    $description = text('description', 500);
    $image = $pdf = null;
    try {
        $image = save_image('image', 'covers');
        $pdf = save_upload('pdf', ['application/pdf' => 'pdf'], 25 << 20, 'pdfs');
        $pdo->prepare('INSERT INTO books (title, description, image_path, pdf_path) VALUES (?,?,?,?)')
            ->execute([$title, $description, $image, $pdf]);
    } catch (Throwable $e) { delete_file($image); delete_file($pdf); throw $e; }
    out(['id' => (int)$pdo->lastInsertId()], 201);
}

if (method() === 'DELETE') {
    $id = id_param();
    $st = $pdo->prepare('SELECT image_path, pdf_path FROM books WHERE id = ?');
    $st->execute([$id]);
    if ($row = $st->fetch()) {
        $pdo->prepare('DELETE FROM books WHERE id = ?')->execute([$id]);
        delete_file($row['image_path']); delete_file($row['pdf_path']);
    }
    out(['ok' => true]);
}

out(['error' => 'Method not allowed'], 405);
