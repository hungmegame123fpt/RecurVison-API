param(
    [switch]$StartInfrastructure
)

$ErrorActionPreference = "Stop"
$workspace = $PSScriptRoot
$backend = Join-Path $workspace "Recru_Backup\RecurVison API"
$frontend = Join-Path $workspace "FE"

foreach ($command in @("dotnet", "npm")) {
    if (-not (Get-Command $command -ErrorAction SilentlyContinue)) {
        throw "Missing required command: $command"
    }
}

if ($StartInfrastructure) {
    $compose = Join-Path $backend "docker-compose.yml"
    $envFile = Join-Path $backend ".env"
    if (-not (Test-Path $envFile)) {
        throw "Missing $envFile. Copy Recur_Backup\.env.example to RecurVison API\.env and configure DB_PASSWORD."
    }

    docker compose -f $compose --env-file $envFile up -d
    if ($LASTEXITCODE -ne 0) {
        throw "Docker Compose failed to start infrastructure."
    }
}

if (-not (Test-Path (Join-Path $frontend ".env.local"))) {
    Copy-Item (Join-Path $frontend ".env.example") (Join-Path $frontend ".env.local")
    Write-Host "Created FE/.env.local from FE/.env.example"
}

if (-not (Test-Path (Join-Path $frontend "node_modules"))) {
    Write-Host "Installing Frontend dependencies..."
    Push-Location $frontend
    npm install
    Pop-Location
}

$backendCommand = "Set-Location -LiteralPath '$backend'; dotnet run --project 'RecurVison API.csproj'"
$frontendCommand = "Set-Location -LiteralPath '$frontend'; npm run dev"

Start-Process powershell.exe -ArgumentList @(
    "-NoExit",
    "-NoProfile",
    "-Command",
    $backendCommand
)

Start-Process powershell.exe -ArgumentList @(
    "-NoExit",
    "-NoProfile",
    "-Command",
    $frontendCommand
)

Write-Host ""
Write-Host "Backend:  http://localhost:5167"
Write-Host "Swagger:  http://localhost:5167/swagger"
Write-Host "Frontend: http://localhost:3000"
