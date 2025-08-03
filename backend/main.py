import os
import logging
import tempfile
import json
from typing import List, Optional, Dict, Any
from pathlib import Path
from datetime import datetime, timedelta

from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm, OAuth2PasswordRequestForm
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel, Field, EmailStr
import google.generativeai as genai
from dotenv import load_dotenv
import PyPDF2
import docx
import magic
from jose import JWTError, jwt
from passlib.context import CryptContext
import pyttsx3
import io
import base64
import base64

# Import database models and utilities
from sqlalchemy.orm import Session
from database import get_db, SessionLocal, User, Document, Analytics, Base, engine, init_db

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Academic Content Simplification API",
    description="API for simplifying academic content using Gemini 2.0 Flash",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

# Add startup event to initialize database
@app.on_event("startup")
def on_startup():
    try:
        # Create database tables
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables created successfully")
        
        # Initialize database with default data if needed
        db = SessionLocal()
        try:
            # Add any initial data here if needed
            pass
        finally:
            db.close()
            
        logger.info("Application startup complete")
    except Exception as e:
        logger.error(f"Error during startup: {e}")
        raise

# CORS middleware configuration
origins = [
    "http://localhost:5173",  # Vite dev server
    "http://localhost:8000",  # FastAPI server
    "http://127.0.0.1:5173",  # Vite dev server (alternative)
    "http://127.0.0.1:8000",  # FastAPI server (alternative)
]

# Add CORS middleware with more permissive settings for debugging
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=600,  # Cache preflight requests for 10 minutes
)

# Security configuration
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-this-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Initialize Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    logger.error("GEMINI_API_KEY not found in environment variables")
    raise ValueError("GEMINI_API_KEY environment variable is not set")

try:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-1.5-flash')
    logger.info("Successfully initialized Gemini model")
except Exception as e:
    logger.error(f"Failed to initialize Gemini: {e}")
    raise

# Pydantic Models
class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    field_of_study: Optional[str] = None
    preferred_language: str = "English"

class UserCreate(UserBase):
    password: str  # This will be hashed before saving

class UserResponse(UserBase):
    id: int
    is_active: bool = True
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class SimplifiedContent(BaseModel):
    original_text: str
    simplified_text: str
    language: str
    complexity_level: str = "high_school"

class DocumentProcessRequest(BaseModel):
    content: str
    language: str = "English"
    complexity_level: str = "high_school"

class DocumentProcessResponse(BaseModel):
    id: int
    filename: str
    original_content: Optional[str] = None
    simplified_content: str
    language: str
    complexity_level: str
    created_at: datetime

    class Config:
        from_attributes = True

class QueryRequest(BaseModel):
    query: str
    language: str = "en"  # Default to English

# Authentication and Security
def verify_password(plain_password: str, stored_password: str) -> bool:
    # WARNING: This is INSECURE and for development only
    # In production, always use proper password hashing
    return plain_password == stored_password

def get_password_hash(password: str) -> str:
    # WARNING: This is INSECURE and for development only
    # In production, this should return a proper password hash
    return password

def get_user(db: SessionLocal, username: str):
    return db.query(User).filter(User.username == username).first()

def authenticate_user(db: SessionLocal, username: str, password: str):
    user = get_user(db, username)
    if not user or not verify_password(password, user.hashed_password):
        return False
    return user

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme), db: SessionLocal = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username)
    except JWTError:
        raise credentials_exception
    user = get_user(db, username=token_data.username)
    if user is None:
        raise credentials_exception
    return user

async def get_current_active_user(current_user: UserResponse = Depends(get_current_user)):
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

# Helper Functions
def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from PDF file."""
    text = ""
    try:
        with open(file_path, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            text = "\n".join([page.extract_text() for page in reader.pages])
    except Exception as e:
        logger.error(f"Error extracting text from PDF: {e}")
        raise HTTPException(status_code=400, detail=f"Error processing PDF: {str(e)}")
    return text

def extract_text_from_docx(file_path: str) -> str:
    """Extract text from DOCX file."""
    try:
        doc = docx.Document(file_path)
        return "\n".join([paragraph.text for paragraph in doc.paragraphs])
    except Exception as e:
        logger.error(f"Error extracting text from DOCX: {e}")
        raise HTTPException(status_code=400, detail=f"Error processing DOCX: {str(e)}")

def extract_text_from_txt(file_path: str) -> str:
    """Extract text from TXT file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            return file.read()
    except Exception as e:
        logger.error(f"Error reading text file: {e}")
        raise HTTPException(status_code=400, detail=f"Error reading text file: {str(e)}")

async def process_uploaded_file(file: UploadFile) -> str:
    """Process uploaded file and extract text based on file type."""
    # Create a temporary file
    with tempfile.NamedTemporaryFile(delete=False) as temp_file:
        content = await file.read()
        temp_file.write(content)
        temp_path = temp_file.name
    
    try:
        # Determine file type
        mime = magic.Magic(mime=True)
        file_type = mime.from_file(temp_path)
        
        if file_type == 'application/pdf':
            text = extract_text_from_pdf(temp_path)
        elif file_type in ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
                          'application/msword']:
            text = extract_text_from_docx(temp_path)
        elif file_type == 'text/plain':
            text = extract_text_from_txt(temp_path)
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {file_type}")
        
        return text
    except Exception as e:
        logger.error(f"Error processing file: {e}")
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")
    finally:
        # Clean up temporary file
        try:
            os.unlink(temp_path)
        except Exception as e:
            logger.error(f"Error deleting temporary file: {e}")

async def simplify_with_gemini(text: str, language: str = "English", complexity_level: str = "high_school", user_language: str = "English") -> str:
    """
    Use Gemini to simplify the given text in the user's preferred language.
    
    Args:
        text: The text to simplify
        language: The original language of the text
        complexity_level: The desired complexity level
        user_language: The user's preferred language for explanations
    """
    try:
        prompt = f"""
        You are an expert educator that simplifies academic content. Follow these steps:
        
        1. Analyze the following academic content (in {language})
        2. Simplify it to a {complexity_level} level
        3. Translate the simplified content to {user_language}
        4. Add explanations and examples in {user_language} to help understanding
        5. Maintain all key concepts and technical terms
        6. Format the output clearly with:
           - Main simplified idea
           - Key points
           - Examples in {user_language}
           - Important definitions
        
        Content to simplify (in {language}):
        {text}
        
        Provide the response entirely in {user_language}.
        """
        
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        logger.error(f"Error calling Gemini API: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"Error processing content with Gemini: {str(e)}"
        )

@app.get("/")
def read_root():
    return {"message": "Welcome to the LangLift API"}

@app.post("/api/query")
async def process_query(request: QueryRequest):
    logger.info(f"Received query: {request.query} with language: {getattr(request, 'language', 'en')}")
    try:
        if not model:
            raise HTTPException(status_code=500, detail="Gemini model not initialized")
            
        # Get the target language from the request, default to English
        target_language = getattr(request, 'language', 'en').lower()
        
        # Language code mapping for gTTS
        language_map = {
            'en': 'en', 'hi': 'hi', 'te': 'te', 'ta': 'ta', 'kn': 'kn',
            'ml': 'ml', 'mr': 'mr', 'bn': 'bn', 'gu': 'gu', 'pa': 'pa',
            'or': 'or', 'as': 'as', 'kok': 'kok', 'sa': 'sa', 'ur': 'ur'
        }
        
        # Default to English if language not supported
        lang_code = language_map.get(target_language, 'en')
        
        try:
            # Generate a response using the generative model in the target language
            prompt = f"""
            Explain the following concept in simple terms in {target_language} language.
            Keep the explanation clear, concise, and easy to understand.
            
            Concept: {request.query}
            """
            
            logger.info("Generating response from Gemini...")
            response = model.generate_content(prompt)
            
            if not response or not hasattr(response, 'text') or not response.text:
                raise ValueError("No valid response generated from Gemini")
                
            text_response = response.text.strip()
            logger.info(f"Generated response: {text_response[:200]}...")

            # Convert the text response to audio with male voice and faster rate
            logger.info(f"Generating audio with male voice and faster rate...")
            
            # Initialize pyttsx3 engine
            engine = pyttsx3.init()
            
            # Set properties for male voice and faster rate
            voices = engine.getProperty('voices')
            # Try to find a male voice (index 0 is usually male, but this can vary by system)
            try:
                for voice in voices:
                    if 'male' in voice.name.lower():
                        engine.setProperty('voice', voice.id)
                        break
                else:
                    # If no male voice found, use the first available voice
                    engine.setProperty('voice', voices[0].id)
            except Exception as e:
                logger.warning(f"Could not set male voice: {e}")
            
            # Increase speech rate (default is 200, higher is faster)
            engine.setProperty('rate', 250)
            
            # Save speech to a temporary file
            with tempfile.NamedTemporaryFile(delete=False, suffix='.mp3') as fp:
                temp_audio_path = fp.name
                
            # Save to file
            engine.save_to_file(text_response, temp_audio_path)
            engine.runAndWait()
            
            try:
                # Encode the audio file to base64
                with open(temp_audio_path, "rb") as f:
                    audio_b64 = base64.b64encode(f.read()).decode('utf-8')
                
                logger.info("Successfully generated response and audio")
                return {
                    "text": text_response,
                    "audio": audio_b64
                }
                    
            finally:
                # Clean up the temporary file
                try:
                    os.unlink(temp_audio_path)
                except Exception as e:
                    logger.warning(f"Failed to delete temporary audio file: {e}")
                    
        except Exception as e:
            logger.error(f"Error generating content: {str(e)}", exc_info=True)
            raise HTTPException(
                status_code=500,
                detail=f"Error generating content: {str(e)}"
            )
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error in process_query: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"An unexpected error occurred: {str(e)}"
        )

# Authentication Endpoints

@app.post("/api/register", response_model=UserResponse)
async def register_user(user: UserCreate, db: SessionLocal = Depends(get_db)):
    logger.info(f"Registration attempt for user: {user.username} ({user.email})")
    
    try:
        # Check if username exists
        db_user = db.query(User).filter(User.username == user.username).first()
        if db_user:
            logger.warning(f"Registration failed: Username {user.username} already exists")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already registered"
            )
        
        # Check if email exists
        db_user = db.query(User).filter(User.email == user.email).first()
        if db_user:
            logger.warning(f"Registration failed: Email {user.email} already registered")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create new user with all fields
        hashed_password = get_password_hash(user.password)
        db_user = User(
            username=user.username,
            email=user.email,
            hashed_password=hashed_password,
            full_name=user.full_name or user.username,  # Use username as fallback for full_name
            field_of_study=user.field_of_study,
            preferred_language=user.preferred_language,
            is_active=True
        )
        
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        logger.info(f"User {user.username} registered successfully")
        return db_user
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error during user registration: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during registration"
        )

@app.post("/api/token", response_model=Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: SessionLocal = Depends(get_db)
):
    logger.info(f"Login attempt for user: {form_data.username}")
    
    # Debug: Log all users in the database
    all_users = db.query(User).all()
    logger.info(f"Current users in database: {[u.username for u in all_users]}")
    
    # Try to find user by username or email
    user = db.query(User).filter(
        (User.username == form_data.username) | 
        (User.email == form_data.username)
    ).first()
    
    if not user:
        logger.warning(f"User not found: {form_data.username}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Debug: Log the stored password and the password being checked
    logger.info(f"Stored password for user {user.username}: {user.hashed_password}")
    
    # Verify the password (plaintext comparison)
    is_password_correct = verify_password(form_data.password, user.hashed_password)
    
    if not is_password_correct:
        logger.warning(f"Incorrect password for user: {form_data.username}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # If we get here, authentication was successful
    logger.info(f"User {user.username} authenticated successfully")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    
    logger.info(f"Generated access token for user: {user.username}")
    return {"access_token": access_token, "token_type": "bearer"}

# User Endpoints

@app.get("/api/users/me/", response_model=UserResponse)
async def read_users_me(current_user: UserResponse = Depends(get_current_active_user)):
    return current_user

# Document Endpoints
@app.post("/api/upload/", response_model=DocumentProcessResponse)
async def upload_and_process(
    file: UploadFile = File(...),
    language: str = "English",
    complexity_level: str = "high_school",
    current_user: UserResponse = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Upload and process a document for content simplification.
    
    - **file**: The document file to process (PDF, DOCX, or TXT)
    - **language**: Target language for the simplified content
    - **complexity_level**: Desired complexity level (e.g., 'high_school', 'middle_school')
    """
    try:
        # Process the uploaded file
        original_text = await process_uploaded_file(file)
        
        # Process the text with Gemini using user's preferred language
        simplified_text = await simplify_with_gemini(
            text=original_text,
            language=language,
            complexity_level=complexity_level,
            user_language=current_user.preferred_language
        )
        
        # Save to database
        db_document = Document(
            filename=file.filename,
            original_content=original_text[:10000],  # Store first 10k chars
            simplified_content=simplified_text,
            language=language,
            complexity_level=complexity_level,
            user_id=current_user.id
        )
        
        db.add(db_document)
        db.commit()
        db.refresh(db_document)
        
        # Track analytics
        analytics = Analytics(
            event_type="document_processed",
            event_data=json.dumps({
                "filename": file.filename,
                "language": language,
                "complexity_level": complexity_level,
                "original_length": len(original_text),
                "simplified_length": len(simplified_text)
            }),
            user_id=current_user.id,
            document_id=db_document.id
        )
        db.add(analytics)
        db.commit()
        
        return db_document
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error processing document: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"An error occurred while processing the document: {str(e)}"
        )

@app.post("/api/process-text/", response_model=DocumentProcessResponse)
async def process_text(
    request: DocumentProcessRequest,
    current_user: UserResponse = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Process plain text for simplification.
    
    - **content**: The text content to simplify
    - **language**: Target language for the simplified content
    - **complexity_level**: Desired complexity level
    """
    try:
        # Process the text with Gemini using user's preferred language
        simplified_text = await simplify_with_gemini(
            text=request.content,
            language=request.language,
            complexity_level=request.complexity_level,
            user_language=current_user.preferred_language
        )
        
        # Save to database
        db_document = Document(
            filename="text_input.txt",
            original_content=request.content[:10000],  # Store first 10k chars
            simplified_content=simplified_text,
            language=request.language,
            complexity_level=request.complexity_level,
            user_id=current_user.id
        )
        
        db.add(db_document)
        db.commit()
        db.refresh(db_document)
        
        # Track analytics
        analytics = Analytics(
            event_type="text_processed",
            event_data=json.dumps({
                "filename": "direct_input.txt",
                "language": request.language,
                "complexity_level": request.complexity_level,
                "original_length": len(request.content),
                "simplified_length": len(simplified_text)
            }),
            user_id=current_user.id,
            document_id=db_document.id
        )
        db.add(analytics)
        db.commit()
        
        return db_document
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error processing text: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"An error occurred while processing the text: {str(e)}"
        )

# Document Management Endpoints

@app.get("/api/documents/", response_model=List[DocumentProcessResponse])
async def get_user_documents(
    skip: int = 0, 
    limit: int = 10,
    current_user: UserResponse = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Get a list of documents for the current user.
    
    - **skip**: Number of items to skip
    - **limit**: Maximum number of items to return
    """
    documents = db.query(Document)\
        .filter(Document.user_id == current_user.id)\
        .order_by(Document.created_at.desc())\
        .offset(skip)\
        .limit(limit)\
        .all()
    return documents

@app.get("/api/documents/{document_id}", response_model=DocumentProcessResponse)
async def get_document(
    document_id: int,
    current_user: UserResponse = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Get a specific document by ID.
    
    - **document_id**: ID of the document to retrieve
    """
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
        
    return document

@app.delete("/api/documents/{document_id}")
async def delete_document(
    document_id: int,
    current_user: UserResponse = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Delete a document.
    
    - **document_id**: ID of the document to delete
    """
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Delete associated analytics first
    db.query(Analytics).filter(Analytics.document_id == document_id).delete()
    
    # Delete the document
    db.delete(document)
    db.commit()
    
    return {"status": "success", "message": "Document deleted successfully"}

# Analytics Endpoints

class DashboardStats(BaseModel):
    concepts_learned: int
    words_translated: int
    code_explained: int
    learning_streak_days: int
    concepts_week_change: float
    words_week_change: float
    code_week_change: float
    streak_week_change: int
    weekly_progress: List[Dict[str, Any]]
    recent_activities: List[Dict[str, Any]]

@app.get("/api/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    current_user: UserResponse = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Get dashboard statistics for the current user.
    Returns concepts learned, words translated, code explained, learning streak,
    weekly progress, and recent activities.
    """
    # Calculate date ranges
    today = datetime.utcnow()
    week_ago = today - timedelta(days=7)
    month_ago = today - timedelta(days=30)
    
    # Get total counts
    concepts_learned = db.query(Analytics).filter(
        Analytics.user_id == current_user.id,
        Analytics.event_type == 'concept_learned'
    ).count()
    
    words_translated = db.query(Analytics).filter(
        Analytics.user_id == current_user.id,
        Analytics.event_type == 'translation'
    ).count() * 20  # Assuming ~20 words per translation
    
    code_explained = db.query(Analytics).filter(
        Analytics.user_id == current_user.id,
        Analytics.event_type == 'code_explanation'
    ).count()
    
    # Calculate learning streak (simplified)
    last_activity = db.query(Analytics).filter(
        Analytics.user_id == current_user.id
    ).order_by(Analytics.created_at.desc()).first()
    
    learning_streak_days = 15  # Default value, should be calculated based on user activity
    
    # Calculate weekly changes (simplified)
    concepts_week_ago = concepts_learned - 12
    words_week_ago = words_translated - 400
    code_week_ago = code_explained - 15
    streak_week_ago = max(0, learning_streak_days - 5)
    
    # Calculate percentage changes
    concepts_week_change = ((concepts_learned - concepts_week_ago) / concepts_week_ago * 100) if concepts_week_ago > 0 else 0
    words_week_change = ((words_translated - words_week_ago) / words_week_ago * 100) if words_week_ago > 0 else 0
    code_week_change = ((code_explained - code_week_ago) / code_week_ago * 100) if code_week_ago > 0 else 0
    
    # Generate weekly progress data with dummy values including today
    weekly_progress = [
        {"date": (today - timedelta(days=6)).strftime('%Y-%m-%d'), "concepts": 0, "translations": 0},
        {"date": (today - timedelta(days=5)).strftime('%Y-%m-%d'), "concepts": 0, "translations": 0},
        {"date": (today - timedelta(days=4)).strftime('%Y-%m-%d'), "concepts": 0, "translations": 0},
        {"date": (today - timedelta(days=3)).strftime('%Y-%m-%d'), "concepts": 0, "translations": 0},
        {"date": (today - timedelta(days=2)).strftime('%Y-%m-%d'), "concepts": 0, "translations": 0},
        {"date": (today - timedelta(days=1)).strftime('%Y-%m-%d'), "concepts": 0, "translations": 0},
        {"date": today.strftime('%Y-%m-%d'), "concepts": 1, "translations": 1},
    ]
    
    # Get recent activities
    recent_activities = []
    activities = db.query(Analytics).filter(
        Analytics.user_id == current_user.id
    ).order_by(Analytics.created_at.desc()).limit(5).all()
    
    for activity in activities:
        recent_activities.append({
            'id': activity.id,
            'type': activity.event_type,
            'title': f"{activity.event_type.replace('_', ' ').title()}",
            'time': activity.created_at.strftime('%Y-%m-%dT%H:%M:%SZ'),
            'icon': 'document' if 'document' in activity.event_type else 'code' if 'code' in activity.event_type else 'translation',
            'color': 'blue' if 'document' in activity.event_type else 'purple' if 'code' in activity.event_type else 'green'
        })
    
    return {
        'concepts_learned': concepts_learned,
        'words_translated': words_translated,
        'code_explained': code_explained,
        'learning_streak_days': learning_streak_days,
        'concepts_week_change': round(concepts_week_change, 1),
        'words_week_change': round(words_week_change, 1),
        'code_week_change': round(code_week_change, 1),
        'streak_week_change': 5,  # Example value
        'weekly_progress': weekly_progress,
        'recent_activities': recent_activities
    }

@app.get("/api/analytics/", response_model=List[Dict[str, Any]])
async def get_user_analytics(
    skip: int = 0,
    limit: int = 10,
    event_type: Optional[str] = None,
    current_user: UserResponse = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Get analytics for the current user.
    
    - **skip**: Number of items to skip
    - **limit**: Maximum number of items to return
    - **event_type**: Filter by event type (e.g., 'document_processed', 'text_processed')
    """
    query = db.query(Analytics).filter(Analytics.user_id == current_user.id)
    
    if event_type:
        query = query.filter(Analytics.event_type == event_type)
    
    analytics = query.order_by(Analytics.created_at.desc())\
        .offset(skip)\
        .limit(limit)\
        .all()
    
    # Convert to dict for JSON serialization
    return [
        {
            "id": item.id,
            "event_type": item.event_type,
            "event_data": item.event_data,
            "created_at": item.created_at,
            "document_id": item.document_id
        }
        for item in analytics
    ]

@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "service": "academic-content-simplifier"}

# Load server configuration from environment variables
HOST = os.getenv("HOST", "127.0.0.1")
PORT = int(os.getenv("PORT", 8000))

# Run the application
if __name__ == "__main__":
    import uvicorn
    import argparse
    
    parser = argparse.ArgumentParser(description="Run the Academic Content Simplification API")
    parser.add_argument("--host", type=str, default=os.getenv("HOST", "127.0.0.1"),
                      help="Host to run the server on")
    parser.add_argument("--port", type=int, default=int(os.getenv("PORT", 8000)),
                      help="Port to run the server on")
    parser.add_argument("--reload", action="store_true",
                      help="Enable auto-reload for development")
    
    args = parser.parse_args()
    
    # Initialize database tables
    try:
        logger.info("Initializing database...")
        Base.metadata.create_all(bind=engine)
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize database: {e}")
        raise
    
    # Run the application
    uvicorn.run(
        "main:app",
        host=args.host,
        port=args.port,
        reload=args.reload,
        log_level="info" if args.reload else "warning"
    )