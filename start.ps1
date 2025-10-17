# LeetCode Clone - PowerShell скрипт быстрого запуска

Write-Host "🚀 LeetCode Clone - Быстрый запуск" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Green

# Проверяем наличие Docker
try {
    docker --version | Out-Null
    Write-Host "✅ Docker найден" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker не установлен. Пожалуйста, установите Docker Desktop." -ForegroundColor Red
    exit 1
}

try {
    docker-compose --version | Out-Null
    Write-Host "✅ Docker Compose найден" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker Compose не установлен. Пожалуйста, установите Docker Compose." -ForegroundColor Red
    exit 1
}

# Останавливаем существующие контейнеры
Write-Host "🛑 Останавливаем существующие контейнеры..." -ForegroundColor Yellow
docker-compose down

# Запускаем сервисы
Write-Host "🚀 Запускаем сервисы..." -ForegroundColor Yellow
docker-compose up -d

# Ждем запуска базы данных
Write-Host "⏳ Ждем запуска базы данных..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Проверяем статус контейнеров
Write-Host "📊 Статус контейнеров:" -ForegroundColor Cyan
docker-compose ps

# Инициализируем базу данных
Write-Host "🗄️  Инициализируем базу данных..." -ForegroundColor Yellow
docker-compose exec -T backend python init_db.py

Write-Host ""
Write-Host "🎉 Запуск завершен!" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Доступ к приложению:" -ForegroundColor Cyan
Write-Host "   🌐 Веб-приложение: http://localhost:3000" -ForegroundColor White
Write-Host "   📚 API документация: http://localhost:8000/api/docs" -ForegroundColor White
Write-Host "   📊 Статус сервисов: docker-compose ps" -ForegroundColor White
Write-Host ""
Write-Host "👤 Тестовые аккаунты:" -ForegroundColor Cyan
Write-Host "   🔑 Администратор: admin / admin123" -ForegroundColor White
Write-Host "   👤 Пользователь: testuser / test123" -ForegroundColor White
Write-Host ""
Write-Host "📱 Для запуска мобильного приложения:" -ForegroundColor Cyan
Write-Host "   cd mobile && npm install && npm start" -ForegroundColor White
Write-Host ""
Write-Host "🛑 Для остановки: docker-compose down" -ForegroundColor Yellow
