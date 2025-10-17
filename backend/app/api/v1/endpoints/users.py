from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.auth import get_current_active_user, get_current_admin_user
from app.models import User
from app.schemas import UserCreate, UserResponse, UserUpdate, UserProfile
from app.crud import UserCRUD
from app.core.exceptions import NotFoundError, ValidationError

router = APIRouter()

@router.post("/register", response_model=UserResponse)
async def register_user(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    """Регистрация нового пользователя"""
    # Проверяем, не существует ли уже пользователь с таким именем или email
    existing_user = UserCRUD.get_user_by_username(db, user_data.username)
    if existing_user:
        raise ValidationError("Пользователь с таким именем уже существует")
    
    existing_email = UserCRUD.get_user_by_email(db, user_data.email)
    if existing_email:
        raise ValidationError("Пользователь с таким email уже существует")
    
    user = UserCRUD.create_user(db, user_data)
    return user

@router.get("/me", response_model=UserProfile)
async def get_current_user_profile(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Получение профиля текущего пользователя"""
    stats = UserCRUD.get_user_stats(db, current_user.id)
    return UserProfile(
        **current_user.__dict__,
        solved_problems_count=stats["solved_problems"],
        achievements_count=stats["achievements"],
        total_submissions=stats["total_submissions"]
    )

@router.put("/me", response_model=UserResponse)
async def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Обновление профиля текущего пользователя"""
    updated_user = UserCRUD.update_user(db, current_user.id, user_update)
    if not updated_user:
        raise NotFoundError("Пользователь не найден")
    return updated_user

@router.get("/{user_id}", response_model=UserProfile)
async def get_user_profile(
    user_id: int,
    db: Session = Depends(get_db)
):
    """Получение профиля пользователя по ID"""
    user = UserCRUD.get_user_by_id(db, user_id)
    if not user:
        raise NotFoundError("Пользователь не найден")
    
    stats = UserCRUD.get_user_stats(db, user_id)
    return UserProfile(
        **user.__dict__,
        solved_problems_count=stats["solved_problems"],
        achievements_count=stats["achievements"],
        total_submissions=stats["total_submissions"]
    )

@router.get("/", response_model=List[UserResponse])
async def get_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Получение списка пользователей (только для админов)"""
    users = UserCRUD.get_users(db, skip=skip, limit=limit)
    return users

@router.delete("/{user_id}")
async def delete_user(
    user_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Удаление пользователя (только для админов)"""
    user = UserCRUD.get_user_by_id(db, user_id)
    if not user:
        raise NotFoundError("Пользователь не найден")
    
    # Нельзя удалить самого себя
    if user_id == current_user.id:
        raise ValidationError("Нельзя удалить самого себя")
    
    db.delete(user)
    db.commit()
    return {"message": "Пользователь успешно удален"}
