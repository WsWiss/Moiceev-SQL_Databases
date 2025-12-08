# Скрипт для применения всех Kubernetes манифестов
# Использование: .\apply-all.ps1

$ErrorActionPreference = "Continue"

Write-Host "Проверка подключения к Kubernetes кластеру..." -ForegroundColor Cyan

# Проверяем, доступен ли Kubernetes кластер
try {
    $clusterInfo = kubectl cluster-info 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "⚠ Kubernetes кластер не доступен!" -ForegroundColor Yellow
        Write-Host "Попытка применить манифесты с отключенной валидацией..." -ForegroundColor Yellow
        $validateFlag = "--validate=false"
    } else {
        Write-Host "✓ Kubernetes кластер доступен" -ForegroundColor Green
        $validateFlag = ""
    }
} catch {
    Write-Host "⚠ Не удалось проверить кластер, применяем с отключенной валидацией" -ForegroundColor Yellow
    $validateFlag = "--validate=false"
}

Write-Host "`nПрименение Kubernetes манифестов..." -ForegroundColor Cyan

# Применяем namespace
Write-Host "`n========================================" -ForegroundColor Magenta
Write-Host "Применение: namespaces.yaml" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
kubectl apply -f namespaces.yaml $validateFlag
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Успешно применен namespaces.yaml" -ForegroundColor Green
} else {
    Write-Host "✗ Ошибка при применении namespaces.yaml" -ForegroundColor Red
}

# Применяем манифесты из каждой папки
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
        Write-Host "Применение: $folder/" -ForegroundColor Magenta
        Write-Host "========================================" -ForegroundColor Magenta
        
        $files = Get-ChildItem -Path $folder -Filter "*.yaml" -File
        foreach ($file in $files) {
            Write-Host "  Применение: $($file.Name)" -ForegroundColor Cyan
            kubectl apply -f $file.FullName $validateFlag
            if ($LASTEXITCODE -eq 0) {
                Write-Host "    ✓ Успешно" -ForegroundColor Green
            } else {
                Write-Host "    ✗ Ошибка" -ForegroundColor Red
            }
        }
    }
}

# Применяем kustomization.yaml если есть
if (Test-Path "kustomization.yaml") {
    Write-Host "`n========================================" -ForegroundColor Magenta
    Write-Host "Применение: kustomization.yaml" -ForegroundColor Magenta
    Write-Host "========================================" -ForegroundColor Magenta
    kubectl apply -k . $validateFlag
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Успешно применен kustomization.yaml" -ForegroundColor Green
    } else {
        Write-Host "✗ Ошибка при применении kustomization.yaml" -ForegroundColor Red
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Проверка статуса ресурсов:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Проверяем статус только если кластер доступен
if ($validateFlag -eq "") {
    Write-Host "`nПоды:" -ForegroundColor Yellow
    kubectl get pods -n labs 2>&1 | Out-String
    
    Write-Host "Сервисы:" -ForegroundColor Yellow
    kubectl get svc -n labs 2>&1 | Out-String
    
    Write-Host "PVC:" -ForegroundColor Yellow
    kubectl get pvc -n labs 2>&1 | Out-String
} else {
    Write-Host "Кластер недоступен, статус проверить невозможно" -ForegroundColor Yellow
    Write-Host "Для проверки статуса запустите:" -ForegroundColor Yellow
    Write-Host "  kubectl get pods -n labs" -ForegroundColor Cyan
    Write-Host "  kubectl get svc -n labs" -ForegroundColor Cyan
}


