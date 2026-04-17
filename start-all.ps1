# Start All Services — Microservices Architecture (5 Services)
Write-Host "Starting MicroStore Application (Microservices Mode)..." -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

# Start ProductService
Write-Host "`n[1/6] Starting ProductService on http://localhost:5001..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\ProductService'; Write-Host 'ProductService starting...' -ForegroundColor Green; dotnet run"

Start-Sleep -Seconds 3

# Start OrderService
Write-Host "[2/6] Starting OrderService on http://localhost:5002..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\OrderService'; Write-Host 'OrderService starting...' -ForegroundColor Yellow; dotnet run"

Start-Sleep -Seconds 3

# Start CustomerService
Write-Host "[3/6] Starting CustomerService on http://localhost:5003..." -ForegroundColor Magenta
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\CustomerService'; Write-Host 'CustomerService starting...' -ForegroundColor Magenta; dotnet run"

Start-Sleep -Seconds 3

# Start InventoryService
Write-Host "[4/6] Starting InventoryService on http://localhost:5004..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\InventoryService'; Write-Host 'InventoryService starting...' -ForegroundColor Cyan; dotnet run"

Start-Sleep -Seconds 4

# Start ApiGateway
Write-Host "[5/6] Starting ApiGateway on http://localhost:5100..." -ForegroundColor Blue
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\ApiGateway'; Write-Host 'ApiGateway starting...' -ForegroundColor Blue; dotnet run"

Start-Sleep -Seconds 3

# Start Angular Frontend
Write-Host "[6/6] Starting Angular Frontend on http://localhost:4200..." -ForegroundColor White
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; Write-Host 'Angular Frontend starting...' -ForegroundColor White; npm start"

Write-Host "`n========================================================" -ForegroundColor Cyan
Write-Host "All 6 services are starting up!" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Frontend:              http://localhost:4200" -ForegroundColor White
Write-Host "  API Gateway:           http://localhost:5100" -ForegroundColor White
Write-Host ""
Write-Host "  Microservices:" -ForegroundColor Yellow
Write-Host "    Product Service   -> http://localhost:5001/swagger" -ForegroundColor Yellow
Write-Host "    Order Service     -> http://localhost:5002/swagger" -ForegroundColor Yellow
Write-Host "    Customer Service  -> http://localhost:5003/swagger" -ForegroundColor Yellow
Write-Host "    Inventory Service -> http://localhost:5004/swagger" -ForegroundColor Yellow
Write-Host ""
Write-Host "Wait ~15 seconds, then open http://localhost:4200" -ForegroundColor Green
