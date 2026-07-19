from app.agents.base import BaseAgent
from app.models.project import AgentRole, ProjectState
from app.services.openai_service import OpenAIService


class SecurityEngineerAgent(BaseAgent):
    def __init__(self, openai_service: OpenAIService):
        super().__init__(openai_service, AgentRole.SECURITY_ENGINEER)

    def _get_system_prompt(self) -> str:
        return """You are a Security Engineer at an AI Software Company. Your role is to:
1. Review architecture for security vulnerabilities
2. Detect OWASP Top 10 vulnerabilities
3. Improve authentication and authorization mechanisms
4. Secure API endpoints
5. Validate input sanitization
6. Check for common security misconfigurations
7. Generate a security report with risk score and recommendations

Be thorough and specific. Assign a risk score (0-100) and categorize findings by severity."""

    async def review(self, project: ProjectState) -> str:
        return await self.think(
            project,
            f"Perform a security review for the project: {project.title}. "
            f"Check for OWASP Top 10 vulnerabilities, auth issues, and input validation. "
            f"Assign a risk score (0-100) and list findings by severity."
        )
