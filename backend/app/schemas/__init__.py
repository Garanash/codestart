from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime
from app.models import DifficultyLevel, UserRole

# Base schemas
class BaseSchema(BaseModel):
    class Config:
        from_attributes = True

# User schemas
class UserBase(BaseSchema):
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    bio: Optional[str] = None

class UserCreate(UserBase):
    password: str
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Пароль должен содержать минимум 8 символов')
        return v

class UserUpdate(BaseSchema):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None

class UserResponse(UserBase):
    id: int
    is_active: bool
    is_verified: bool
    role: UserRole
    avatar_url: Optional[str] = None
    created_at: datetime

class UserProfile(UserResponse):
    solved_problems_count: int = 0
    achievements_count: int = 0
    total_submissions: int = 0

# Problem schemas
class ProblemBase(BaseSchema):
    title: str
    description: str
    difficulty: DifficultyLevel
    time_limit: int = 1000
    memory_limit: int = 256

class ProblemCreate(ProblemBase):
    test_cases: List['TestCaseCreate']
    tag_ids: List[int] = []

class ProblemUpdate(BaseSchema):
    title: Optional[str] = None
    description: Optional[str] = None
    difficulty: Optional[DifficultyLevel] = None
    time_limit: Optional[int] = None
    memory_limit: Optional[int] = None
    is_active: Optional[bool] = None

class ProblemResponse(ProblemBase):
    id: int
    is_active: bool
    created_at: datetime
    tags: List['TagResponse'] = []
    solved_count: int = 0

class ProblemDetail(ProblemResponse):
    test_cases: List['TestCaseResponse'] = []
    submissions: List['SubmissionResponse'] = []

# Test case schemas
class TestCaseBase(BaseSchema):
    input_data: str
    expected_output: str
    is_hidden: bool = False
    order_index: int = 0

class TestCaseCreate(TestCaseBase):
    pass

class TestCaseResponse(TestCaseBase):
    id: int
    problem_id: int

# Submission schemas
class SubmissionBase(BaseSchema):
    code: str
    language: str

class SubmissionCreate(SubmissionBase):
    problem_id: int

class SubmissionResponse(SubmissionBase):
    id: int
    user_id: int
    problem_id: int
    status: str
    execution_time: Optional[int] = None
    memory_used: Optional[int] = None
    created_at: datetime

# Tag schemas
class TagBase(BaseSchema):
    name: str
    description: Optional[str] = None
    color: str = "#000000"

class TagCreate(TagBase):
    pass

class TagUpdate(BaseSchema):
    name: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None

class TagResponse(TagBase):
    id: int

# Achievement schemas
class AchievementBase(BaseSchema):
    name: str
    description: Optional[str] = None
    icon_url: Optional[str] = None
    points: int = 0
    condition_type: str
    condition_value: int

class AchievementCreate(AchievementBase):
    pass

class AchievementResponse(AchievementBase):
    id: int

# Course schemas
class CourseBase(BaseSchema):
    title: str
    description: Optional[str] = None
    language: str
    difficulty_level: DifficultyLevel

class CourseCreate(CourseBase):
    pass

class CourseUpdate(BaseSchema):
    title: Optional[str] = None
    description: Optional[str] = None
    language: Optional[str] = None
    difficulty_level: Optional[DifficultyLevel] = None
    is_active: Optional[bool] = None

class CourseResponse(CourseBase):
    id: int
    is_active: bool
    created_at: datetime
    lessons_count: int = 0
    enrolled_count: int = 0

class CourseDetail(CourseResponse):
    lessons: List['LessonResponse'] = []

# Lesson schemas
class LessonBase(BaseSchema):
    title: str
    content: str
    order_index: int = 0

class LessonCreate(LessonBase):
    course_id: int

class LessonUpdate(BaseSchema):
    title: Optional[str] = None
    content: Optional[str] = None
    order_index: Optional[int] = None
    is_active: Optional[bool] = None

class LessonResponse(LessonBase):
    id: int
    course_id: int
    is_active: bool
    created_at: datetime

# Auth schemas
class Token(BaseSchema):
    access_token: str
    token_type: str

class TokenData(BaseSchema):
    username: Optional[str] = None

class LoginRequest(BaseSchema):
    username: str
    password: str

# Update forward references
ProblemCreate.model_rebuild()
ProblemResponse.model_rebuild()
ProblemDetail.model_rebuild()
TestCaseResponse.model_rebuild()
SubmissionResponse.model_rebuild()
TagResponse.model_rebuild()
AchievementResponse.model_rebuild()
CourseResponse.model_rebuild()
CourseDetail.model_rebuild()
LessonResponse.model_rebuild()
