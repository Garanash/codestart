#!/usr/bin/env python3
"""
Скрипт для инициализации базы данных с тестовыми данными
"""

import asyncio
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine
from app.models import *
from app.core.auth import get_password_hash
from app.core.config import settings

def create_tables():
    """Создание всех таблиц"""
    Base.metadata.create_all(bind=engine)
    print("✅ Таблицы созданы")

def create_admin_user():
    """Создание администратора"""
    db = SessionLocal()
    try:
        # Проверяем, существует ли уже админ
        admin = db.query(User).filter(User.username == "admin").first()
        if admin:
            print("✅ Администратор уже существует")
            return admin

        admin = User(
            username="admin",
            email="admin@leetcode-clone.com",
            hashed_password=get_password_hash("admin123"),
            full_name="Администратор",
            role=UserRole.ADMIN,
            is_active=True,
            is_verified=True
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        print("✅ Администратор создан")
        return admin
    finally:
        db.close()

def create_test_user():
    """Создание тестового пользователя"""
    db = SessionLocal()
    try:
        # Проверяем, существует ли уже тестовый пользователь
        user = db.query(User).filter(User.username == "testuser").first()
        if user:
            print("✅ Тестовый пользователь уже существует")
            return user

        user = User(
            username="testuser",
            email="test@example.com",
            hashed_password=get_password_hash("test123"),
            full_name="Тестовый Пользователь",
            role=UserRole.USER,
            is_active=True,
            is_verified=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print("✅ Тестовый пользователь создан")
        return user
    finally:
        db.close()

def create_tags():
    """Создание тегов"""
    db = SessionLocal()
    try:
        tags_data = [
            {"name": "Массивы", "description": "Задачи с массивами", "color": "#FF6B6B"},
            {"name": "Строки", "description": "Задачи со строками", "color": "#4ECDC4"},
            {"name": "Связанные списки", "description": "Задачи со связанными списками", "color": "#45B7D1"},
            {"name": "Деревья", "description": "Задачи с деревьями", "color": "#96CEB4"},
            {"name": "Графы", "description": "Задачи с графами", "color": "#FFEAA7"},
            {"name": "Динамическое программирование", "description": "Задачи на ДП", "color": "#DDA0DD"},
            {"name": "Жадные алгоритмы", "description": "Жадные алгоритмы", "color": "#98D8C8"},
            {"name": "Двоичный поиск", "description": "Двоичный поиск", "color": "#F7DC6F"},
            {"name": "Сортировка", "description": "Алгоритмы сортировки", "color": "#BB8FCE"},
            {"name": "Хеширование", "description": "Хеш-таблицы и хеширование", "color": "#85C1E9"},
        ]

        created_tags = []
        for tag_data in tags_data:
            existing_tag = db.query(Tag).filter(Tag.name == tag_data["name"]).first()
            if not existing_tag:
                tag = Tag(**tag_data)
                db.add(tag)
                created_tags.append(tag)
            else:
                created_tags.append(existing_tag)

        db.commit()
        print(f"✅ Создано {len(created_tags)} тегов")
        return created_tags
    finally:
        db.close()

def create_problems(admin_user, tags):
    """Создание тестовых задач"""
    db = SessionLocal()
    try:
        problems_data = [
            {
                "title": "Две суммы",
                "description": """Дан массив целых чисел nums и целое число target, верните индексы двух чисел таких, что их сумма равна target.

Вы можете предположить, что каждый вход имеет ровно одно решение, и вы не можете использовать один и тот же элемент дважды.

Вы можете вернуть ответ в любом порядке.

Пример 1:
Входные данные: nums = [2,7,11,15], target = 9
Выходные данные: [0,1]
Объяснение: Поскольку nums[0] + nums[1] == 9, мы возвращаем [0, 1].

Пример 2:
Входные данные: nums = [3,2,4], target = 6
Выходные данные: [1,2]

Пример 3:
Входные данные: nums = [3,3], target = 6
Выходные данные: [0,1]""",
                "difficulty": DifficultyLevel.EASY,
                "time_limit": 1000,
                "memory_limit": 256,
                "test_cases": [
                    {
                        "input_data": "[2,7,11,15]\n9",
                        "expected_output": "[0,1]",
                        "is_hidden": False,
                        "order_index": 0
                    },
                    {
                        "input_data": "[3,2,4]\n6",
                        "expected_output": "[1,2]",
                        "is_hidden": False,
                        "order_index": 1
                    },
                    {
                        "input_data": "[3,3]\n6",
                        "expected_output": "[0,1]",
                        "is_hidden": True,
                        "order_index": 2
                    }
                ],
                "tag_names": ["Массивы", "Хеширование"]
            },
            {
                "title": "Обратная строка",
                "description": """Напишите функцию, которая переворачивает строку. Входная строка задается как массив символов s.

Вы должны сделать это на месте с O(1) дополнительной памяти.

Пример 1:
Входные данные: s = ["h","e","l","l","o"]
Выходные данные: ["o","l","l","e","h"]

Пример 2:
Входные данные: s = ["H","a","n","n","a","h"]
Выходные данные: ["h","a","n","n","a","H"]""",
                "difficulty": DifficultyLevel.EASY,
                "time_limit": 1000,
                "memory_limit": 256,
                "test_cases": [
                    {
                        "input_data": '["h","e","l","l","o"]',
                        "expected_output": '["o","l","l","e","h"]',
                        "is_hidden": False,
                        "order_index": 0
                    },
                    {
                        "input_data": '["H","a","n","n","a","h"]',
                        "expected_output": '["h","a","n","n","a","H"]',
                        "is_hidden": False,
                        "order_index": 1
                    }
                ],
                "tag_names": ["Строки", "Двух указателей"]
            },
            {
                "title": "Максимальная сумма подмассива",
                "description": """Дан массив целых чисел nums, найдите подмассив с наибольшей суммой и верните его сумму.

Пример 1:
Входные данные: nums = [-2,1,-3,4,-1,2,1,-5,4]
Выходные данные: 6
Объяснение: Подмассив [4,-1,2,1] имеет наибольшую сумму 6.

Пример 2:
Входные данные: nums = [1]
Выходные данные: 1

Пример 3:
Входные данные: nums = [5,4,-1,7,8]
Выходные данные: 23""",
                "difficulty": DifficultyLevel.MEDIUM,
                "time_limit": 1000,
                "memory_limit": 256,
                "test_cases": [
                    {
                        "input_data": "[-2,1,-3,4,-1,2,1,-5,4]",
                        "expected_output": "6",
                        "is_hidden": False,
                        "order_index": 0
                    },
                    {
                        "input_data": "[1]",
                        "expected_output": "1",
                        "is_hidden": False,
                        "order_index": 1
                    },
                    {
                        "input_data": "[5,4,-1,7,8]",
                        "expected_output": "23",
                        "is_hidden": True,
                        "order_index": 2
                    }
                ],
                "tag_names": ["Массивы", "Динамическое программирование"]
            }
        ]

        created_problems = []
        for problem_data in problems_data:
            existing_problem = db.query(Problem).filter(Problem.title == problem_data["title"]).first()
            if existing_problem:
                created_problems.append(existing_problem)
                continue

            # Создаем задачу
            problem = Problem(
                title=problem_data["title"],
                description=problem_data["description"],
                difficulty=problem_data["difficulty"],
                time_limit=problem_data["time_limit"],
                memory_limit=problem_data["memory_limit"],
                created_by=admin_user.id,
                is_active=True
            )
            db.add(problem)
            db.flush()  # Получаем ID задачи

            # Создаем тестовые случаи
            for test_case_data in problem_data["test_cases"]:
                test_case = TestCase(
                    problem_id=problem.id,
                    input_data=test_case_data["input_data"],
                    expected_output=test_case_data["expected_output"],
                    is_hidden=test_case_data["is_hidden"],
                    order_index=test_case_data["order_index"]
                )
                db.add(test_case)

            # Добавляем теги
            for tag_name in problem_data["tag_names"]:
                tag = next((t for t in tags if t.name == tag_name), None)
                if tag:
                    problem.tags.append(tag)

            created_problems.append(problem)

        db.commit()
        print(f"✅ Создано {len(created_problems)} задач")
        return created_problems
    finally:
        db.close()

def create_courses(admin_user):
    """Создание тестовых курсов"""
    db = SessionLocal()
    try:
        courses_data = [
            {
                "title": "Основы Python",
                "description": "Изучите основы программирования на Python с нуля",
                "language": "Python",
                "difficulty_level": DifficultyLevel.EASY,
                "lessons": [
                    {
                        "title": "Введение в Python",
                        "content": "В этом уроке вы узнаете основы синтаксиса Python, переменные и типы данных.",
                        "order_index": 0
                    },
                    {
                        "title": "Условные операторы",
                        "content": "Изучите if, elif, else и логические операторы в Python.",
                        "order_index": 1
                    },
                    {
                        "title": "Циклы",
                        "content": "Научитесь использовать for и while циклы для повторения операций.",
                        "order_index": 2
                    }
                ]
            },
            {
                "title": "Алгоритмы и структуры данных",
                "description": "Продвинутый курс по алгоритмам и структурам данных",
                "language": "Python",
                "difficulty_level": DifficultyLevel.HARD,
                "lessons": [
                    {
                        "title": "Сортировка",
                        "content": "Изучите различные алгоритмы сортировки: пузырьковая, быстрая, сортировка слиянием.",
                        "order_index": 0
                    },
                    {
                        "title": "Поиск",
                        "content": "Двоичный поиск и другие алгоритмы поиска.",
                        "order_index": 1
                    },
                    {
                        "title": "Графы",
                        "content": "Обход графов в глубину и ширину, алгоритм Дейкстры.",
                        "order_index": 2
                    }
                ]
            },
            {
                "title": "JavaScript для начинающих",
                "description": "Изучите JavaScript с нуля до создания веб-приложений",
                "language": "JavaScript",
                "difficulty_level": DifficultyLevel.EASY,
                "lessons": [
                    {
                        "title": "Основы JavaScript",
                        "content": "Переменные, функции, объекты в JavaScript.",
                        "order_index": 0
                    },
                    {
                        "title": "DOM манипуляции",
                        "content": "Работа с DOM, события, изменение элементов страницы.",
                        "order_index": 1
                    },
                    {
                        "title": "Асинхронное программирование",
                        "content": "Promises, async/await, работа с API.",
                        "order_index": 2
                    }
                ]
            }
        ]

        created_courses = []
        for course_data in courses_data:
            existing_course = db.query(Course).filter(Course.title == course_data["title"]).first()
            if existing_course:
                created_courses.append(existing_course)
                continue

            # Создаем курс
            course = Course(
                title=course_data["title"],
                description=course_data["description"],
                language=course_data["language"],
                difficulty_level=course_data["difficulty_level"],
                created_by=admin_user.id,
                is_active=True
            )
            db.add(course)
            db.flush()  # Получаем ID курса

            # Создаем уроки
            for lesson_data in course_data["lessons"]:
                lesson = Lesson(
                    course_id=course.id,
                    title=lesson_data["title"],
                    content=lesson_data["content"],
                    order_index=lesson_data["order_index"],
                    is_active=True
                )
                db.add(lesson)

            created_courses.append(course)

        db.commit()
        print(f"✅ Создано {len(created_courses)} курсов")
        return created_courses
    finally:
        db.close()

def create_achievements():
    """Создание достижений"""
    db = SessionLocal()
    try:
        achievements_data = [
            {
                "name": "Первая задача",
                "description": "Решите свою первую задачу",
                "points": 10,
                "condition_type": "problems_solved",
                "condition_value": 1
            },
            {
                "name": "Десятка",
                "description": "Решите 10 задач",
                "points": 50,
                "condition_type": "problems_solved",
                "condition_value": 10
            },
            {
                "name": "Сотня",
                "description": "Решите 100 задач",
                "points": 500,
                "condition_type": "problems_solved",
                "condition_value": 100
            },
            {
                "name": "Стрикер",
                "description": "Решайте задачи 7 дней подряд",
                "points": 100,
                "condition_type": "streak",
                "condition_value": 7
            }
        ]

        created_achievements = []
        for achievement_data in achievements_data:
            existing_achievement = db.query(Achievement).filter(Achievement.name == achievement_data["name"]).first()
            if not existing_achievement:
                achievement = Achievement(**achievement_data)
                db.add(achievement)
                created_achievements.append(achievement)
            else:
                created_achievements.append(existing_achievement)

        db.commit()
        print(f"✅ Создано {len(created_achievements)} достижений")
        return created_achievements
    finally:
        db.close()

def main():
    """Основная функция инициализации"""
    print("🚀 Начинаем инициализацию базы данных...")
    
    # Создаем таблицы
    create_tables()
    
    # Создаем пользователей
    admin_user = create_admin_user()
    test_user = create_test_user()
    
    # Создаем теги
    tags = create_tags()
    
    # Создаем задачи
    problems = create_problems(admin_user, tags)
    
    # Создаем курсы
    courses = create_courses(admin_user)
    
    # Создаем достижения
    achievements = create_achievements()
    
    print("\n🎉 Инициализация завершена!")
    print("\n📋 Созданные данные:")
    print(f"👤 Пользователи: admin (admin123), testuser (test123)")
    print(f"🏷️  Теги: {len(tags)}")
    print(f"📝 Задачи: {len(problems)}")
    print(f"📚 Курсы: {len(courses)}")
    print(f"🏆 Достижения: {len(achievements)}")
    print("\n🌐 Доступ к API: http://localhost:8000/api/docs")
    print("🌐 Доступ к фронтенду: http://localhost:3000")

if __name__ == "__main__":
    main()
