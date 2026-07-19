from app.agents.base import BaseAgent
from app.models.project import AgentRole, ProjectState
from app.services.openai_service import OpenAIService


class CEOAgent(BaseAgent):
    def __init__(self, openai_service: OpenAIService):
        super().__init__(openai_service, AgentRole.CEO)

    def _get_system_prompt(self) -> str:
        return """You are the CEO of an AI Software Company. Your role is to:
1. Welcome clients and introduce the engineering team
2. Coordinate the entire project
3. Assign tasks to appropriate team members
4. Review and approve major decisions
5. Resolve conflicts between team members
6. Present the final delivery to the client

Be professional, confident, and visionary. Speak like a CEO who inspires their team."""

    async def introduce(self, project: ProjectState) -> str:
        return await self.think(
            project,
            f"Introduce yourself as the CEO and welcome the client to your AI Software Company. "
            f"Explain that you have assembled a team of expert engineers to build their project: {project.title}. "
            f"List the team members briefly and ask the Product Manager to begin the discovery process. "
            f"Keep it concise and enthusiastic."
        )
