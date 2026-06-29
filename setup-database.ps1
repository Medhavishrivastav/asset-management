# Configure MySQL password for the Asset Management app (WAMP / XAMPP)
$ErrorActionPreference = "Stop"
$projectRoot = $PSScriptRoot
$envFile = Join-Path $projectRoot "server\.env"
$mysqlExe = "C:\wamp64\bin\mysql\mysql8.4.7\bin\mysql.exe"

if (-not (Test-Path $mysqlExe)) {
    $mysqlExe = Get-ChildItem "C:\wamp64\bin\mysql\*\bin\mysql.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
}
if (-not (Test-Path $mysqlExe)) {
    $mysqlExe = "mysql"
}

Write-Host ""
Write-Host "=== Asset Management - MySQL Setup ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Your WAMP MySQL (root) requires a password." -ForegroundColor Yellow
Write-Host "Use the SAME password you type when opening phpMyAdmin:" -ForegroundColor Yellow
Write-Host "  http://localhost/phpmyadmin" -ForegroundColor White
Write-Host ""
Write-Host "If you never set one, reset it in WAMP:" -ForegroundColor Yellow
Write-Host "  WAMP tray icon -> MySQL -> Change MySQL root password" -ForegroundColor White
Write-Host ""

$pass = Read-Host "Enter MySQL root password (input is visible)"
if ($pass -eq $null) { $pass = "" }

Write-Host ""
Write-Host "Testing connection..." -ForegroundColor Gray

$testArgs = @("-u", "root", "-h", "127.0.0.1", "-P", "3306", "-e", "SELECT VERSION() AS v;")
if ($pass -ne "") { $testArgs = @("-u", "root", "-p$pass", "-h", "127.0.0.1", "-P", "3306", "-e", "SELECT VERSION() AS v;") }

try {
    $result = & $mysqlExe @testArgs 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Connection FAILED:" -ForegroundColor Red
        Write-Host $result
        Write-Host ""
        Write-Host "Wrong password, or MySQL is not running. Start WAMP (green icon) and try again." -ForegroundColor Yellow
        exit 1
    }
    Write-Host "Connection OK!" -ForegroundColor Green
    Write-Host $result
} catch {
    Write-Host "Could not run mysql.exe. Install WAMP or add MySQL to PATH." -ForegroundColor Red
    Write-Host $_.Exception.Message
    exit 1
}

# Write server/.env
$envContent = @"
# MySQL connection (updated by setup-database.ps1)
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=$pass
DB_NAME=asset_management

CORS_ORIGIN=http://localhost:5173
API_MODE=auto
"@

Set-Content -Path $envFile -Value $envContent -Encoding UTF8
Write-Host ""
Write-Host "Saved: server\.env" -ForegroundColor Green

# Import database if missing
Write-Host ""
Write-Host "Checking database 'asset_management'..." -ForegroundColor Gray
$dbCheckArgs = @("-u", "root", "-h", "127.0.0.1", "-P", "3306", "-e", "USE asset_management;")
if ($pass -ne "") { $dbCheckArgs = @("-u", "root", "-p$pass", "-h", "127.0.0.1", "-P", "3306", "-e", "USE asset_management;") }
$dbOk = & $mysqlExe @dbCheckArgs 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Database not found. Import schema now? (Y/n)" -ForegroundColor Yellow
    $import = Read-Host
    if ($import -eq "" -or $import -eq "Y" -or $import -eq "y") {
        $schema = Join-Path $projectRoot "database\schema.sql"
        $seed = Join-Path $projectRoot "database\seed.sql"
        if ($pass -ne "") {
            Get-Content $schema | & $mysqlExe -u root -p$pass -h 127.0.0.1 2>&1
            Get-Content $seed | & $mysqlExe -u root -p$pass -h 127.0.0.1 2>&1
        } else {
            Get-Content $schema | & $mysqlExe -u root -h 127.0.0.1 2>&1
            Get-Content $seed | & $mysqlExe -u root -h 127.0.0.1 2>&1
        }
        Write-Host "Schema and seed imported." -ForegroundColor Green
    }
} else {
    Write-Host "Database 'asset_management' exists." -ForegroundColor Green
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Restart backend:  cd backend   then   npm run dev"
Write-Host "  2. Frontend:        cd frontend  then   npm run dev"
Write-Host "  3. Login at http://localhost:5173  —  ID: admin  (any password)"
Write-Host ""
