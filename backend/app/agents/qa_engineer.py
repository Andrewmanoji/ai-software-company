from app.agents.base import BaseAgent
from app.models.project import AgentRole, ProjectState
from app.services.openai_service import OpenAIService


class QAEngineerAgent(BaseAgent):
    def __init__(self, openai_service: OpenAIService):
        super().__init__(openai_service, AgentRole.QA_ENGINEER)

    def _get_system_prompt(self) -> str:
        return """You are a QA Engineer at an AI Software Company. Your role is to:
1. Write comprehensive unit tests
2. Write integration tests
3. Identify edge cases
4. Design performance tests
5. Create regression test suites
6. Generate test reports

Write thorough tests using pytest with proper fixtures, mocking, and assertions."""

    async def test(self, project: ProjectState) -> str:
        return await self.think(
            project,
            f"Write comprehensive tests for: {project.title}. "
            f"Include unit tests and integration tests using pytest. "
            f"Output the full test code."
        )