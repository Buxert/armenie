<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

$isHttps = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
session_set_cookie_params([
    'httponly' => true,
    'secure' => $isHttps,
    'samesite' => 'Strict',
]);
session_start();

function respond(int $status, array $data): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function requestData(): array
{
    $data = json_decode(file_get_contents('php://input') ?: '', true);
    if (!is_array($data)) {
        respond(400, ['error' => 'Ongeldige aanvraag.']);
    }
    return $data;
}

function requireAuthentication(): void
{
    if (empty($_SESSION['authenticated'])) {
        respond(401, ['error' => 'Log eerst in om de gedeelde reis-app te gebruiken.']);
    }
}

function requireCsrfToken(): void
{
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf_token'] ?? '';
    if ($expected === '' || !is_string($provided) || !hash_equals($expected, $provided)) {
        respond(403, ['error' => 'Beveiligingscontrole mislukt. Vernieuw de pagina en probeer opnieuw.']);
    }
}

try {
    $configPath = __DIR__ . '/config.php';
    if (!is_file($configPath)) {
        respond(503, ['error' => 'Configuratie ontbreekt. Stel config.php in.']);
    }
    $config = require $configPath;
    $dbConfig = $config['database'] ?? [];
    foreach (['host', 'name', 'user', 'password'] as $key) {
        if (!isset($dbConfig[$key]) || str_starts_with((string)$dbConfig[$key], 'VUL_HIER_')) {
            respond(503, ['error' => 'Database-instellingen ontbreken in config.php.']);
        }
    }
    if (
        empty($config['shared_password']) ||
        str_starts_with((string)$config['shared_password'], 'VERVANG_DOOR_')
    ) {
        respond(503, ['error' => 'Stel eerst een gedeeld wachtwoord in config.php in.']);
    }

    $dsn = sprintf(
        'mysql:host=%s;dbname=%s;charset=utf8mb4',
        $dbConfig['host'],
        $dbConfig['name']
    );
    $pdo = new PDO($dsn, $dbConfig['user'], $dbConfig['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS highlights (
            id VARCHAR(80) NOT NULL PRIMARY KEY,
            name VARCHAR(80) NOT NULL,
            description VARCHAR(500) NOT NULL DEFAULT \'\',
            color CHAR(7) NOT NULL DEFAULT \'#bd694e\',
            lat DOUBLE NOT NULL,
            lng DOUBLE NOT NULL,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS map_settings (
            setting_key VARCHAR(40) NOT NULL PRIMARY KEY,
            setting_value VARCHAR(40) NOT NULL
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $addressColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'highlights' AND COLUMN_NAME = 'address'"
    )->fetchColumn();
    if ((int)$addressColumn === 0) {
        $pdo->exec('ALTER TABLE highlights ADD COLUMN address VARCHAR(200) NOT NULL DEFAULT \'\' AFTER name');
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS travel_posts (
            id CHAR(32) NOT NULL PRIMARY KEY,
            post_date DATE NOT NULL,
            title VARCHAR(120) NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX travel_posts_date (post_date, created_at)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS travel_photos (
            id CHAR(32) NOT NULL PRIMARY KEY,
            post_id CHAR(32) NOT NULL,
            mime_type VARCHAR(30) NOT NULL,
            image_data MEDIUMBLOB NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX travel_photos_post (post_id),
            CONSTRAINT travel_photos_post_fk FOREIGN KEY (post_id)
                REFERENCES travel_posts (id) ON DELETE CASCADE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );

    $action = $_GET['action'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($action === 'session' && $method === 'GET') {
        $_SESSION['csrf_token'] ??= bin2hex(random_bytes(32));
        respond(200, [
            'authenticated' => !empty($_SESSION['authenticated']),
            'csrfToken' => $_SESSION['csrf_token'],
        ]);
    }

    if ($action === 'login' && $method === 'POST') {
        requireCsrfToken();
        $now = time();
        if (($now - (int)($_SESSION['login_window'] ?? 0)) > 900) {
            $_SESSION['login_window'] = $now;
            $_SESSION['login_attempts'] = 0;
        }
        if ((int)($_SESSION['login_attempts'] ?? 0) >= 10) {
            respond(429, ['error' => 'Te veel inlogpogingen. Wacht 15 minuten en probeer opnieuw.']);
        }

        $input = requestData();
        $password = $input['password'] ?? null;
        if (!is_string($password) || !hash_equals((string)$config['shared_password'], $password)) {
            $_SESSION['login_attempts'] = (int)($_SESSION['login_attempts'] ?? 0) + 1;
            respond(401, ['error' => 'Wachtwoord klopt niet.']);
        }

        session_regenerate_id(true);
        $_SESSION['authenticated'] = true;
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        unset($_SESSION['login_attempts'], $_SESSION['login_window']);
        respond(200, ['authenticated' => true, 'csrfToken' => $_SESSION['csrf_token']]);
    }

    if ($action === 'logout' && $method === 'POST') {
        requireAuthentication();
        requireCsrfToken();
        $_SESSION = [];
        session_destroy();
        respond(200, ['authenticated' => false]);
    }

    requireAuthentication();

    if ($action === 'journal-photo' && $method === 'GET') {
        $id = $_GET['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id)) {
            respond(400, ['error' => 'Ongeldige foto-ID.']);
        }
        $statement = $pdo->prepare('SELECT mime_type, image_data FROM travel_photos WHERE id = ?');
        $statement->execute([$id]);
        $photo = $statement->fetch();
        if (!$photo) {
            respond(404, ['error' => 'Foto niet gevonden.']);
        }
        header_remove('Content-Type');
        header('Content-Type: ' . $photo['mime_type']);
        header('Content-Length: ' . strlen($photo['image_data']));
        header('Content-Disposition: inline; filename="reisfoto-' . $id . '"');
        header('Cache-Control: private, no-store');
        echo $photo['image_data'];
        exit;
    }

    if ($action === 'journal' && $method === 'GET') {
        $posts = $pdo->query(
            'SELECT id, post_date, title, content, created_at
             FROM travel_posts ORDER BY post_date DESC, created_at DESC'
        )->fetchAll();
        foreach ($posts as &$post) {
            $post['photos'] = [];
        }
        unset($post);
        $photos = $pdo->query('SELECT id, post_id FROM travel_photos ORDER BY created_at')
            ->fetchAll();
        $postsById = [];
        foreach ($posts as $index => $post) {
            $postsById[$post['id']] = $index;
        }
        foreach ($photos as $photo) {
            if (isset($postsById[$photo['post_id']])) {
                $posts[$postsById[$photo['post_id']]]['photos'][] = ['id' => $photo['id']];
            }
        }
        respond(200, ['posts' => $posts]);
    }

    if ($action === 'journal-save' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $date = $input['date'] ?? null;
        $titleValue = $input['title'] ?? null;
        $contentValue = $input['content'] ?? null;
        if (!is_string($date) || !is_string($titleValue) || !is_string($contentValue)) {
            respond(400, ['error' => 'Datum, titel en verslag moeten tekst zijn.']);
        }
        $parsedDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
        if ($parsedDate === false || $parsedDate->format('Y-m-d') !== $date) {
            respond(400, ['error' => 'Vul een geldige datum in.']);
        }
        $title = trim($titleValue);
        $content = trim($contentValue);
        if ($title === '' || mb_strlen($title) > 120 || $content === '' || mb_strlen($content) > 10000) {
            respond(400, ['error' => 'Titel is verplicht (maximaal 120 tekens); verslag is verplicht (maximaal 10.000 tekens).']);
        }

        $id = bin2hex(random_bytes(16));
        $statement = $pdo->prepare(
            'INSERT INTO travel_posts (id, post_date, title, content) VALUES (?, ?, ?, ?)'
        );
        $statement->execute([$id, $date, $title, $content]);
        respond(201, ['id' => $id]);
    }

    if ($action === 'journal-photo-upload' && $method === 'POST') {
        requireCsrfToken();
        $postId = $_POST['postId'] ?? '';
        $photoId = $_POST['photoId'] ?? '';
        if (!is_string($postId) || !preg_match('/^[a-f0-9]{32}$/', $postId)) {
            respond(400, ['error' => 'Ongeldige reisverslag-ID.']);
        }
        if (!is_string($photoId) || !preg_match('/^[a-f0-9]{32}$/', $photoId)) {
            respond(400, ['error' => 'Ongeldige foto-ID.']);
        }
        $postExists = $pdo->prepare('SELECT 1 FROM travel_posts WHERE id = ?');
        $postExists->execute([$postId]);
        if (!$postExists->fetchColumn()) {
            respond(404, ['error' => 'Reisverslag niet gevonden.']);
        }
        $existingPhoto = $pdo->prepare('SELECT post_id FROM travel_photos WHERE id = ?');
        $existingPhoto->execute([$photoId]);
        $existingPhotoPostId = $existingPhoto->fetchColumn();
        if ($existingPhotoPostId !== false) {
            if ($existingPhotoPostId !== $postId) {
                respond(409, ['error' => 'Deze foto-ID is al in gebruik.']);
            }
            respond(200, ['uploaded' => true]);
        }
        $photoCount = $pdo->prepare('SELECT COUNT(*) FROM travel_photos WHERE post_id = ?');
        $photoCount->execute([$postId]);
        if ((int)$photoCount->fetchColumn() >= 5) {
            respond(400, ['error' => 'Per reisverslag kun je maximaal 5 foto’s toevoegen.']);
        }
        $upload = $_FILES['photo'] ?? null;
        if (
            !is_array($upload) ||
            !isset($upload['error'], $upload['tmp_name']) ||
            !is_int($upload['error']) ||
            !is_string($upload['tmp_name'])
        ) {
            respond(400, ['error' => 'Selecteer een foto om te uploaden.']);
        }
        if ($upload['error'] !== UPLOAD_ERR_OK) {
            $status = in_array($upload['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) ? 413 : 400;
            respond($status, ['error' => 'De foto kon niet worden ontvangen. Kies een kleinere foto en probeer opnieuw.']);
        }
        if (!is_uploaded_file($upload['tmp_name'])) {
            respond(400, ['error' => 'Ongeldig foto-uploadbestand.']);
        }
        $imageData = file_get_contents($upload['tmp_name']);
        if ($imageData === false || strlen($imageData) === 0 || strlen($imageData) > 2097152) {
            respond(413, ['error' => 'De foto is te groot. Gebruik een foto van maximaal 2 MB.']);
        }
        $imageInfo = getimagesizefromstring($imageData);
        $allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (
            $imageInfo === false ||
            !isset($imageInfo['mime'], $imageInfo[0], $imageInfo[1]) ||
            !in_array($imageInfo['mime'], $allowedMimeTypes, true) ||
            $imageInfo[0] > 12000 ||
            $imageInfo[1] > 12000 ||
            $imageInfo[0] * $imageInfo[1] > 50000000
        ) {
            respond(400, ['error' => 'Gebruik een geldige JPG-, PNG- of WebP-foto.']);
        }

        $statement = $pdo->prepare(
            'INSERT INTO travel_photos (id, post_id, mime_type, image_data) VALUES (?, ?, ?, ?)'
        );
        $statement->bindValue(1, $photoId);
        $statement->bindValue(2, $postId);
        $statement->bindValue(3, $imageInfo['mime']);
        $statement->bindValue(4, $imageData, PDO::PARAM_LOB);
        $statement->execute();
        respond(201, ['id' => $photoId]);
    }

    if ($action === 'journal-delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id)) {
            respond(400, ['error' => 'Ongeldige reisverslag-ID.']);
        }
        $statement = $pdo->prepare('DELETE FROM travel_posts WHERE id = ?');
        $statement->execute([$id]);
        respond(200, ['deleted' => true]);
    }

    if ($action === 'highlights' && $method === 'GET') {
        $seeded = $pdo->query("SELECT setting_value FROM map_settings WHERE setting_key = 'seeded'")->fetchColumn();
        $firstSetup = $seeded === false;
        if ($firstSetup) {
            $seed = $pdo->prepare(
                'INSERT IGNORE INTO highlights (id, name, description, color, lat, lng)
                 VALUES (?, ?, ?, ?, ?, ?)'
            );
            $seed->execute(['dilijan-national-park', 'Dilijan National Park', 'Nationaal park', '#bd694e', 40.741, 44.879]);
            $seed->execute(['lake-sevan', 'Sevan — Lake Sevan', 'Meer in Armenië', '#bd694e', 40.3667, 45.35]);
            $pdo->exec("INSERT IGNORE INTO map_settings (setting_key, setting_value) VALUES ('seeded', 'yes')");
        }

        $rows = $pdo->query('SELECT id, name, address, description, color, lat, lng FROM highlights ORDER BY name')
            ->fetchAll();
        foreach ($rows as &$row) {
            $row['lat'] = (float)$row['lat'];
            $row['lng'] = (float)$row['lng'];
        }
        unset($row);
        respond(200, ['highlights' => $rows, 'firstSetup' => $firstSetup]);
    }

    if ($action === 'save' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        $nameValue = $input['name'] ?? null;
        $addressValue = $input['address'] ?? '';
        $descriptionValue = $input['description'] ?? '';
        if (!is_string($nameValue) || !is_string($addressValue) || !is_string($descriptionValue)) {
            respond(400, ['error' => 'Naam, adres en omschrijving moeten tekst zijn.']);
        }
        $name = trim($nameValue);
        $address = trim($addressValue);
        $description = trim($descriptionValue);
        $color = $input['color'] ?? '';
        $lat = filter_var($input['lat'] ?? null, FILTER_VALIDATE_FLOAT);
        $lng = filter_var($input['lng'] ?? null, FILTER_VALIDATE_FLOAT);

        if (!is_string($id) || !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $id)) {
            respond(400, ['error' => 'Ongeldige highlight-ID.']);
        }
        if ($name === '' || mb_strlen($name) > 80 || mb_strlen($address) > 200 || mb_strlen($description) > 500) {
            respond(400, ['error' => 'Naam is verplicht (maximaal 80 tekens); adres maximaal 200 tekens; omschrijving maximaal 500 tekens.']);
        }
        if (!is_string($color) || !preg_match('/^#[0-9a-fA-F]{6}$/', $color)) {
            respond(400, ['error' => 'Ongeldige prikkleur.']);
        }
        if ($lat === false || $lng === false || $lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
            respond(400, ['error' => 'Ongeldige kaartlocatie.']);
        }

        $statement = $pdo->prepare(
            'INSERT INTO highlights (id, name, address, description, color, lat, lng)
             VALUES (:id, :name, :address, :description, :color, :lat, :lng)
             ON DUPLICATE KEY UPDATE name = VALUES(name), address = VALUES(address), description = VALUES(description),
                 color = VALUES(color), lat = VALUES(lat), lng = VALUES(lng)'
        );
        $statement->execute([
            'id' => $id,
            'name' => $name,
            'address' => $address,
            'description' => $description,
            'color' => $color,
            'lat' => $lat,
            'lng' => $lng,
        ]);
        respond(200, ['saved' => true]);
    }

    if ($action === 'delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $id)) {
            respond(400, ['error' => 'Ongeldige highlight-ID.']);
        }
        $statement = $pdo->prepare('DELETE FROM highlights WHERE id = ?');
        $statement->execute([$id]);
        respond(200, ['deleted' => true]);
    }

    respond(404, ['error' => 'Onbekende actie.']);
} catch (Throwable $error) {
    error_log('Armenië kaart API: ' . $error->getMessage());
    respond(500, ['error' => 'Serverfout. Controleer de PHP-foutlog in SiteGround.']);
}
