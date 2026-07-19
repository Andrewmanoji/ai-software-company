from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, List
from app.services.project_registry import orchestrator
from app.services.openai_service import OpenAIService
import json

router = APIRouter()
openai = OpenAIService()


class ChangeRequest(BaseModel):
    description: str


class ChangeImpact(BaseModel):
    summary: str
    affected_modules: List[str]
    estimated_effort: str
    recommendations: List[str]


@router.post("/projects/{project_id}/change-request")
async def handle_change_request(project_id: str, req: ChangeRequest):
    project = orchestrator.projects.get(project_id)
    if not project:
        raise HTTPException(404, "Project not found")

    impact_analysis = await openai.chat(
        messages=[
            {
                "role": "user",
                "content": f"Project: {project.title}\nDescription: {project.description}\n"
                f"Architecture: {project.architecture}\n"
                f"Change Request: {req.description}\n\n"
                f"Analyze the impact of this change request. Identify affected modules, "
                f"estimate effort, and provide recommendations.",
            }
        ],
        system_prompt="You are a change impact analyst. Analyze the impact of change requests on software projects.",
        temperature=0.7,
    )

    return {
        "change_request": req.description,
        "impact_analysis": impact_analysis,
        "recommendation": "Regenerate affected modules and update documentation.",
    }
