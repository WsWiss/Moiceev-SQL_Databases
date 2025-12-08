# Script to stop all Node.js servers
# Usage: .\stop-all-sites.ps1

$ErrorActionPreference = "Continue"

Write-Host "Stopping all Node.js servers..." -ForegroundColor Cyan

# Stop all background jobs
$jobs = Get-Job
if ($jobs) {
    Write-Host "Found $($jobs.Count) running job(s)" -ForegroundColor Yellow
    $jobs | Stop-Job
    $jobs | Remove-Job
    Write-Host "All servers stopped!" -ForegroundColor Green
} else {
    Write-Host "No running servers found" -ForegroundColor Yellow
}

# Also try to kill processes on known ports
$ports = @(3000, 3001, 3003, 3004, 3005, 3006)
foreach ($port in $ports) {
    $process = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
    if ($process) {
        foreach ($pid in $process) {
            try {
                Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                Write-Host "Stopped process on port $port (PID: $pid)" -ForegroundColor Green
            } catch {
                # Process might have already stopped
            }
        }
    }
}

Write-Host "`nDone!" -ForegroundColor Cyan

