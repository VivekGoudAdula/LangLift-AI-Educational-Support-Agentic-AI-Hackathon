from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship, Session
from sqlalchemy.sql import func
from typing import Optional
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database connection URL
DATABASE_URL = f"postgresql+psycopg2://{os.getenv('DB_USER', 'postgres')}:{os.getenv('DB_PASSWORD', 'Vivvi#2405')}@{os.getenv('DB_HOST', 'localhost')}:{os.getenv('DB_PORT', '5432')}/{os.getenv('DB_NAME', 'crackorbit')}"

# Create SQLAlchemy engine
engine = create_engine(DATABASE_URL, pool_pre_ping=True)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Models
class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    field_of_study = Column(String, nullable=True)
    preferred_language = Column(String, default="English")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    documents = relationship("Document", back_populates="owner")
    analytics = relationship("Analytics", back_populates="user")

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    original_content = Column(Text, nullable=True)
    simplified_content = Column(Text, nullable=True)
    language = Column(String, default="English")
    complexity_level = Column(String, default="high_school")
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    owner = relationship("User", back_populates="documents")
    analytics = relationship("Analytics", back_populates="document")

class Analytics(Base):
    __tablename__ = "analytics"
    
    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String, nullable=False)
    event_data = Column(Text, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="analytics")
    document = relationship("Document", back_populates="analytics")

# Create all tables
def create_tables():
    Base.metadata.create_all(bind=engine)

# Initialize the database
def init_db():
    create_tables()
    print("Database tables created successfully")

def get_analytics_stats(db: Session, user_id: int):
    """
    Fetch analytics statistics for the StatsCards component
    Returns counts of different event types for the specified user
    """
    # Get counts for different event types
    stats = {
        'concepts_learned': 0,
        'words_translated': 0,
        'code_explained': 0,
        'learning_streak_days': 0,
        'concepts_week_change': 0,
        'words_week_change': 0,
        'code_week_change': 0,
        'streak_week_change': 0
    }
    
    try:
        # Get total counts for each event type
        event_types = db.query(
            Analytics.event_type,
            func.count(Analytics.id).label('count')
        ).filter(
            Analytics.user_id == user_id
        ).group_by(Analytics.event_type).all()
        
        # Update stats with actual counts
        for event_type, count in event_types:
            if event_type == 'concept_learned':
                stats['concepts_learned'] = count
            elif event_type == 'translation':
                stats['words_translated'] = count
            elif event_type == 'code_explained':
                stats['code_explained'] = count
        
        # Calculate learning streak (simplified - counts consecutive days with any activity)
        # This is a placeholder - implement your actual streak logic here
        last_activity = db.query(Analytics).filter(
            Analytics.user_id == user_id
        ).order_by(Analytics.created_at.desc()).first()
        
        if last_activity:
            # Simple streak calculation - counts days since first activity
            first_activity = db.query(Analytics).filter(
                Analytics.user_id == user_id
            ).order_by(Analytics.created_at.asc()).first()
            
            if first_activity:
                days_since_first = (last_activity.created_at - first_activity.created_at).days + 1
                stats['learning_streak_days'] = min(days_since_first, 30)  # Cap at 30 days for demo
        
        # Calculate weekly changes (placeholder values - implement actual comparison logic)
        stats['concepts_week_change'] = 5
        stats['words_week_change'] = 12
        stats['code_week_change'] = 3
        stats['streak_week_change'] = 0
        
    except Exception as e:
        print(f"Error fetching analytics stats: {str(e)}")
        # Return default values on error
    
    return stats
