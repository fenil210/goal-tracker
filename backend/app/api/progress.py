from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import aiofiles
import os
from datetime import datetime
from app.db.database import get_db
from app.core.dependencies import get_current_active_user
from app.core.config import settings
from app.models.user import User
from app.models.goal import Goal
from app.models.progress import ProgressEntry
from app.schemas.goal import ProgressEntryCreate, ProgressEntryResponse
from app.services.gemini_service import gemini_service

router = APIRouter(prefix="/progress", tags=["progress"])


@router.post("", response_model=ProgressEntryResponse, status_code=status.HTTP_201_CREATED)
async def create_progress_entry(
    goal_id: int = Form(...),
    note: Optional[str] = Form(None),
    value: Optional[float] = Form(None),
    files: List[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a progress entry with optional file uploads"""
    # Verify goal ownership
    goal = db.query(Goal).filter(
        Goal.id == goal_id,
        Goal.user_id == current_user.id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goal not found"
        )

    # Handle file uploads
    file_paths = []
    if files:
        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
        for file in files:
            if file.filename:
                # Generate unique filename
                timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
                filename = f"{current_user.id}_{timestamp}_{file.filename}"
                file_path = os.path.join(settings.UPLOAD_DIR, filename)

                # Save file
                async with aiofiles.open(file_path, 'wb') as out_file:
                    content = await file.read()
                    await out_file.write(content)

                file_paths.append(file_path)

    # Generate AI feedback
    ai_feedback = await gemini_service.generate_progress_feedback(
        goal_title=goal.title,
        goal_description=goal.description or "",
        progress_note=note or "Progress update",
        current_streak=goal.current_streak,
        completion_rate=goal.completion_rate
    )

    # Create progress entry
    progress_entry = ProgressEntry(
        goal_id=goal_id,
        note=note,
        value=value,
        attachments=file_paths,
        ai_feedback=ai_feedback
    )

    db.add(progress_entry)

    # Update goal streak
    goal.current_streak += 1
    if goal.current_streak > goal.longest_streak:
        goal.longest_streak = goal.current_streak

    db.commit()
    db.refresh(progress_entry)

    return progress_entry


@router.get("/goal/{goal_id}", response_model=List[ProgressEntryResponse])
def get_progress_entries(
    goal_id: int,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get progress entries for a goal"""
    # Verify goal ownership
    goal = db.query(Goal).filter(
        Goal.id == goal_id,
        Goal.user_id == current_user.id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goal not found"
        )

    entries = db.query(ProgressEntry).filter(
        ProgressEntry.goal_id == goal_id
    ).order_by(ProgressEntry.created_at.desc()).limit(limit).all()

    return entries


@router.get("/analytics/goal/{goal_id}")
async def get_goal_analytics(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get AI-powered analytics for a goal"""
    # Verify goal ownership
    goal = db.query(Goal).filter(
        Goal.id == goal_id,
        Goal.user_id == current_user.id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goal not found"
        )

    # Get progress entries
    entries = db.query(ProgressEntry).filter(
        ProgressEntry.goal_id == goal_id
    ).order_by(ProgressEntry.created_at.desc()).limit(20).all()

    entries_data = [
        {
            "created_at": entry.created_at.isoformat(),
            "note": entry.note
        }
        for entry in entries
    ]

    # Get AI analysis
    analysis = await gemini_service.analyze_patterns(
        goal_title=goal.title,
        progress_entries=entries_data
    )

    return {
        "goal_id": goal_id,
        "current_streak": goal.current_streak,
        "longest_streak": goal.longest_streak,
        "completion_rate": goal.completion_rate,
        "total_entries": len(entries),
        "ai_analysis": analysis
    }
