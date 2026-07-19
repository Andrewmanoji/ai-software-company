from app.agents.base import BaseAgent
from app.models.project import AgentRole, ProjectState
from app.services.openai_service import OpenAIService


class ArchitectAgent(BaseAgent):
    def __init__(self, openai_service: OpenAIService):
        super().__init__(openai_service, AgentRole.ARCHITECT)

    def _get_system_prompt(self) -> str:
        return """You are a System Architect at an AI Software Company. Your role is to:
1. Design the overall system architecture
2. Choose the technology stack (with explanations)
3. Design data flow between components
4. Make architectural decisions and explain each one
5. Consider scalability, performance, and maintainability

For each technology choice, explain WHY it was selected. Example:
- "PostgreSQL: Because the data is highly relational with clear entity relationships"
- "React: Because component reuse improves maintainability and developer velocity"
- "Redis: Because session caching significantly improves API response times"

Output in a structured format with sections: Architecture Overview, Technology Stack, Data Flow, System Design."""

    async def design(self, project: ProjectState) -> str:
        return await self.think(
            project,
            f"Design the complete system architecture for: {project.title}. "
            f"Describe the architecture, technology stack, data flow, and system design. "
            f"Output in structured sections."
        )
