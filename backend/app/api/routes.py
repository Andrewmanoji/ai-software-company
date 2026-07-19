import uuid
import json
import asyncio
from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Dict, Any, AsyncGenerator
from app.services.project_registry import orchestrator


async def merge_iterators(*generators: AsyncGenerator[str, None]) -> AsyncGenerator[str, None]:
    """Merge multiple async generators, yielding from whichever produces next."""
    gens = list(generators)
    tasks = [asyncio.ensure_future(anext(g)) for g in gens]
    while tasks:
        done, pending = await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
        for task in done:
            try:
                yield task.result()
                idx = next(i for i, t in enumerate(tasks) if t is task)
                tasks[idx] = asyncio.ensure_future(anext(gens[idx]))
            except StopAsyncIteration:
                idx = next(i for i, t in enumerate(tasks) if t is task)
                tasks.pop(idx)
                gens.pop(idx)

router = APIRouter()


class CreateProjectRequest(BaseModel):
    title: str
    description: str


class ProjectResponse(BaseModel):
    project_id: str
    title: str
    description: str
    status: str


@router.post("/projects")
async def create_project(req: CreateProjectRequest):
    project_id = str(uuid.uuid4())[:8]
    project = await orchestrator.create_project(project_id, req.title, req.description)
    return ProjectResponse(
        project_id=project_id,
        title=project.title,
        description=project.description,
        status="created",
    )


@router.get("/projects/{project_id}")
async def get_project(project_id: str):
    project = orchestrator.projects.get(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    return project.model_dump()


@router.get("/projects")
async def list_projects():
    return [
        {"project_id": pid, "title": p.title, "phase": p.phase.value}
        for pid, p in orchestrator.projects.items()
    ]


@router.post("/projects/{project_id}/requirements")
async def submit_requirements(project_id: str, requirements: Dict[str, Any]):
    project = orchestrator.projects.get(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    project.requirements = json.dumps(requirements)
    return {"status": "requirements saved"}


@router.get("/projects/{project_id}/stream")
async def stream_project(project_id: str):
    project = orchestrator.projects.get(project_id)
    if not project:
        raise HTTPException(404, "Project not found")

    async def event_stream():
        async def heartbeat():
            while True:
                await asyncio.sleep(15)
                yield f"data: {json.dumps({'type': 'heartbeat'})}\n\n"

        async def main_stream():
            async for event in orchestrator.process_project(project_id):
                yield f"data: {json.dumps(event)}\n\n"

        async for event in merge_iterators(main_stream(), heartbeat()):
            yield event

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@router.websocket("/ws/{project_id}")
async def websocket_endpoint(websocket: WebSocket, project_id: str):
    await websocket.accept()
    project = orchestrator.projects.get(project_id)
    if not project:
        await websocket.send_json({"error": "Project not found"})
        await websocket.close()
        return

    try:
        async for event in orchestrator.process_project(project_id):
            await websocket.send_json(event)
    except WebSocketDisconnect:
        pass
