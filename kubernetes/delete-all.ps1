# Скрипт для удаления всех Kubernetes ресурсов
# Использование: .\delete-all.ps1

$ErrorActionPreference = "Continue"

Write-Host "Удаление всех Kubernetes ресурсов..." -ForegroundColor Cyan

# Удаляем все ресурсы из папок
$folders = @(
    "lilia-lagunova",
    "nikita-shabashov",
    "nikita-sharonov",
    "sofya-kototova",
    "sql-intellij-lab8"
)

foreach ($folder in $folders) {
    if (Test-Path $folder) {
        Write-Host "`n========================================" -ForegroundColor Magenta
        Write-Host "Удаление: $folder/" -ForegroundColor Magenta
        Write-Host "========================================" -ForegroundColor Magenta
        
        $files = Get-ChildItem -Path $folder -Filter "*.yaml" -File
        foreach ($file in $files) {
            Write-Host "  Удаление: $($file.Name)" -ForegroundColor Cyan
            kubectl delete -f $file.FullName --ignore-not-found=true 2>&1 | Out-Null
        }
    }
}

# Удаляем namespace (это удалит все ресурсы в нем)
Write-Host "`n========================================" -ForegroundColor Magenta
Write-Host "Удаление namespace: labs" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
kubectl delete namespace labs --ignore-not-found=true 2>&1 | Out-Null

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Все ресурсы удалены!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan


