from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from app.models.chat import MessageRole


class ChatMessageCreate(BaseModel):
    content: str
    goal_id: Optional[int] = None


class ChatMessageResponse(BaseModel):
    id: int
    user_id: int
    goal_id: Optional[int] = None
    role: MessageRole
    content: str
    created_at: datetime

    class Config:
        from_attributes = True
