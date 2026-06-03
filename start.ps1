# Self-contained launcher for Florae 3D Virtual Garden Platform on Windows

Clear-Host
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "🌿  Florae 3D — AI-Powered Virtual Garden Platform  🌿" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host ""

# Check directory alignment
if (!(Test-Path "backend") -or !(Test-Path "frontend")) {
    Write-Host "❌ Error: Could not find backend or frontend folders." -ForegroundColor Red
    Write-Host "Make sure you are running this script inside the root 'virtual-garden' directory." -ForegroundColor Yellow
    Exit
}

Write-Host "🔌 Starting Backend Express REST API on http://localhost:5000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "title Florae-Backend; cd backend; npm run start"

Write-Host "🌐 Starting Frontend Vite Dev Server on http://localhost:3000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "title Florae-Frontend; cd frontend; npm run dev"

Write-Host ""
Write-Host "🚀 Launching complete!" -ForegroundColor Green
Write-Host "Both servers are booting up in separate background terminal windows." -ForegroundColor White
Write-Host "Open your browser and navigate to: " -NoNewline
Write-Host "http://localhost:3000" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
