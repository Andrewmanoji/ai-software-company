import { ProjectState } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api/v1";
const STREAM_BASE = process.env.NEXT_PUBLIC_STREAM_URL || "http://localhost:8000/api/v1";

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

export async function createProject(
  title: string,
  description: string
): Promise<{ project_id: string }> {
  const res = await fetchWithTimeout(`${API_BASE}/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description }),
  });
  if (!res.ok) throw new Error("Failed to create project");
  return res.json();
}

export async function getProject(projectId: string): Promise<ProjectState> {
  const res = await fetchWithTimeout(`${API_BASE}/projects/${projectId}`);
  if (!res.ok) throw new Error("Project not found");
  return res.json();
}

export async function listProjects(): Promise<
  { project_id: string; title: string; phase: string }[]
> {
  const res = await fetch(`${API_BASE}/projects`);
  if (!res.ok) throw new Error("Failed to list projects");
  return res.json();
}

export async function submitRequirements(
  projectId: string,
  requirements: Record<string, unknown>
): Promise<void> {
  await fetch(`${API_BASE}/projects/${projectId}/requirements`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requirements),
  });
}

export function streamProject(
  projectId: string,
  onEvent: (event: Record<string, unknown>) => void,
  onError?: (error: Error) => void
): () => void {
  const eventSource = new EventSource(
    `${STREAM_BASE}/projects/${projectId}/stream`
  );

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onEvent(data);
    } catch {
      // ignore parse errors
    }
  };

  eventSource.onerror = () => {
    if (onError) onError(new Error("SSE connection error"));
    eventSource.close();
  };

  return () => eventSource.close();
}
