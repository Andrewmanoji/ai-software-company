import { AgentRole, AgentState } from "@/types";
import { useState } from "react";
import AgentCard from "./AgentCard";

interface OrgChartProps {
  agents: Record<string, AgentState>;
}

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

const hierarchy: { title: string; roles: AgentRole[] }[] = [
  { title: "Leadership", roles: ["CEO"] },
  { title: "Product & Design", roles: ["Product Manager", "UX Designer"] },
  { title: "Architecture & Data", roles: ["System Architect", "Database Engineer"] },
  { title: "Engineering", roles: ["Backend Engineer", "Frontend Engineer"] },
  { title: "Quality & Security", roles: ["QA Engineer", "Security Engineer"] },
  { title: "Operations", roles: ["DevOps Engineer"] },
];

export default function OrgChart({ agents }: OrgChartProps) {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const agentList = Object.values(agents);
  const doneCount = agentList.filter(a => a.status === "completed").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Engineering Team</h2>
          <p className="text-sm text-slate-400">
            {doneCount}/{agentList.length} agents completed
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {hierarchy.map((group) => {
          const groupAgents = group.roles.map((role) => agents[role]).filter(Boolean);
          if (groupAgents.length === 0) return null;

          return (
            <div key={group.title}>
              <div className="flex items-center gap-2 mb-2">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{group.title}</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {groupAgents.map((agent) => (
                  <button
                    key={agent.role}
                    onClick={() => setSelectedRole(selectedRole === agent.role ? null : agent.role)}
                    className="text-left"
                  >
                    <AgentCard agent={agent} />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
