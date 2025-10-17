from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.auth import get_current_active_user, get_current_admin_user, authenticate_user, create_access_token
from app.models import User
from app.schemas import LoginRequest, Token, UserResponse
from app.crud import UserCRUD
from app.core.exceptions import UnauthorizedError, ValidationError

router = APIRouter()

@router.post("/login", response_model=Token)
async def login(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    """Вход в систему"""
    user = authenticate_user(db, login_data.username, login_data.password)
    if not user:
        raise UnauthorizedError("Неверное имя пользователя или пароль")
    
    if not user.is_active:
        raise UnauthorizedError("Аккаунт деактивирован")
    
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/logout")
async def logout(
    current_user: User = Depends(get_current_active_user)
):
    """Выход из системы"""
    # В реальном приложении здесь можно добавить логику для инвалидации токена
    return {"message": "Успешный выход из системы"}

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_active_user)
):
    """Получение информации о текущем пользователе"""
    return current_user

@router.post("/refresh", response_model=Token)
async def refresh_token(
    current_user: User = Depends(get_current_active_user)
):
    """Обновление токена"""
    access_token = create_access_token(data={"sub": current_user.username})
    return {"access_token": access_token, "token_type": "bearer"}
