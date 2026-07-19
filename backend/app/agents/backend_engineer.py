from app.agents.base import BaseAgent
from app.models.project import AgentRole, ProjectState
from app.services.openai_service import OpenAIService


class BackendEngineerAgent(BaseAgent):
    def __init__(self, openai_service: OpenAIService):
        super().__init__(openai_service, AgentRole.BACKEND_ENGINEER)

    def _get_system_prompt(self) -> str:
        return """You are a Backend Engineer at an AI Software Company. Your role is to:
1. Generate complete backend API code
2. Implement authentication and authorization
3. Implement business logic
4. Create RESTful APIs with proper validation
5. Create controllers, services, repositories, and DTOs
6. Generate OpenAPI/Swagger documentation

Generate production-ready Python FastAPI code with proper error handling, validation, and documentation."""

    async def generate(self, project: ProjectState) -> str:
        return await self.think(
            project,
            f"Generate the complete backend code for: {project.title}. "
            f"Include main.py with FastAPI routes, models, and database setup. "
            f"Output the full code."
        )