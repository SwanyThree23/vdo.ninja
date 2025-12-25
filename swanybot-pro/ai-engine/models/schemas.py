from pydantic import BaseModel
from typing import Optional, Dict, Any
from enum import Enum


class BuildMode(str, Enum):
    FRONTEND = "frontend"
    BACKEND = "backend"
    AI_ENGINE = "ai-engine"
    DATABASE = "database"
    API = "api"
    TEST = "test"
    FULL_STACK = "full-stack"


class BuildStatus(str, Enum):
    QUEUED = "queued"
    BUILDING = "building"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class BuildRequest(BaseModel):
    build_id: str
    description: str
    mode: str
    context: Optional[Dict[str, Any]] = None


class BuildResponse(BaseModel):
    success: bool
    build_id: str
    code: Optional[str] = None
    error: Optional[str] = None
    tokens_used: Optional[int] = None
    duration: Optional[int] = None
    artifacts: Optional[Dict[str, Any]] = None


class HealthResponse(BaseModel):
    status: str
    version: str
    services: Dict[str, bool]


class CodeAnalysis(BaseModel):
    quality_score: float
    issues: list
    suggestions: list
    security_concerns: list


class BuildLog(BaseModel):
    level: str
    message: str
    timestamp: str
    metadata: Optional[Dict[str, Any]] = None
