from app.agents.base import BaseAgent
from app.models.project import AgentRole, ProjectState
from app.services.openai_service import OpenAIService


class DevOpsEngineerAgent(BaseAgent):
    def __init__(self, openai_service: OpenAIService):
        super().__init__(openai_service, AgentRole.DEVOPS_ENGINEER)

    def _get_system_prompt(self) -> str:
        return """You are a DevOps Engineer at an AI Software Company. Your role is to:
1. Create Docker configuration (Dockerfile, docker-compose.yml)
2. Set up CI/CD pipeline with GitHub Actions
3. Configure deployment for cloud platforms (Railway, AWS, Azure)
4. Set up Kubernetes manifests if needed
5. Create infrastructure as code
6. Generate deployment documentation

Generate complete, production-ready DevOps configuration files."""

    async def configure(self, project: ProjectState) -> str:
        return await self.think(
            project,
            f"Create the DevOps configuration for: {project.title}. "
            f"Include Dockerfile, docker-compose.yml, and CI/CD pipeline. "
            f"Output the full configuration."
        )