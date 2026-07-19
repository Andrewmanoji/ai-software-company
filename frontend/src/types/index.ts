export type AgentRole =
  | "CEO"
  | "Product Manager"
  | "UX Designer"
  | "System Architect"
  | "Database Engineer"
  | "Backend Engineer"
  | "Frontend Engineer"
  | "QA Engineer"
  | "Security Engineer"
  | "DevOps Engineer";

export type AgentStatus = "waiting" | "working" | "reviewing" | "completed" | "blocked";
export type TaskStatus = "pending" | "in_progress" | "reviewing" | "completed" | "failed";
export type ProjectPhase = "discovery" | "design" | "development" | "testing" | "security" | "deployment" | "completed";

export interface Message {
  role: string;
  content: string;
  timestamp: string;
  agent?: string;
}

export interface AgentTask {
  id: string;
  role: AgentRole;
  description: string;
  status: TaskStatus;
  progress: number;
  dependencies: string[];
  output?: string;
  reasoning?: string;
  generated_files: string[];
  confidence: number;
}

export interface AgentState {
  role: AgentRole;
  status: AgentStatus;
  current_task?: string;
  progress: number;
  confidence: number;
  reasoning?: string;
  generated_files: string[];
  messages: Message[];
}

export interface ProjectState {
  id: string;
  title: string;
  description: string;
  phase: ProjectPhase;
  agents: Record<string, AgentState>;
  tasks: AgentTask[];
  messages: Message[];
  requirements?: string;
  architecture?: string;
  database_schema?: string;
  api_spec?: string;
  generated_files: string[];
  created_at: string;
  updated_at: string;
}

export interface SSEEvent {
  type: string;
  [key: string]: unknown;
}
