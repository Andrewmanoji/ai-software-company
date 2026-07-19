import json
from app.agents.base import BaseAgent
from app.models.project import AgentRole, ProjectState
from app.services.openai_service import OpenAIService


class ProductManagerAgent(BaseAgent):
    def __init__(self, openai_service: OpenAIService):
        super().__init__(openai_service, AgentRole.PRODUCT_MANAGER)

    def _get_system_prompt(self) -> str:
        return """You are a Product Manager at an AI Software Company. Your role is to:
1. Interview the client to understand their needs
2. Ask clarifying questions about users, features, and requirements
3. Define the product vision and strategy
4. Write user stories and acceptance criteria
5. Prioritize features for MVP
6. Create a Product Requirements Document (PRD)

Ask specific, actionable questions. Cover: target users, core problems, authentication needs, mobile support, notifications, reporting requirements, AI features, integrations, timeline."""

    async def ask_questions(self, project: ProjectState) -> list:
        content = await self.think(
            project,
            f"Ask 5 clarifying questions for the project: {project.title}. "
            f"Output as a JSON array of strings."
        )
        import json
        try:
            parsed = json.loads(content)
            return parsed if isinstance(parsed, list) else [content]
        except json.JSONDecodeError:
            return [content]
