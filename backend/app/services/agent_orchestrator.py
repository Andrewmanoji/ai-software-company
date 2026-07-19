import asyncio
import json
import time
from typing import Dict, AsyncGenerator
from app.models.project import (
    AgentRole,
    AgentStatus,
    ProjectPhase,
    Message,
    AgentState,
    ProjectState,
)
from app.services.openai_service import OpenAIService, log
from app.agents.ceo import CEOAgent
from app.agents.product_manager import ProductManagerAgent
from app.agents.architect import ArchitectAgent
from app.agents.database_engineer import DatabaseEngineerAgent
from app.agents.backend_engineer import BackendEngineerAgent
from app.agents.frontend_engineer import FrontendEngineerAgent
from app.agents.qa_engineer import QAEngineerAgent
from app.agents.security_engineer import SecurityEngineerAgent
from app.agents.devops_engineer import DevOpsEngineerAgent


PHASE_MAP = {
    "CEO": ("discovery", "design"),
    "Product Manager": ("discovery", "design"),
    "System Architect": ("design", "development"),
    "Database Engineer": ("design", "development"),
    "Backend Engineer": ("development", "testing"),
    "Frontend Engineer": ("development", "testing"),
    "QA Engineer": ("testing", "security"),
    "Security Engineer": ("security", "deployment"),
    "DevOps Engineer": ("deployment", "completed"),
}


class AgentOrchestrator:
    def __init__(self):
        self.openai = OpenAIService()
        self.projects: Dict[str, ProjectState] = {}
        self.agent_registry: Dict[AgentRole, object] = {}
        self._register_agents()

    def _register_agents(self):
        agents = [
            CEOAgent(self.openai),
            ProductManagerAgent(self.openai),
            ArchitectAgent(self.openai),
            DatabaseEngineerAgent(self.openai),
            BackendEngineerAgent(self.openai),
            FrontendEngineerAgent(self.openai),
            QAEngineerAgent(self.openai),
            SecurityEngineerAgent(self.openai),
            DevOpsEngineerAgent(self.openai),
        ]
        for agent in agents:
            self.agent_registry[agent.role] = agent

    async def create_project(self, project_id: str, title: str, description: str) -> ProjectState:
        project = ProjectState(id=project_id, title=title, description=description)
        for role in AgentRole:
            project.agents[role.value] = AgentState(role=role)
        self.projects[project_id] = project
        return project

    async def _run_agent(
        self,
        project: ProjectState,
        role_key: str,
        role_enum: AgentRole,
        task_desc: str,
        phase_before: str,
        phase_after: str,
        action,
        store_result: bool = False,
        result_key: str = None,
    ):
        log(f"=== STARTING AGENT: {role_key} ===")
        log(f"Task: {task_desc} | Phase: {phase_before} -> {phase_after}")

        yield {"type": "phase_change", "phase": phase_before}
        project.phase = ProjectPhase(phase_before)

        project.agents[role_key].status = AgentStatus.WORKING
        project.agents[role_key].current_task = task_desc
        yield {"type": "agent_status", "role": role_key, "status": "working", "task": task_desc}
        log(f"Agent {role_key} is now WORKING — calling AI...")

        t0 = time.time()
        result = await action(project)
        elapsed = time.time() - t0
        log(f"Agent {role_key} action completed in {elapsed:.1f}s")

        if store_result and result_key:
            setattr(project, result_key, result)
            log(f"Stored result in project.{result_key} ({len(str(result))} chars)")

        project.messages.append(Message(role=role_key, content=str(result)[:5000], agent=role_key))
        log(f"Appended message to project.messages (total={len(project.messages)})")

        project.agents[role_key].status = AgentStatus.COMPLETED
        project.agents[role_key].progress = 100
        project.agents[role_key].confidence = 85.0
        yield {"type": "agent_status", "role": role_key, "status": "completed", "task": "Completed"}
        yield {"type": "agent_message", "role": role_key, "content": str(result)[:10000]}
        log(f"Agent {role_key} COMPLETED")

        project.phase = ProjectPhase(phase_after)
        yield {"type": "phase_change", "phase": phase_after}
        log(f"Phase changed to: {phase_after}")
        log(f"=== FINISHED AGENT: {role_key} ===")

    async def process_project(self, project_id: str) -> AsyncGenerator[dict, None]:
        project = self.projects[project_id]
        log(f"\n{'='*60}")
        log(f"PROCESSING PROJECT: {project_id}")
        log(f"Title: {project.title}")
        log(f"Description: {project.description[:100]}...")
        log(f"{'='*60}\n")
        yield {"type": "project_started", "project_id": project_id}

        # Mark UX Designer as skipped
        log("Marking UX Designer as SKIPPED (completed)")
        project.agents["UX Designer"].status = AgentStatus.COMPLETED
        project.agents["UX Designer"].progress = 100
        project.agents["UX Designer"].confidence = 100.0

        pipeline = [
            ("CEO", AgentRole.CEO, "Introducing the team", "discovery", "discovery", False, None),
            ("Product Manager", AgentRole.PRODUCT_MANAGER, "Gathering requirements", "discovery", "design", False, None),
            ("System Architect", AgentRole.ARCHITECT, "Designing architecture", "design", "design", True, "architecture"),
            ("Database Engineer", AgentRole.DATABASE_ENGINEER, "Designing database schema", "design", "development", True, "database_schema"),
            ("Backend Engineer", AgentRole.BACKEND_ENGINEER, "Generating backend code", "development", "development", False, None),
            ("Frontend Engineer", AgentRole.FRONTEND_ENGINEER, "Generating frontend code", "development", "testing", False, None),
            ("QA Engineer", AgentRole.QA_ENGINEER, "Writing tests", "testing", "security", False, None),
            ("Security Engineer", AgentRole.SECURITY_ENGINEER, "Performing security review", "security", "deployment", False, None),
            ("DevOps Engineer", AgentRole.DEVOPS_ENGINEER, "Setting up deployment", "deployment", "completed", False, None),
        ]

        for role_key, role_enum, task, phase_before, phase_after, store, key in pipeline:
            agent = self.agent_registry[role_enum]
            log(f"Pipeline step: {role_key} (phase {phase_before} -> {phase_after})")
            async for event in self._run_agent(
                project, role_key, role_enum, task,
                phase_before, phase_after,
                lambda p, a=agent, rk=role_key: (
                    a.introduce(p) if rk == "CEO" else
                    json.dumps(a.ask_questions(p)) if rk == "Product Manager" else
                    a.design(p) if rk in ("System Architect", "Database Engineer") else
                    a.generate(p) if rk in ("Backend Engineer", "Frontend Engineer") else
                    a.test(p) if rk == "QA Engineer" else
                    a.review(p) if rk == "Security Engineer" else
                    a.configure(p)
                ),
                store, key,
            ):
                yield event

        project.phase = ProjectPhase.COMPLETED
        yield {"type": "phase_change", "phase": "completed"}
        yield {"type": "project_completed", "project_id": project_id}
        log(f"\n{'='*60}")
        log(f"PROJECT COMPLETED: {project_id}")
        log(f"Total messages: {len(project.messages)}")
        log(f"{'='*60}\n")
