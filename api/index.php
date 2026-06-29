<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';

sendCors();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
$uri = preg_replace('#^/api#', '', $uri);
$uri = rtrim($uri, '/') ?: '/';
$method = $_SERVER['REQUEST_METHOD'];

try {
    match (true) {
        $uri === '/health' => jsonResponse(['status' => 'ok', 'service' => 'php-api']),
        $uri === '/auth/login' && $method === 'POST' => handleLogin(),
        $uri === '/auth/logout' && $method === 'POST' => handleLogout(),
        $uri === '/auth/me' && $method === 'GET' => handleMe(),
        $uri === '/systems' && $method === 'GET' => listSystems(),
        $uri === '/systems' && $method === 'POST' => createSystem(),
        preg_match('#^/systems/(\d+)$#', $uri, $m) && $method === 'GET' => getSystem((int) $m[1]),
        preg_match('#^/systems/(\d+)$#', $uri, $m) && $method === 'PUT' => updateSystem((int) $m[1]),
        preg_match('#^/systems/(\d+)$#', $uri, $m) && $method === 'DELETE' => deleteSystem((int) $m[1]),
        $uri === '/datacenter-hardware' && $method === 'GET' => listDatacenter(),
        $uri === '/datacenter-hardware' && $method === 'POST' => createDatacenter(),
        preg_match('#^/datacenter-hardware/(\d+)$#', $uri, $m) && $method === 'GET' => getDatacenter((int) $m[1]),
        preg_match('#^/datacenter-hardware/(\d+)$#', $uri, $m) && $method === 'PUT' => updateDatacenter((int) $m[1]),
        preg_match('#^/datacenter-hardware/(\d+)$#', $uri, $m) && $method === 'DELETE' => deleteDatacenter((int) $m[1]),
        $uri === '/dashboard/summary' && $method === 'GET' => dashboardSummary(),
        $uri === '/dashboard/charts' && $method === 'GET' => dashboardCharts(),
        $uri === '/notifications' && $method === 'GET' => listNotifications(),
        preg_match('#^/notifications/(\d+)/read$#', $uri, $m) && $method === 'POST' => markNotificationRead((int) $m[1]),
        default => jsonResponse(['error' => 'Not found', 'path' => $uri], 404),
    };
} catch (Throwable $e) {
    jsonResponse(['error' => $e->getMessage()], 500);
}

function handleLogin(): void
{
    $body = readJsonBody();
    $loginId = normalizeLoginId((string) ($body['loginId'] ?? $body['id'] ?? ''));
    $password = (string) ($body['password'] ?? '');

    if ($loginId === '') {
        jsonResponse(['error' => 'ID is required'], 400);
    }

    if (!isValidLoginId($loginId)) {
        jsonResponse(['error' => 'Enter your ID'], 400);
    }

    $isAdminLogin = isAdminLoginId($loginId);

    $pdo = getDb();
    $stmt = $pdo->prepare('SELECT * FROM users WHERE login_id = ? LIMIT 1');
    $stmt->execute([$loginId]);
    $user = $stmt->fetch();

    if (!$user) {
        // Auto-provision numeric users on first login
        $role = $isAdminLogin ? 'admin' : 'user';
        $displayName = $isAdminLogin ? 'Administrator' : 'User ' . $loginId;
        $pdo->prepare(
            'INSERT INTO users (login_id, display_name, password, role) VALUES (?, ?, ?, ?)'
        )->execute([$loginId, $displayName, $password, $role]);
        $stmt->execute([$loginId]);
        $user = $stmt->fetch();
    }

    $role = $user['role'] ?? 'user';
    if ($isAdminLogin) {
        $role = 'admin';
    }

    $token = createToken([
        'sub' => (int) $user['user_id'],
        'loginId' => $user['login_id'],
        'displayName' => $user['display_name'],
        'role' => $role,
        'exp' => time() + 86400 * 7,
    ]);

    jsonResponse([
        'token' => $token,
        'user' => [
            'userId' => (int) $user['user_id'],
            'loginId' => $user['login_id'],
            'displayName' => $user['display_name'],
            'role' => $role,
            'isAdmin' => $role === 'admin',
            'label' => $role === 'admin' ? 'Admin ID' : 'User ID',
            'signedInAs' => $role === 'admin' ? 'Signed in as Admin' : 'Signed in as User',
        ],
    ]);
}

function handleLogout(): void
{
    requireAuth();
    jsonResponse(['success' => true, 'message' => 'Logged out']);
}

function handleMe(): void
{
    $auth = requireAuth();
    jsonResponse([
        'user' => [
            'userId' => $auth['sub'],
            'loginId' => $auth['loginId'],
            'displayName' => $auth['displayName'],
            'role' => $auth['role'],
            'isAdmin' => ($auth['role'] ?? '') === 'admin',
            'label' => ($auth['role'] ?? '') === 'admin' ? 'Admin ID' : 'User ID',
            'signedInAs' => ($auth['role'] ?? '') === 'admin' ? 'Signed in as Admin' : 'Signed in as User',
        ],
    ]);
}

function systemColumns(): array
{
    return [
        'asset_id', 'census_number', 'make', 'model', 'serial_number', 'service_tag',
        'current_group_assigned', 'mac_address', 'hostname', 'ip_address',
        'ram_gb', 'storage_gb', 'processor_details', 'graphic_card_details',
        'os_name', 'os_version', 'current_user_id', 'status', 'temperature', 'boot_time',
        'cpu_usage_percent', 'ram_usage_percent', 'disk_usage_percent',
        'last_pm_date', 'warranty_applicability', 'warranty_expiry_date',
        'amc_applicability', 'amc_expiry_date', 'documents_folder_path', 'location', 'description',
    ];
}

function listSystems(): void
{
    requireAuth();
    $pdo = getDb();
    $rows = $pdo->query(
        'SELECT s.*, u.display_name AS assigned_user_name
         FROM systems s
         LEFT JOIN users u ON s.current_user_id = u.user_id
         ORDER BY s.work_station_id DESC'
    )->fetchAll();
    jsonResponse(['data' => $rows, 'total' => count($rows)]);
}

function getSystem(int $id): void
{
    requireAuth();
    $pdo = getDb();
    $stmt = $pdo->prepare('SELECT * FROM systems WHERE work_station_id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        jsonResponse(['error' => 'Not found'], 404);
    }
    jsonResponse(['data' => $row]);
}

function createSystem(): void
{
    requireAuth();
    $body = readJsonBody();
    $cols = systemColumns();
    $fields = [];
    $placeholders = [];
    $values = [];
    foreach ($cols as $col) {
        if (array_key_exists($col, $body)) {
            $fields[] = $col;
            $placeholders[] = '?';
            $values[] = $body[$col] === '' ? null : $body[$col];
        }
    }
    if (empty($fields)) {
        jsonResponse(['error' => 'No data provided'], 400);
    }
    $sql = 'INSERT INTO systems (' . implode(', ', $fields) . ') VALUES (' . implode(', ', $placeholders) . ')';
    $pdo = getDb();
    $pdo->prepare($sql)->execute($values);
    jsonResponse(['data' => ['work_station_id' => (int) $pdo->lastInsertId()]], 201);
}

function updateSystem(int $id): void
{
    requireAuth();
    $body = readJsonBody();
    $cols = systemColumns();
    $sets = [];
    $values = [];
    foreach ($cols as $col) {
        if (array_key_exists($col, $body)) {
            $sets[] = "$col = ?";
            $values[] = $body[$col] === '' ? null : $body[$col];
        }
    }
    if (empty($sets)) {
        jsonResponse(['error' => 'No data provided'], 400);
    }
    $values[] = $id;
    $pdo = getDb();
    $pdo->prepare('UPDATE systems SET ' . implode(', ', $sets) . ' WHERE work_station_id = ?')->execute($values);
    jsonResponse(['success' => true]);
}

function deleteSystem(int $id): void
{
    requireAuth();
    $pdo = getDb();
    $pdo->prepare('DELETE FROM systems WHERE work_station_id = ?')->execute([$id]);
    jsonResponse(['success' => true]);
}

function datacenterColumns(): array
{
    return [
        'asset_id', 'census_number', 'hardware_type', 'hardware_make', 'hardware_model',
        'hardware_mac', 'hardware_serial_number', 'hardware_ip', 'hardware_description',
        'hardware_hostname', 'last_pm_date', 'warranty_applicability', 'warranty_expiry_date',
        'amc_applicability', 'amc_expiry_date', 'documents_folder_path', 'location', 'description',
    ];
}

function listDatacenter(): void
{
    requireAuth();
    $pdo = getDb();
    $rows = $pdo->query('SELECT * FROM data_center_hardware ORDER BY hardware_id DESC')->fetchAll();
    jsonResponse(['data' => $rows, 'total' => count($rows)]);
}

function getDatacenter(int $id): void
{
    requireAuth();
    $pdo = getDb();
    $stmt = $pdo->prepare('SELECT * FROM data_center_hardware WHERE hardware_id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        jsonResponse(['error' => 'Not found'], 404);
    }
    jsonResponse(['data' => $row]);
}

function createDatacenter(): void
{
    requireAuth();
    $body = readJsonBody();
    $cols = datacenterColumns();
    $fields = [];
    $placeholders = [];
    $values = [];
    foreach ($cols as $col) {
        if (array_key_exists($col, $body)) {
            $fields[] = $col;
            $placeholders[] = '?';
            $values[] = $body[$col] === '' ? null : $body[$col];
        }
    }
    if (empty($fields)) {
        jsonResponse(['error' => 'No data provided'], 400);
    }
    $sql = 'INSERT INTO data_center_hardware (' . implode(', ', $fields) . ') VALUES (' . implode(', ', $placeholders) . ')';
    $pdo = getDb();
    $pdo->prepare($sql)->execute($values);
    jsonResponse(['data' => ['hardware_id' => (int) $pdo->lastInsertId()]], 201);
}

function updateDatacenter(int $id): void
{
    requireAuth();
    $body = readJsonBody();
    $cols = datacenterColumns();
    $sets = [];
    $values = [];
    foreach ($cols as $col) {
        if (array_key_exists($col, $body)) {
            $sets[] = "$col = ?";
            $values[] = $body[$col] === '' ? null : $body[$col];
        }
    }
    if (empty($sets)) {
        jsonResponse(['error' => 'No data provided'], 400);
    }
    $values[] = $id;
    $pdo = getDb();
    $pdo->prepare('UPDATE data_center_hardware SET ' . implode(', ', $sets) . ' WHERE hardware_id = ?')->execute($values);
    jsonResponse(['success' => true]);
}

function deleteDatacenter(int $id): void
{
    requireAuth();
    $pdo = getDb();
    $pdo->prepare('DELETE FROM data_center_hardware WHERE hardware_id = ?')->execute([$id]);
    jsonResponse(['success' => true]);
}

function dashboardSummary(): void
{
    requireAuth();
    $pdo = getDb();

    $systemsTotal = (int) $pdo->query('SELECT COUNT(*) FROM systems')->fetchColumn();
    $systemsLive = (int) $pdo->query("SELECT COUNT(*) FROM systems WHERE status = 'live'")->fetchColumn();
    $systemsInactive = (int) $pdo->query("SELECT COUNT(*) FROM systems WHERE status != 'live'")->fetchColumn();
    $dcTotal = (int) $pdo->query('SELECT COUNT(*) FROM data_center_hardware')->fetchColumn();
    $unread = (int) $pdo->query('SELECT COUNT(*) FROM notifications WHERE is_read = 0')->fetchColumn();

    $avgCpu = $pdo->query('SELECT ROUND(AVG(cpu_usage_percent), 1) FROM systems WHERE status = "live"')->fetchColumn();
    $avgTemp = $pdo->query('SELECT ROUND(AVG(temperature), 1) FROM systems WHERE status = "live" AND temperature > 0')->fetchColumn();

    jsonResponse([
        'systemsTotal' => $systemsTotal,
        'systemsLive' => $systemsLive,
        'systemsInactive' => $systemsInactive,
        'datacenterTotal' => $dcTotal,
        'totalAssets' => $systemsTotal + $dcTotal,
        'unreadNotifications' => $unread,
        'avgCpuUsage' => (float) ($avgCpu ?: 0),
        'avgTemperature' => (float) ($avgTemp ?: 0),
        'networkHealth' => $systemsInactive > 0 ? 'Warning' : 'Healthy',
    ]);
}

function dashboardCharts(): void
{
    requireAuth();
    $pdo = getDb();

    $statusDist = $pdo->query(
        "SELECT status AS name, COUNT(*) AS value FROM systems GROUP BY status"
    )->fetchAll();

    $usage = $pdo->query(
        'SELECT hostname AS name, cpu_usage_percent AS cpu, ram_usage_percent AS ram, disk_usage_percent AS disk
         FROM systems WHERE status = "live" ORDER BY cpu_usage_percent DESC LIMIT 8'
    )->fetchAll();

    $hardwareTypes = $pdo->query(
        'SELECT hardware_type AS name, COUNT(*) AS value FROM data_center_hardware GROUP BY hardware_type'
    )->fetchAll();

    $bandwidth = [];
    for ($i = 23; $i >= 0; $i--) {
        $hour = date('H:i', strtotime("-$i hours"));
        $bandwidth[] = [
            'time' => $hour,
            'inbound' => round(40 + rand(0, 80) + sin($i / 3) * 20, 1),
            'outbound' => round(25 + rand(0, 60) + cos($i / 4) * 15, 1),
        ];
    }

    jsonResponse([
        'statusDistribution' => $statusDist,
        'resourceUsage' => $usage,
        'hardwareTypes' => $hardwareTypes,
        'bandwidth' => $bandwidth,
    ]);
}

function listNotifications(): void
{
    $auth = requireAuth();
    $pdo = getDb();
    $stmt = $pdo->prepare(
        'SELECT * FROM notifications
         WHERE user_id IS NULL OR user_id = ?
         ORDER BY created_at DESC LIMIT 50'
    );
    $stmt->execute([(int) $auth['sub']]);
    jsonResponse(['data' => $stmt->fetchAll()]);
}

function markNotificationRead(int $id): void
{
    requireAuth();
    $pdo = getDb();
    $pdo->prepare('UPDATE notifications SET is_read = 1 WHERE notification_id = ?')->execute([$id]);
    jsonResponse(['success' => true]);
}
