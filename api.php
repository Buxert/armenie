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
        respond(401, ['error' => 'Log eerst in om de gedeelde kaart te gebruiken.']);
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
