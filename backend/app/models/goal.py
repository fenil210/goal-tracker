from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum, Float, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.db.database import Base


class GoalCategory(str, enum.Enum):
    FITNESS = "fitness"
    CAREER = "career"
    LEARNING = "learning"
    HEALTH = "health"
    FINANCE = "finance"
    RELATIONSHIPS = "relationships"
    PERSONAL = "personal"
    OTHER = "other"


class GoalStatus(str, enum.Enum):
    ACTIVE = "active"
    COMPLETED = "completed"
    PAUSED = "paused"
    ARCHIVED = "archived"


class Goal(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text)
    category = Column(Enum(GoalCategory), nullable=False)
    status = Column(Enum(GoalStatus), default=GoalStatus.ACTIVE)

    # AI-generated fields
    ai_generated = Column(JSON)  # Stores AI analysis and suggestions
    frequency = Column(String)  # e.g., "daily", "weekly"
    duration = Column(String)  # e.g., "30 minutes", "3 months"
    success_metrics = Column(JSON)  # Array of metrics
    obstacles = Column(JSON)  # Array of obstacles with solutions
    motivational_content = Column(Text)

    # Tracking fields
    priority = Column(Integer, default=0)
    start_date = Column(DateTime(timezone=True))
    target_date = Column(DateTime(timezone=True))
    current_streak = Column(Integer, default=0)
    longest_streak = Column(Integer, default=0)
    completion_rate = Column(Float, default=0.0)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    owner = relationship("User", back_populates="goals")
    milestones = relationship("Milestone", back_populates="goal", cascade="all, delete-orphan")
    progress_entries = relationship("ProgressEntry", back_populates="goal", cascade="all, delete-orphan")
