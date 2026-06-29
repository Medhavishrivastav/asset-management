<?php
declare(strict_types=1);

function sendCors(): void
{
    $config = require __DIR__ . '/config.php';
    header('Access-Control-Allow-Origin: ' . $config['cors_origin']);
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Content-Type: application/json; charset=utf-8');
}

function jsonResponse(array $data, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function getBearerToken(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/Bearer\s+(.+)/i', $header, $m)) {
        return trim($m[1]);
    }
    return null;
}

function base64UrlEncode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode(string $data): string
{
    $remainder = strlen($data) % 4;
    if ($remainder) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($data, '-_', '+/')) ?: '';
}

function createToken(array $payload): string
{
    $secret = 'asset-mgmt-local-secret-change-in-production';
    $header = base64UrlEncode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $body = base64UrlEncode(json_encode($payload));
    $signature = base64UrlEncode(hash_hmac('sha256', "$header.$body", $secret, true));
    return "$header.$body.$signature";
}

function verifyToken(string $token): ?array
{
    $secret = 'asset-mgmt-local-secret-change-in-production';
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }
    [$header, $body, $signature] = $parts;
    $expected = base64UrlEncode(hash_hmac('sha256', "$header.$body", $secret, true));
    if (!hash_equals($expected, $signature)) {
        return null;
    }
    $payload = json_decode(base64UrlDecode($body), true);
    if (!is_array($payload)) {
        return null;
    }
    if (isset($payload['exp']) && time() > (int) $payload['exp']) {
        return null;
    }
    return $payload;
}

function requireAuth(): array
{
    $token = getBearerToken();
    if (!$token) {
        jsonResponse(['error' => 'Unauthorized'], 401);
    }
    $payload = verifyToken($token);
    if (!$payload) {
        jsonResponse(['error' => 'Invalid or expired token'], 401);
    }
    return $payload;
}

const ADMIN_LOGIN_ID = '9001';

function isAdminLoginId(string $id): bool
{
    return normalizeLoginId($id) === ADMIN_LOGIN_ID;
}

function isValidLoginId(string $id): bool
{
    return normalizeLoginId($id) !== '';
}

function normalizeLoginId(string $id): string
{
    return trim($id);
}
