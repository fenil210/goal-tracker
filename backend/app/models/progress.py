from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base


class ProgressEntry(Base):
    __tablename__ = "progress_entries"

    id = Column(Integer, primary_key=True, index=True)
    goal_id = Column(Integer, ForeignKey("goals.id"), nullable=False)
    note = Column(Text)
    value = Column(Float)  # Numeric progress value if applicable
    attachments = Column(JSON)  # Array of file paths (images, voice recordings)
    ai_feedback = Column(Text)  # AI-generated feedback for this entry
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    goal = relationship("Goal", back_populates="progress_entries")
