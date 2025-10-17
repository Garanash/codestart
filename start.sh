#!/bin/bash

# LeetCode Clone - Скрипт быстрого запуска

echo "🚀 LeetCode Clone - Быстрый запуск"
echo "=================================="

# Проверяем наличие Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен. Пожалуйста, установите Docker и Docker Compose."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose не установлен. Пожалуйста, установите Docker Compose."
    exit 1
fi

echo "✅ Docker и Docker Compose найдены"

# Останавливаем существующие контейнеры
echo "🛑 Останавливаем существующие контейнеры..."
docker-compose down

# Запускаем сервисы
echo "🚀 Запускаем сервисы..."
docker-compose up -d

# Ждем запуска базы данных
echo "⏳ Ждем запуска базы данных..."
sleep 10

# Проверяем статус контейнеров
echo "📊 Статус контейнеров:"
docker-compose ps

# Инициализируем базу данных
echo "🗄️  Инициализируем базу данных..."
docker-compose exec -T backend python init_db.py

echo ""
echo "🎉 Запуск завершен!"
echo ""
echo "📱 Доступ к приложению:"
echo "   🌐 Веб-приложение: http://localhost:3000"
echo "   📚 API документация: http://localhost:8000/api/docs"
echo "   📊 Статус сервисов: docker-compose ps"
echo ""
echo "👤 Тестовые аккаунты:"
echo "   🔑 Администратор: admin / admin123"
echo "   👤 Пользователь: testuser / test123"
echo ""
echo "📱 Для запуска мобильного приложения:"
echo "   cd mobile && npm install && npm start"
echo ""
echo "🛑 Для остановки: docker-compose down"
