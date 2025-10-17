# LeetCode Clone - Платформа для решения задач программирования

Полноценная платформа для решения задач программирования с современным веб-интерфейсом и мобильным приложением.

## 🚀 Возможности

### Для пользователей:
- **Решение задач** - Более 1000 задач различной сложности
- **Множество языков** - Python, JavaScript, Java, C++, и другие
- **Онлайн редактор** - Monaco Editor с подсветкой синтаксиса
- **Система достижений** - Получайте награды за прогресс
- **Курсы программирования** - Изучайте языки программирования
- **Статистика** - Отслеживайте свой прогресс
- **Мобильное приложение** - Решайте задачи на ходу

### Для администраторов:
- **Управление задачами** - Создание и редактирование задач
- **Управление курсами** - Создание учебных курсов
- **Управление пользователями** - Модерация пользователей
- **Система тегов** - Организация задач по темам

## 🛠 Технологический стек

### Backend:
- **FastAPI** - Современный веб-фреймворк для Python
- **PostgreSQL** - Надежная реляционная база данных
- **Redis** - Кэширование и очереди задач
- **Celery** - Асинхронная обработка задач
- **SQLAlchemy** - ORM для работы с базой данных
- **Alembic** - Миграции базы данных
- **JWT** - Аутентификация и авторизация

### Frontend (Web):
- **React 18** - Современная библиотека для UI
- **TypeScript** - Типизированный JavaScript
- **Material-UI** - Компоненты интерфейса
- **React Query** - Управление состоянием сервера
- **React Router** - Маршрутизация
- **Monaco Editor** - Редактор кода

### Mobile:
- **React Native** - Кроссплатформенная разработка
- **React Navigation** - Навигация в мобильном приложении
- **React Native Paper** - Material Design компоненты

### DevOps:
- **Docker** - Контейнеризация приложения
- **Docker Compose** - Оркестрация сервисов

## 📦 Установка и запуск

### Предварительные требования:
- Docker и Docker Compose
- Node.js 18+ (для разработки)
- Python 3.11+ (для разработки)

### Быстрый запуск с Docker:

1. **Клонируйте репозиторий:**
```bash
git clone <repository-url>
cd leetcode-clone
```

2. **Запустите все сервисы:**
```bash
docker-compose up -d
```

3. **Инициализируйте базу данных:**
```bash
docker-compose exec backend python init_db.py
```

4. **Откройте приложение:**
- Веб-приложение: http://localhost:3000
- API документация: http://localhost:8000/api/docs
- Мобильное приложение: Запустите `npm start` в папке `mobile/`

### Разработка без Docker:

#### Backend:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Запустите PostgreSQL и Redis локально
# Создайте базу данных leetcode_clone

# Запустите миграции
alembic upgrade head

# Инициализируйте данные
python init_db.py

# Запустите сервер
uvicorn main:app --reload
```

#### Frontend:
```bash
cd frontend
npm install
npm start
```

#### Mobile:
```bash
cd mobile
npm install
npm start
```

## 🔧 Конфигурация

### Переменные окружения:

Создайте файл `.env` в папке `backend/`:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/leetcode_clone
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=your-secret-key-here-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
CELERY_BROKER_URL=redis://localhost:6379/1
CELERY_RESULT_BACKEND=redis://localhost:6379/2
ENVIRONMENT=development
DEBUG=True
```

## 📱 API Документация

API документация доступна по адресу: http://localhost:8000/api/docs

### Основные эндпоинты:

#### Аутентификация:
- `POST /api/v1/auth/login` - Вход в систему
- `POST /api/v1/auth/logout` - Выход из системы
- `GET /api/v1/auth/me` - Получение текущего пользователя

#### Задачи:
- `GET /api/v1/problems/` - Список задач
- `GET /api/v1/problems/{id}` - Детали задачи
- `POST /api/v1/problems/{id}/submit` - Отправка решения

#### Курсы:
- `GET /api/v1/courses/` - Список курсов
- `GET /api/v1/courses/{id}` - Детали курса
- `POST /api/v1/courses/{id}/enroll` - Запись на курс

## 🧪 Тестирование

### Backend тесты:
```bash
cd backend
pytest
```

### Frontend тесты:
```bash
cd frontend
npm test
```

## 📊 Мониторинг

- **Celery Flower** (планируется): http://localhost:5555
- **Redis Commander** (планируется): http://localhost:8081

## 🤝 Вклад в проект

1. Форкните репозиторий
2. Создайте ветку для новой функции (`git checkout -b feature/amazing-feature`)
3. Зафиксируйте изменения (`git commit -m 'Add amazing feature'`)
4. Отправьте в ветку (`git push origin feature/amazing-feature`)
5. Откройте Pull Request

## 📝 Лицензия

Этот проект лицензирован под MIT License - см. файл [LICENSE](LICENSE) для деталей.

## 🆘 Поддержка

Если у вас возникли вопросы или проблемы:

1. Проверьте [Issues](https://github.com/your-repo/issues)
2. Создайте новый Issue с подробным описанием
3. Свяжитесь с командой разработки

## 🗺 Roadmap

### Ближайшие планы:
- [ ] Система рейтингов и лидербордов
- [ ] Контесты и соревнования
- [ ] Социальные функции (комментарии, обсуждения)
- [ ] Интеграция с GitHub
- [ ] Расширенная аналитика прогресса
- [ ] Поддержка больше языков программирования
- [ ] Система уведомлений
- [ ] Темная тема

### Долгосрочные цели:
- [ ] Машинное обучение для рекомендаций задач
- [ ] Видео-уроки и интерактивные курсы
- [ ] Интеграция с IDE
- [ ] API для внешних разработчиков
- [ ] Мобильные уведомления
- [ ] Офлайн режим для мобильного приложения

---

**Создано с ❤️ для сообщества программистов**
