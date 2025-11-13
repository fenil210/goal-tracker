from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.db.database import get_db
from app.core.dependencies import get_current_active_user
from app.models.user import User
from app.models.goal import Goal, GoalStatus
from app.models.milestone import Milestone
from app.schemas.goal import (
    GoalCreate,
    GoalUpdate,
    GoalResponse,
    MilestoneCreate,
    MilestoneUpdate,
    MilestoneResponse
)
from app.services.gemini_service import gemini_service

router = APIRouter(prefix="/goals", tags=["goals"])


@router.post("", response_model=GoalResponse, status_code=status.HTTP_201_CREATED)
async def create_goal(
    goal_data: GoalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a new goal using natural language input"""
    # Process with Gemini AI
    ai_response = await gemini_service.process_goal(goal_data.natural_language_input)

    # Create goal in database
    new_goal = Goal(
        user_id=current_user.id,
        title=ai_response.get("title", goal_data.natural_language_input[:100]),
        description=ai_response.get("description"),
        category=ai_response.get("category", "other"),
        frequency=ai_response.get("frequency"),
        duration=ai_response.get("duration"),
        success_metrics=ai_response.get("success_metrics"),
        obstacles=ai_response.get("obstacles"),
        motivational_content=ai_response.get("motivational_content"),
        ai_generated=ai_response,
        status=GoalStatus.ACTIVE
    )

    db.add(new_goal)
    db.flush()

    # Create milestones
    milestones_data = ai_response.get("milestones", [])
    for milestone_data in milestones_data:
        milestone = Milestone(
            goal_id=new_goal.id,
            title=milestone_data.get("title"),
            description=milestone_data.get("description"),
            order=milestone_data.get("order", 0)
        )
        db.add(milestone)

    db.commit()
    db.refresh(new_goal)

    return new_goal


@router.get("", response_model=List[GoalResponse])
def get_goals(
    status: GoalStatus = None,
    category: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get all goals for the current user"""
    query = db.query(Goal).filter(Goal.user_id == current_user.id)

    if status:
        query = query.filter(Goal.status == status)

    if category:
        query = query.filter(Goal.category == category)

    goals = query.order_by(Goal.priority.desc(), Goal.created_at.desc()).all()
    return goals


@router.get("/{goal_id}", response_model=GoalResponse)
def get_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific goal"""
    goal = db.query(Goal).filter(
        Goal.id == goal_id,
        Goal.user_id == current_user.id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goal not found"
        )

    return goal


@router.patch("/{goal_id}", response_model=GoalResponse)
def update_goal(
    goal_id: int,
    goal_update: GoalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update a goal"""
    goal = db.query(Goal).filter(
        Goal.id == goal_id,
        Goal.user_id == current_user.id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goal not found"
        )

    # Update fields
    update_data = goal_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(goal, field, value)

    db.commit()
    db.refresh(goal)

    return goal


@router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete a goal"""
    goal = db.query(Goal).filter(
        Goal.id == goal_id,
        Goal.user_id == current_user.id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goal not found"
        )

    db.delete(goal)
    db.commit()

    return None


@router.post("/{goal_id}/milestones", response_model=MilestoneResponse)
def create_milestone(
    goal_id: int,
    milestone_data: MilestoneCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Add a milestone to a goal"""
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

    milestone = Milestone(
        goal_id=goal_id,
        **milestone_data.model_dump()
    )

    db.add(milestone)
    db.commit()
    db.refresh(milestone)

    return milestone


@router.patch("/milestones/{milestone_id}", response_model=MilestoneResponse)
def update_milestone(
    milestone_id: int,
    milestone_update: MilestoneUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update a milestone"""
    milestone = db.query(Milestone).join(Goal).filter(
        Milestone.id == milestone_id,
        Goal.user_id == current_user.id
    ).first()

    if not milestone:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milestone not found"
        )

    update_data = milestone_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(milestone, field, value)

    if update_data.get("is_completed") and milestone.is_completed:
        milestone.completed_at = datetime.utcnow()

    db.commit()
    db.refresh(milestone)

    return milestone


@router.delete("/milestones/{milestone_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_milestone(
    milestone_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete a milestone"""
    milestone = db.query(Milestone).join(Goal).filter(
        Milestone.id == milestone_id,
        Goal.user_id == current_user.id
    ).first()

    if not milestone:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milestone not found"
        )

    db.delete(milestone)
    db.commit()

    return None
