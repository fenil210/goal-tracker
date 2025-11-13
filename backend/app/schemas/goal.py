from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Dict, Any
from app.models.goal import GoalCategory, GoalStatus


class MilestoneBase(BaseModel):
    title: str
    description: Optional[str] = None
    order: int = 0
    target_date: Optional[datetime] = None


class MilestoneCreate(MilestoneBase):
    pass


class MilestoneUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_completed: Optional[bool] = None
    order: Optional[int] = None
    target_date: Optional[datetime] = None


class MilestoneResponse(MilestoneBase):
    id: int
    goal_id: int
    is_completed: bool
    completed_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class GoalBase(BaseModel):
    title: str
    description: Optional[str] = None
    category: GoalCategory


class GoalCreate(BaseModel):
    natural_language_input: str  # User's natural language goal description


class GoalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[GoalCategory] = None
    status: Optional[GoalStatus] = None
    priority: Optional[int] = None
    start_date: Optional[datetime] = None
    target_date: Optional[datetime] = None


class GoalResponse(GoalBase):
    id: int
    user_id: int
    status: GoalStatus
    frequency: Optional[str] = None
    duration: Optional[str] = None
    success_metrics: Optional[List[Dict[str, Any]]] = None
    obstacles: Optional[List[Dict[str, Any]]] = None
    motivational_content: Optional[str] = None
    priority: int
    start_date: Optional[datetime] = None
    target_date: Optional[datetime] = None
    current_streak: int
    longest_streak: int
    completion_rate: float
    ai_generated: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    milestones: List[MilestoneResponse] = []

    class Config:
        from_attributes = True


class GoalWithProgress(GoalResponse):
    recent_progress: List["ProgressEntryResponse"] = []


class ProgressEntryBase(BaseModel):
    note: Optional[str] = None
    value: Optional[float] = None


class ProgressEntryCreate(ProgressEntryBase):
    goal_id: int


class ProgressEntryResponse(ProgressEntryBase):
    id: int
    goal_id: int
    attachments: Optional[List[str]] = None
    ai_feedback: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
