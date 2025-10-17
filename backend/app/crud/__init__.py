from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from app.models import User, Problem, TestCase, Submission, Tag, Achievement, Course, Lesson
from app.schemas import UserCreate, UserUpdate, ProblemCreate, ProblemUpdate, TagCreate, TagUpdate
from app.core.auth import get_password_hash
from app.core.exceptions import NotFoundError, ValidationError

# User CRUD
class UserCRUD:
    @staticmethod
    def create_user(db: Session, user: UserCreate) -> User:
        """Создание пользователя"""
        hashed_password = get_password_hash(user.password)
        db_user = User(
            username=user.username,
            email=user.email,
            hashed_password=hashed_password,
            full_name=user.full_name,
            bio=user.bio
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user
    
    @staticmethod
    def get_user_by_id(db: Session, user_id: int) -> Optional[User]:
        """Получение пользователя по ID"""
        return db.query(User).filter(User.id == user_id).first()
    
    @staticmethod
    def get_user_by_username(db: Session, username: str) -> Optional[User]:
        """Получение пользователя по имени"""
        return db.query(User).filter(User.username == username).first()
    
    @staticmethod
    def get_user_by_email(db: Session, email: str) -> Optional[User]:
        """Получение пользователя по email"""
        return db.query(User).filter(User.email == email).first()
    
    @staticmethod
    def update_user(db: Session, user_id: int, user_update: UserUpdate) -> Optional[User]:
        """Обновление пользователя"""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return None
        
        update_data = user_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(user, field, value)
        
        db.commit()
        db.refresh(user)
        return user
    
    @staticmethod
    def get_users(db: Session, skip: int = 0, limit: int = 100) -> List[User]:
        """Получение списка пользователей"""
        return db.query(User).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_user_stats(db: Session, user_id: int) -> dict:
        """Получение статистики пользователя"""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise NotFoundError("Пользователь не найден")
        
        solved_count = len(user.solved_problems)
        submissions_count = db.query(Submission).filter(Submission.user_id == user_id).count()
        achievements_count = len(user.achievements)
        
        return {
            "solved_problems": solved_count,
            "total_submissions": submissions_count,
            "achievements": achievements_count
        }

# Problem CRUD
class ProblemCRUD:
    @staticmethod
    def create_problem(db: Session, problem: ProblemCreate, creator_id: int) -> Problem:
        """Создание задачи"""
        db_problem = Problem(
            title=problem.title,
            description=problem.description,
            difficulty=problem.difficulty,
            time_limit=problem.time_limit,
            memory_limit=problem.memory_limit,
            created_by=creator_id
        )
        db.add(db_problem)
        db.commit()
        db.refresh(db_problem)
        
        # Добавление тестовых случаев
        for test_case in problem.test_cases:
            db_test_case = TestCase(
                problem_id=db_problem.id,
                input_data=test_case.input_data,
                expected_output=test_case.expected_output,
                is_hidden=test_case.is_hidden,
                order_index=test_case.order_index
            )
            db.add(db_test_case)
        
        # Добавление тегов
        if problem.tag_ids:
            tags = db.query(Tag).filter(Tag.id.in_(problem.tag_ids)).all()
            db_problem.tags.extend(tags)
        
        db.commit()
        return db_problem
    
    @staticmethod
    def get_problem_by_id(db: Session, problem_id: int) -> Optional[Problem]:
        """Получение задачи по ID"""
        return db.query(Problem).filter(Problem.id == problem_id).first()
    
    @staticmethod
    def get_problems(
        db: Session, 
        skip: int = 0, 
        limit: int = 100,
        difficulty: Optional[str] = None,
        tag_ids: Optional[List[int]] = None,
        search: Optional[str] = None
    ) -> List[Problem]:
        """Получение списка задач с фильтрацией"""
        query = db.query(Problem).filter(Problem.is_active == True)
        
        if difficulty:
            query = query.filter(Problem.difficulty == difficulty)
        
        if tag_ids:
            query = query.join(Problem.tags).filter(Tag.id.in_(tag_ids))
        
        if search:
            query = query.filter(
                or_(
                    Problem.title.ilike(f"%{search}%"),
                    Problem.description.ilike(f"%{search}%")
                )
            )
        
        return query.offset(skip).limit(limit).all()
    
    @staticmethod
    def update_problem(db: Session, problem_id: int, problem_update: ProblemUpdate) -> Optional[Problem]:
        """Обновление задачи"""
        problem = db.query(Problem).filter(Problem.id == problem_id).first()
        if not problem:
            return None
        
        update_data = problem_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(problem, field, value)
        
        db.commit()
        db.refresh(problem)
        return problem
    
    @staticmethod
    def delete_problem(db: Session, problem_id: int) -> bool:
        """Удаление задачи"""
        problem = db.query(Problem).filter(Problem.id == problem_id).first()
        if not problem:
            return False
        
        db.delete(problem)
        db.commit()
        return True

# Tag CRUD
class TagCRUD:
    @staticmethod
    def create_tag(db: Session, tag: TagCreate) -> Tag:
        """Создание тега"""
        db_tag = Tag(
            name=tag.name,
            description=tag.description,
            color=tag.color
        )
        db.add(db_tag)
        db.commit()
        db.refresh(db_tag)
        return db_tag
    
    @staticmethod
    def get_tag_by_id(db: Session, tag_id: int) -> Optional[Tag]:
        """Получение тега по ID"""
        return db.query(Tag).filter(Tag.id == tag_id).first()
    
    @staticmethod
    def get_tags(db: Session, skip: int = 0, limit: int = 100) -> List[Tag]:
        """Получение списка тегов"""
        return db.query(Tag).offset(skip).limit(limit).all()
    
    @staticmethod
    def update_tag(db: Session, tag_id: int, tag_update: TagUpdate) -> Optional[Tag]:
        """Обновление тега"""
        tag = db.query(Tag).filter(Tag.id == tag_id).first()
        if not tag:
            return None
        
        update_data = tag_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(tag, field, value)
        
        db.commit()
        db.refresh(tag)
        return tag

# Submission CRUD
class SubmissionCRUD:
    @staticmethod
    def create_submission(db: Session, submission_data: dict) -> Submission:
        """Создание отправки решения"""
        db_submission = Submission(**submission_data)
        db.add(db_submission)
        db.commit()
        db.refresh(db_submission)
        return db_submission
    
    @staticmethod
    def get_submissions_by_user(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[Submission]:
        """Получение отправок пользователя"""
        return db.query(Submission).filter(Submission.user_id == user_id).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_submissions_by_problem(db: Session, problem_id: int, skip: int = 0, limit: int = 100) -> List[Submission]:
        """Получение отправок по задаче"""
        return db.query(Submission).filter(Submission.problem_id == problem_id).offset(skip).limit(limit).all()
    
    @staticmethod
    def update_submission_status(db: Session, submission_id: int, status: str, execution_time: int = None, memory_used: int = None) -> Optional[Submission]:
        """Обновление статуса отправки"""
        submission = db.query(Submission).filter(Submission.id == submission_id).first()
        if not submission:
            return None
        
        submission.status = status
        if execution_time is not None:
            submission.execution_time = execution_time
        if memory_used is not None:
            submission.memory_used = memory_used
        
        db.commit()
        db.refresh(submission)
        return submission

# Course CRUD
class CourseCRUD:
    @staticmethod
    def create_course(db: Session, course_data: dict, creator_id: int) -> Course:
        """Создание курса"""
        db_course = Course(
            title=course_data["title"],
            description=course_data["description"],
            language=course_data["language"],
            difficulty_level=course_data["difficulty_level"],
            created_by=creator_id
        )
        db.add(db_course)
        db.commit()
        db.refresh(db_course)
        return db_course
    
    @staticmethod
    def get_course_by_id(db: Session, course_id: int) -> Optional[Course]:
        """Получение курса по ID"""
        return db.query(Course).filter(Course.id == course_id).first()
    
    @staticmethod
    def get_courses(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        language: Optional[str] = None,
        difficulty: Optional[str] = None
    ) -> List[Course]:
        """Получение списка курсов"""
        query = db.query(Course).filter(Course.is_active == True)
        
        if language:
            query = query.filter(Course.language == language)
        
        if difficulty:
            query = query.filter(Course.difficulty_level == difficulty)
        
        return query.offset(skip).limit(limit).all()
    
    @staticmethod
    def enroll_user(db: Session, user_id: int, course_id: int) -> bool:
        """Запись пользователя на курс"""
        # Проверяем, не записан ли уже пользователь
        existing_enrollment = db.query(CourseEnrollment).filter(
            and_(CourseEnrollment.user_id == user_id, CourseEnrollment.course_id == course_id)
        ).first()
        
        if existing_enrollment:
            return False
        
        enrollment = CourseEnrollment(user_id=user_id, course_id=course_id)
        db.add(enrollment)
        db.commit()
        return True

# Lesson CRUD
class LessonCRUD:
    @staticmethod
    def create_lesson(db: Session, lesson_data: dict) -> Lesson:
        """Создание урока"""
        db_lesson = Lesson(**lesson_data)
        db.add(db_lesson)
        db.commit()
        db.refresh(db_lesson)
        return db_lesson
    
    @staticmethod
    def get_lesson_by_id(db: Session, lesson_id: int) -> Optional[Lesson]:
        """Получение урока по ID"""
        return db.query(Lesson).filter(Lesson.id == lesson_id).first()
    
    @staticmethod
    def get_lessons_by_course(db: Session, course_id: int) -> List[Lesson]:
        """Получение уроков курса"""
        return db.query(Lesson).filter(
            and_(Lesson.course_id == course_id, Lesson.is_active == True)
        ).order_by(Lesson.order_index).all()
    
    @staticmethod
    def complete_lesson(db: Session, user_id: int, lesson_id: int) -> bool:
        """Отметка урока как завершенного"""
        # Проверяем, не завершен ли уже урок
        existing_completion = db.query(LessonCompletion).filter(
            and_(LessonCompletion.user_id == user_id, LessonCompletion.lesson_id == lesson_id)
        ).first()
        
        if existing_completion:
            return False
        
        completion = LessonCompletion(user_id=user_id, lesson_id=lesson_id)
        db.add(completion)
        db.commit()
        return True
