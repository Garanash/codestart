from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.auth import get_current_active_user, get_current_admin_user
from app.models import User
from app.schemas import (
    ProblemCreate, ProblemResponse, ProblemDetail, ProblemUpdate,
    SubmissionCreate, SubmissionResponse, TagCreate, TagResponse, TagUpdate
)
from app.crud import ProblemCRUD, SubmissionCRUD, TagCRUD
from app.core.exceptions import NotFoundError, ValidationError
from app.tasks import execute_code_task

router = APIRouter()

@router.post("/", response_model=ProblemResponse)
async def create_problem(
    problem_data: ProblemCreate,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Создание новой задачи (только для админов)"""
    problem = ProblemCRUD.create_problem(db, problem_data, current_user.id)
    return problem

@router.get("/", response_model=List[ProblemResponse])
async def get_problems(
    skip: int = 0,
    limit: int = 100,
    difficulty: Optional[str] = None,
    tag_ids: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Получение списка задач с фильтрацией"""
    tag_ids_list = None
    if tag_ids:
        tag_ids_list = [int(tag_id) for tag_id in tag_ids.split(",")]
    
    problems = ProblemCRUD.get_problems(
        db, skip=skip, limit=limit, difficulty=difficulty,
        tag_ids=tag_ids_list, search=search
    )
    return problems

@router.get("/{problem_id}", response_model=ProblemDetail)
async def get_problem(
    problem_id: int,
    db: Session = Depends(get_db)
):
    """Получение задачи по ID"""
    problem = ProblemCRUD.get_problem_by_id(db, problem_id)
    if not problem:
        raise NotFoundError("Задача не найдена")
    
    # Скрываем скрытые тестовые случаи для обычных пользователей
    visible_test_cases = [tc for tc in problem.test_cases if not tc.is_hidden]
    
    return ProblemDetail(
        **problem.__dict__,
        test_cases=visible_test_cases,
        submissions=[]
    )

@router.put("/{problem_id}", response_model=ProblemResponse)
async def update_problem(
    problem_id: int,
    problem_update: ProblemUpdate,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Обновление задачи (только для админов)"""
    problem = ProblemCRUD.update_problem(db, problem_id, problem_update)
    if not problem:
        raise NotFoundError("Задача не найдена")
    return problem

@router.delete("/{problem_id}")
async def delete_problem(
    problem_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Удаление задачи (только для админов)"""
    success = ProblemCRUD.delete_problem(db, problem_id)
    if not success:
        raise NotFoundError("Задача не найдена")
    return {"message": "Задача успешно удалена"}

@router.post("/{problem_id}/submit", response_model=SubmissionResponse)
async def submit_solution(
    problem_id: int,
    submission_data: SubmissionCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Отправка решения задачи"""
    # Проверяем, существует ли задача
    problem = ProblemCRUD.get_problem_by_id(db, problem_id)
    if not problem:
        raise NotFoundError("Задача не найдена")
    
    # Создаем отправку
    submission_dict = submission_data.dict()
    submission_dict.update({
        "user_id": current_user.id,
        "problem_id": problem_id,
        "status": "pending"
    })
    
    submission = SubmissionCRUD.create_submission(db, submission_dict)
    
    # Запускаем задачу выполнения кода в фоне
    execute_code_task.delay(submission.id)
    
    return submission

@router.get("/{problem_id}/submissions", response_model=List[SubmissionResponse])
async def get_problem_submissions(
    problem_id: int,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Получение отправок по задаче"""
    submissions = SubmissionCRUD.get_submissions_by_problem(db, problem_id, skip, limit)
    return submissions

# Tag endpoints
@router.post("/tags/", response_model=TagResponse)
async def create_tag(
    tag_data: TagCreate,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Создание тега (только для админов)"""
    tag = TagCRUD.create_tag(db, tag_data)
    return tag

@router.get("/tags/", response_model=List[TagResponse])
async def get_tags(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Получение списка тегов"""
    tags = TagCRUD.get_tags(db, skip, limit)
    return tags

@router.put("/tags/{tag_id}", response_model=TagResponse)
async def update_tag(
    tag_id: int,
    tag_update: TagUpdate,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Обновление тега (только для админов)"""
    tag = TagCRUD.update_tag(db, tag_id, tag_update)
    if not tag:
        raise NotFoundError("Тег не найден")
    return tag
