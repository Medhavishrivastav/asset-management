# Start all dev services (run each in separate terminal if preferred)
Write-Host "IT Asset Management - Dev Startup" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Import database (once):" -ForegroundColor Yellow
Write-Host "   mysql -u root -p < database\schema.sql"
Write-Host "   mysql -u root -p < database\seed.sql"
Write-Host ""
Write-Host "2. Start Node API (port 3001):" -ForegroundColor Yellow
Write-Host "   cd server; npm run dev"
Write-Host ""
Write-Host "3. Optional PHP API (port 8080) - set API_MODE=php in server/.env:" -ForegroundColor Yellow
Write-Host "   cd api; php -S localhost:8080 router.php"
Write-Host ""
Write-Host "4. Start React (port 5173):" -ForegroundColor Yellow
Write-Host "   cd client; npm run dev"
Write-Host ""
Write-Host "Open http://localhost:5173 — Login: admin or 1001 (any password)" -ForegroundColor Green
