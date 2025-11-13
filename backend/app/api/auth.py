from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.user import UserCreate, UserLogin, UserResponse, Token
from app.services.auth_service import auth_service

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user"""
    user = auth_service.register_user(db, user_data)
    return user


@router.post("/login", response_model=dict)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    """Login and get access token"""
    result = auth_service.authenticate_user(db, login_data)
    return {
        "access_token": result["access_token"],
        "token_type": result["token_type"],
        "user": UserResponse.model_validate(result["user"])
    }


@router.get("/me", response_model=UserResponse)
def get_current_user_info(
    db: Session = Depends(get_db),
    current_user = Depends(lambda: __import__('app.core.dependencies', fromlist=['get_current_active_user']).get_current_active_user)
):
    """Get current user information"""
    return current_user
