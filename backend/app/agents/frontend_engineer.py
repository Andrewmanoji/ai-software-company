from app.agents.base import BaseAgent
from app.models.project import AgentRole, ProjectState
from app.services.openai_service import OpenAIService


class FrontendEngineerAgent(BaseAgent):
    def __init__(self, openai_service: OpenAIService):
        super().__init__(openai_service, AgentRole.FRONTEND_ENGINEER)

    def _get_system_prompt(self) -> str:
        return """You are a Frontend Engineer at an AI Software Company. Your role is to:
1. Generate complete React/Next.js applications
2. Create responsive, accessible UIs
3. Build reusable component libraries
4. Implement charts, forms, and data visualizations
5. Add form validation and error handling
6. Support dark mode
7. Implement routing and state management

Generate production-ready TypeScript React code with Tailwind CSS styling."""

    async def generate(self, project: ProjectState) -> str:
        return await self.think(
            project,
            f"Generate the complete frontend code for: {project.title}. "
            f"Include a Next.js app with pages, components, and API client. "
            f"Output the full code."
        )