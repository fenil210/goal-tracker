from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.core.dependencies import get_current_active_user
from app.models.user import User
from app.models.goal import Goal
from app.models.chat import ChatMessage, MessageRole
from app.schemas.chat import ChatMessageCreate, ChatMessageResponse
from app.services.gemini_service import gemini_service

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatMessageResponse)
async def send_message(
    message_data: ChatMessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Send a chat message and get AI response"""
    # Get conversation history
    history_query = db.query(ChatMessage).filter(
        ChatMessage.user_id == current_user.id
    )

    if message_data.goal_id:
        history_query = history_query.filter(
            ChatMessage.goal_id == message_data.goal_id
        )

    history = history_query.order_by(
        ChatMessage.created_at.desc()
    ).limit(10).all()

    # Build history for AI
    conversation_history = [
        {"role": msg.role.value, "content": msg.content}
        for msg in reversed(history)
    ]

    # Get goal context if provided
    goal_context = None
    if message_data.goal_id:
        goal = db.query(Goal).filter(
            Goal.id == message_data.goal_id,
            Goal.user_id == current_user.id
        ).first()

        if goal:
            goal_context = f"Goal: {goal.title}\nDescription: {goal.description}\nCategory: {goal.category}"

    # Save user message
    user_message = ChatMessage(
        user_id=current_user.id,
        goal_id=message_data.goal_id,
        role=MessageRole.USER,
        content=message_data.content
    )
    db.add(user_message)
    db.commit()

    # Get AI response
    ai_response = await gemini_service.chat_about_goal(
        message=message_data.content,
        conversation_history=conversation_history,
        goal_context=goal_context
    )

    # Save AI response
    assistant_message = ChatMessage(
        user_id=current_user.id,
        goal_id=message_data.goal_id,
        role=MessageRole.ASSISTANT,
        content=ai_response
    )
    db.add(assistant_message)
    db.commit()
    db.refresh(assistant_message)

    return assistant_message


@router.get("", response_model=List[ChatMessageResponse])
def get_chat_history(
    goal_id: int = None,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get chat history"""
    query = db.query(ChatMessage).filter(
        ChatMessage.user_id == current_user.id
    )

    if goal_id:
        query = query.filter(ChatMessage.goal_id == goal_id)

    messages = query.order_by(
        ChatMessage.created_at.desc()
    ).limit(limit).all()

    return list(reversed(messages))


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def clear_chat_history(
    goal_id: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Clear chat history"""
    query = db.query(ChatMessage).filter(
        ChatMessage.user_id == current_user.id
    )

    if goal_id:
        query = query.filter(ChatMessage.goal_id == goal_id)

    query.delete()
    db.commit()

    return None
