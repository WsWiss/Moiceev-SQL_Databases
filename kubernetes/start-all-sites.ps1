# Script to start all Kubernetes services and Node.js servers, then open pages in browser
# Usage: .\start-all-sites.ps1

$ErrorActionPreference = "Continue"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting all Kubernetes services and sites" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Step 1: Start docker-compose services (databases)
Write-Host "`n[1/4] Starting docker-compose services (databases)..." -ForegroundColor Yellow
$rootPath = Split-Path -Parent $PSScriptRoot
Push-Location $rootPath
try {
    .\start-all-labs.ps1
    Write-Host "Waiting for databases to start..." -ForegroundColor Cyan
    Start-Sleep -Seconds 5
} catch {
    Write-Host "Error starting docker-compose: $_" -ForegroundColor Red
}
Pop-Location

# Step 2: Apply Kubernetes manifests (optional, if using Kubernetes)
Write-Host "`n[2/4] Applying Kubernetes manifests (optional)..." -ForegroundColor Yellow
Push-Location $PSScriptRoot
try {
    .\apply-all.ps1
} catch {
    Write-Host "Kubernetes not available or not needed, continuing..." -ForegroundColor Yellow
}
Pop-Location

# Step 3: Start Node.js servers
Write-Host "`n[3/4] Starting Node.js servers..." -ForegroundColor Yellow

# Define servers to start
$servers = @(
    @{
        Name = "Lilia_Lagunova/Lab7"
        Path = "..\Lilia_Lagunova\Lab7"
        Port = 3000
        File = "server-mongo.js"
    },
    @{
        Name = "Lilia_Lagunova/Lab8"
        Path = "..\Lilia_Lagunova\Lab8"
        Port = 3001
        File = "server-neo.js"
    },
    @{
        Name = "Nikita_Sharonov/Lab8"
        Path = "..\Nikita_Sharonov\Lab8"
        Port = 3003
        File = "SharNik8.js"
    },
    @{
        Name = "Sofya_Kototova/Lab7"
        Path = "..\Sofya_Kototova\Lab7"
        Port = 3004
        File = "server.js"
    },
    @{
        Name = "Sofya_Kototova/Lab8"
        Path = "..\Sofya_Kototova\Lab8"
        Port = 3005
        File = "server.js"
    },
    @{
        Name = "SQL-IntelliJ_Lab8"
        Path = "..\SQL-IntelliJ_Lab8\src"
        Port = 3006
        File = "server\server.js"
    }
)

$serverJobs = @()

foreach ($server in $servers) {
    $fullPath = Join-Path $PSScriptRoot $server.Path
    if (Test-Path $fullPath) {
        $serverFile = Join-Path $fullPath $server.File
        if (Test-Path $serverFile) {
            Write-Host "  Starting: $($server.Name) on port $($server.Port)..." -ForegroundColor Cyan
            
            # Check if port is already in use
            $portInUse = Get-NetTCPConnection -LocalPort $server.Port -ErrorAction SilentlyContinue
            if ($portInUse) {
                Write-Host "    Port $($server.Port) is already in use, skipping..." -ForegroundColor Yellow
            } else {
                Push-Location $fullPath
                try {
                    # Start server in background job
                    $serverPath = $fullPath
                    $serverFileName = $server.File
                    $job = Start-Job -ScriptBlock {
                        param($path, $file)
                        Set-Location $path
                        node $file
                    } -ArgumentList $serverPath, $serverFileName
                    
                    $serverJobs += @{
                        Name = $server.Name
                        Port = $server.Port
                        Job = $job
                    }
                    
                    # Wait a bit for server to start
                    Start-Sleep -Seconds 2
                    Write-Host "    Started: $($server.Name)" -ForegroundColor Green
                } catch {
                    Write-Host "    Error starting $($server.Name): $_" -ForegroundColor Red
                } finally {
                    Pop-Location
                }
            }
        } else {
            Write-Host "  File not found: $serverFile" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  Path not found: $fullPath" -ForegroundColor Yellow
    }
}

# Step 4: Open pages in browser
Write-Host "`n[4/4] Opening pages in browser..." -ForegroundColor Yellow

# Wait a bit more for all servers to be ready
Write-Host "  Waiting for servers to be ready..." -ForegroundColor Cyan
Start-Sleep -Seconds 3

# Define URLs to open
$urls = @(
    @{ Name = "Lilia_Lagunova Lab7"; Url = "http://localhost:3000" },
    @{ Name = "Lilia_Lagunova Lab8"; Url = "http://localhost:3001" },
    @{ Name = "Nikita_Sharonov Lab8"; Url = "http://localhost:3003" },
    @{ Name = "Sofya_Kototova Lab7"; Url = "http://localhost:3004" },
    @{ Name = "Sofya_Kototova Lab8"; Url = "http://localhost:3005" },
    @{ Name = "SQL-IntelliJ Lab8"; Url = "http://localhost:3006" },
)

foreach ($urlInfo in $urls) {
    try {
        Write-Host "  Opening: $($urlInfo.Name) - $($urlInfo.Url)" -ForegroundColor Cyan
        Start-Process $urlInfo.Url
        Start-Sleep -Milliseconds 500
    } catch {
        Write-Host "    Error opening $($urlInfo.Name): $_" -ForegroundColor Red
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "All services started!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "`nStarted Node.js servers:" -ForegroundColor Yellow
foreach ($serverJob in $serverJobs) {
    Write-Host "  - $($serverJob.Name) (Port $($serverJob.Port))" -ForegroundColor Green
}
Write-Host "`nTo stop Node.js servers, run:" -ForegroundColor Yellow
Write-Host "  Get-Job | Stop-Job; Get-Job | Remove-Job" -ForegroundColor Cyan
Write-Host "`nTo check server status:" -ForegroundColor Yellow
Write-Host "  Get-Job" -ForegroundColor Cyan

