# Script to start all docker-compose files from specified folders
# Usage: .\start-all-labs.ps1

$ErrorActionPreference = "Continue"

# Define folders to search for docker-compose files
$folders = @(
    "Lilia_Lagunova",
    "Nikita_Sharonov",
    "Sofya_Kototova",
    "SQL-IntelliJ_Lab8"
)

$composeFiles = @()

Write-Host "Searching for docker-compose.yml files..." -ForegroundColor Cyan

# Find all docker-compose.yml files in specified folders
foreach ($folder in $folders) {
    if (Test-Path $folder) {
        $files = Get-ChildItem -Path $folder -Filter "docker-compose.yml" -Recurse -File
        foreach ($file in $files) {
            # Skip Nikita_Sharonov/Lab6
            if ($file.FullName -notlike "*Nikita_Sharonov\Lab6*" -and $file.FullName -notlike "*Nikita_Sharonov/Lab6*") {
                $composeFiles += $file.FullName
                Write-Host "  Found: $($file.FullName)" -ForegroundColor Green
            } else {
                Write-Host "  Skipping: $($file.FullName)" -ForegroundColor Yellow
            }
        }
    } else {
        Write-Host "  Folder '$folder' not found, skipping..." -ForegroundColor Yellow
    }
}

if ($composeFiles.Count -eq 0) {
    Write-Host "No docker-compose.yml files found!" -ForegroundColor Red
    exit 1
}

Write-Host "`nFound $($composeFiles.Count) file(s)" -ForegroundColor Cyan
Write-Host "Starting all docker-compose files...`n" -ForegroundColor Cyan

# Start each docker-compose file from its directory
foreach ($composeFile in $composeFiles) {
    $directory = Split-Path -Parent $composeFile
    $fileName = Split-Path -Leaf $composeFile
    
    Write-Host "========================================" -ForegroundColor Magenta
    Write-Host "Starting: $fileName" -ForegroundColor Magenta
    Write-Host "Directory: $directory" -ForegroundColor Magenta
    Write-Host "========================================" -ForegroundColor Magenta
    
    $originalLocation = Get-Location
    Set-Location $directory
    docker-compose up -d
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Successfully started: $fileName" -ForegroundColor Green
    } else {
        Write-Host "Error starting: $fileName" -ForegroundColor Red
    }
    Set-Location $originalLocation
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "All docker-compose files processed!" -ForegroundColor Cyan
Write-Host "Checking container status:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
docker ps
