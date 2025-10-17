from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
import logging

logger = logging.getLogger(__name__)

class CustomException(Exception):
    def __init__(self, message: str, status_code: int = 400):
        self.message = message
        self.status_code = status_code

class ValidationError(CustomException):
    def __init__(self, message: str):
        super().__init__(message, 422)

class NotFoundError(CustomException):
    def __init__(self, message: str):
        super().__init__(message, 404)

class UnauthorizedError(CustomException):
    def __init__(self, message: str):
        super().__init__(message, 401)

class ForbiddenError(CustomException):
    def __init__(self, message: str):
        super().__init__(message, 403)

def setup_exception_handlers(app: FastAPI):
    """Настройка обработчиков исключений"""
    
    @app.exception_handler(CustomException)
    async def custom_exception_handler(request: Request, exc: CustomException):
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.message}
        )
    
    @app.exception_handler(IntegrityError)
    async def integrity_error_handler(request: Request, exc: IntegrityError):
        logger.error(f"Integrity error: {exc}")
        return JSONResponse(
            status_code=400,
            content={"detail": "Нарушение целостности данных"}
        )
    
    @app.exception_handler(HTTPException)
    async def http_exception_handler(request: Request, exc: HTTPException):
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.detail}
        )
    
    @app.exception_handler(Exception)
    async def general_exception_handler(request: Request, exc: Exception):
        logger.error(f"Unexpected error: {exc}")
        return JSONResponse(
            status_code=500,
            content={"detail": "Внутренняя ошибка сервера"}
        )
