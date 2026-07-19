import { AgentState, AgentStatus } from "@/types";

const statusColors: Record<AgentStatus, string> = {
  waiting: "bg-slate-300",
  working: "bg-blue-500 animate-pulse-soft",
  reviewing: "bg-amber-500",
  completed: "bg-emerald-500",
  blocked: "bg-red-500",
};

const statusLabels: Record<AgentStatus, string> = {
  waiting: "Waiting",
  working: "Working",
  reviewing: "Reviewing",
  completed: "Completed",
  blocked: "Blocked",
};

const roleIcons: Record<string, string> = {
  CEO: "👔",
  "Product Manager": "📋",
  "UX Designer": "🎨",
  "System Architect": "🏗️",
  "Database Engineer": "🗄️",
  "Backend Engineer": "⚙️",
  "Frontend Engineer": "🖥️",
  "QA Engineer": "🧪",
  "Security Engineer": "🔒",
  "DevOps Engineer": "🚀",
};

interface AgentCardProps {
  agent: AgentState;
}

export default function AgentCard({ agent }: AgentCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 hover:shadow-md transition-all duration-200 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full ${statusColors[agent.status]}`} />
          <div className="flex items-center gap-1.5">
            <span className="text-sm">{roleIcons[agent.role] || "💬"}</span>
            <h3 className="text-sm font-semibold text-slate-800">{agent.role}</h3>
          </div>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
          agent.status === "completed"
            ? "bg-emerald-50 text-emerald-700"
            : agent.status === "working"
            ? "bg-blue-50 text-blue-700"
            : "bg-slate-100 text-slate-500"
        }`}>
          {statusLabels[agent.status]}
        </span>
      </div>

      {agent.current_task && (
        <p className="text-xs text-slate-500 mb-2 line-clamp-2">{agent.current_task}</p>
      )}

      <div className="space-y-1">
        <div className="flex justify-between text-xs text-slate-400">
          <span>Progress</span>
          <span>{agent.progress}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-1.5">
          <div
            className={`rounded-full h-1.5 transition-all duration-700 ease-out ${
              agent.status === "completed" ? "bg-emerald-500" : "bg-indigo-500"
            }`}
            style={{ width: `${agent.progress}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
        <span>Confidence: {agent.confidence > 0 ? `${agent.confidence.toFixed(0)}%` : "—"}</span>
        {agent.generated_files.length > 0 && (
          <span className="text-indigo-600">{agent.generated_files.length} files</span>
        )}
      </div>

      {agent.reasoning && (
        <div className="mt-3 p-2 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-500 italic line-clamp-2">{agent.reasoning}</p>
        </div>
      )}
    </div>
  );
}
