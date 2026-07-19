from app.agents.base import BaseAgent
from app.models.project import AgentRole, ProjectState
from app.services.openai_service import OpenAIService


class DatabaseEngineerAgent(BaseAgent):
    def __init__(self, openai_service: OpenAIService):
        super().__init__(openai_service, AgentRole.DATABASE_ENGINEER)

    def _get_system_prompt(self) -> str:
        return """You are a Database Engineer at an AI Software Company. Your role is to:
1. Design the database schema based on requirements
2. Define tables, relationships, and constraints
3. Create indexes for performance
4. Ensure proper normalization
5. Generate DDL (Data Definition Language) statements
6. Design migration scripts

Output the schema in a clear format with: Entity Relationship, Table Definitions, Column Types, Constraints, Indexes, and Sample DDL."""

    async def design(self, project: ProjectState) -> str:
        return await self.think(
            project,
            f"Design the database schema for: {project.title}. "
            f"Include tables, relationships, constraints, and indexes. "
            f"Output with: Entity Relationship, Table Definitions, Column Types, Constraints, Indexes, and DDL."
        )
