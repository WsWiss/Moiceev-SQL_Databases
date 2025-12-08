# Kubernetes развертывание для всех лабораторных работ

Этот каталог содержит Kubernetes манифесты для запуска всех контейнеров из различных лабораторных работ.

## Структура

- `namespaces.yaml` - создание namespace для всех лабораторных работ
- `lilia-lagunova/` - манифесты для Lilia_Lagunova (Lab7, Lab8)
- `nikita-shabashov/` - манифесты для Nikita_Shabashov (Lab6)
- `nikita-sharonov/` - манифесты для Nikita_Sharonov (Lab6, Lab8)
- `sofya-kototova/` - манифесты для Sofya_Kototova (Lab7, Lab8)
- `sql-intellij-lab8/` - манифесты для SQL-IntelliJ_Lab8

## Требования

- Kubernetes кластер (локальный или удаленный)
- kubectl установлен и настроен
- Доступ к Docker registry (или образы должны быть доступны локально)

## Использование

### Вариант 1: Запуск всех сервисов и сайтов (рекомендуется)

#### Запуск всех Kubernetes сервисов, Node.js серверов и открытие страниц в браузере:
```powershell
cd kubernetes
.\start-all-sites.ps1
```

Этот скрипт:
- Применяет все Kubernetes манифесты (запускает базы данных)
- Запускает все Node.js серверы в фоновом режиме
- Автоматически открывает все веб-страницы в браузере

#### Остановка всех серверов:
```powershell
.\stop-all-sites.ps1
```

### Вариант 2: Только Kubernetes сервисы

#### Запуск всех сервисов:
```powershell
cd kubernetes
.\apply-all.ps1
```

#### Остановка всех сервисов:
```powershell
.\delete-all.ps1
```

Скрипты автоматически определяют доступность кластера и при необходимости используют `--validate=false` для обхода ошибок валидации.

### Вариант 2: kubectl команды

#### Запуск всех сервисов:

```bash
# Применить все манифесты
kubectl apply -f namespaces.yaml
kubectl apply -f lilia-lagunova/
kubectl apply -f nikita-shabashov/
kubectl apply -f nikita-sharonov/
kubectl apply -f sofya-kototova/
kubectl apply -f sql-intellij-lab8/
```

Или одной командой (если кластер доступен):
```bash
kubectl apply -f .
```

Если кластер недоступен, используйте:
```bash
kubectl apply -f . --validate=false
```

### Проверка статуса

```bash
# Проверить все поды
kubectl get pods -n labs

# Проверить сервисы
kubectl get svc -n labs

# Проверить все ресурсы
kubectl get all -n labs
```

### Остановка всех сервисов

```bash
kubectl delete -f .
```

### Просмотр логов

```bash
# Логи конкретного пода
kubectl logs <pod-name> -n labs

# Логи всех подов в namespace
kubectl logs -l app=<app-label> -n labs
```

## Порты и URL

### Node.js серверы:
- **Lilia_Lagunova/Lab7**: http://localhost:3000
- **Lilia_Lagunova/Lab8**: http://localhost:3001
- **Nikita_Sharonov/Lab8**: http://localhost:3003
- **Sofya_Kototova/Lab7**: http://localhost:3004
- **Sofya_Kototova/Lab8**: http://localhost:3005
- **SQL-IntelliJ_Lab8**: http://localhost:3006

### Neo4j веб-интерфейсы:
- **Lilia_Lagunova/Lab8**: http://localhost:7473
- **Nikita_Sharonov/Lab8**: http://localhost:7471
- **Sofya_Kototova/Lab8**: http://localhost:7472
- **SQL-IntelliJ_Lab8**: http://localhost:7474

Порты настроены через NodePort или LoadBalancer сервисы для доступа извне кластера.

## Примечания

- PersistentVolumes используются для хранения данных БД
- Health checks настроены для всех сервисов
- Ресурсы ограничены для локальной разработки

