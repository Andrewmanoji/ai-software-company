from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum
from datetime import datetime


class AgentRole(str, Enum):
    CEO = "CEO"
    PRODUCT_MANAGER = "Product Manager"
    UX_DESIGNER = "UX Designer"
    ARCHITECT = "System Architect"
    DATABASE_ENGINEER = "Database Engineer"
    BACKEND_ENGINEER = "Backend Engineer"
    FRONTEND_ENGINEER = "Frontend Engineer"
    QA_ENGINEER = "QA Engineer"
    SECURITY_ENGINEER = "Security Engineer"
    DEVOPS_ENGINEER = "DevOps Engineer"


class AgentStatus(str, Enum):
    WAITING = "waiting"
    WORKING = "working"
    REVIEWING = "reviewing"
    COMPLETED = "completed"
    BLOCKED = "blocked"


class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    REVIEWING = "reviewing"
    COMPLETED = "completed"
    FAILED = "failed"


class ProjectPhase(str, Enum):
    DISCOVERY = "discovery"
    DESIGN = "design"
    DEVELOPMENT = "development"
    TESTING = "testing"
    SECURITY = "security"
    DEPLOYMENT = "deployment"
    COMPLETED = "completed"


class Message(BaseModel):
    role: str
    content: str
    timestamp: datetime = Field(default_factory=datetime.now)
    agent: Optional[str] = None


class AgentTask(BaseModel):
    id: str
    role: AgentRole
    description: str
    status: TaskStatus = TaskStatus.PENDING
    progress: float = 0.0
    dependencies: List[str] = Field(default_factory=list)
    output: Optional[str] = None
    reasoning: Optional[str] = None
    generated_files: List[str] = Field(default_factory=list)
    confidence: float = 0.0


class AgentState(BaseModel):
    role: AgentRole
    status: AgentStatus = AgentStatus.WAITING
    current_task: Optional[str] = None
    progress: float = 0.0
    confidence: float = 0.0
    reasoning: Optional[str] = None
    generated_files: List[str] = Field(default_factory=list)
    messages: List[Message] = Field(default_factory=list)


class ProjectState(BaseModel):
    id: str
    title: str
    description: str
    phase: ProjectPhase = ProjectPhase.DISCOVERY
    agents: Dict[str, AgentState] = Field(default_factory=dict)
    tasks: List[AgentTask] = Field(default_factory=list)
    messages: List[Message] = Field(default_factory=list)
    requirements: Optional[str] = None
    architecture: Optional[str] = None
    database_schema: Optional[str] = None
    api_spec: Optional[str] = None
    generated_files: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
