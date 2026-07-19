from typing import Optional, AsyncGenerator, List, Dict, Any
from app.models.project import ProjectState, AgentRole, AgentStatus
from app.services.openai_service import OpenAIService


class BaseAgent:
    def __init__(self, openai_service: OpenAIService, role: AgentRole):
        self.openai = openai_service
        self.role = role
        self.system_prompt = self._get_system_prompt()

    def _get_system_prompt(self) -> str:
        raise NotImplementedError

    async def think(self, project: ProjectState, context: Optional[str] = None) -> str:
        messages = self._build_context_messages(project)
        if context:
            messages.append({"role": "user", "content": context})
        return await self.openai.chat(messages, system_prompt=self.system_prompt)

    async def think_stream(self, project: ProjectState, context: Optional[str] = None) -> AsyncGenerator[str, None]:
        messages = self._build_context_messages(project)
        if context:
            messages.append({"role": "user", "content": context})
        async for chunk in self.openai.stream_chat(messages, system_prompt=self.system_prompt):
            yield chunk

    def _build_context_messages(self, project: ProjectState) -> List[Dict[str, str]]:
        messages = []
        messages.append({
            "role": "user",
            "content": f"Project: {project.title}\nDescription: {project.description}"
        })
        if project.requirements:
            messages.append({"role": "assistant", "content": f"Requirements: {project.requirements}"})
        if project.architecture:
            messages.append({"role": "assistant", "content": f"Architecture: {project.architecture}"})
        if project.database_schema:
            messages.append({"role": "assistant", "content": f"Database Schema: {project.database_schema}"})
        for msg in project.messages[-10:]:
            messages.append({"role": "user" if msg.role != "assistant" else "assistant", "content": msg.content})
        return messages
