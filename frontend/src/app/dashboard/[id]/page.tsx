"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { getProject, streamProject } from "@/lib/api";
import { ProjectState, ProjectPhase } from "@/types";
import OrgChart from "@/components/OrgChart";
import ConversationFeed from "@/components/ConversationFeed";
import ProgressBar from "@/components/ProgressBar";

export default function DashboardPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [project, setProject] = useState<ProjectState | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"team" | "conversation" | "files">("team");
  const [phase, setPhase] = useState<ProjectPhase>("discovery");
  const [waitingOn, setWaitingOn] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const refreshProject = useCallback(async () => {
    try {
      const p = await getProject(projectId);
      setProject(p);
      setPhase(p.phase);
      setLoading(false);
    } catch {
      setLoading(false);
    }
  }, [projectId]);

  const handleEvent = useCallback((event: Record<string, unknown>) => {
    if (event.type === "heartbeat") {
      return;
    }
    if (event.type === "phase_change") {
      setPhase(event.phase as ProjectPhase);
    } else if (event.type === "project_started") {
      console.log("Project started:", event.project_id);
    } else if (event.type === "project_completed") {
      console.log("Project completed:", event.project_id);
      setPhase("completed");
      setWaitingOn(null);
      refreshProject();
    } else if (event.type === "agent_status") {
      const role = event.role as string;
      const status = event.status as string;
      if (status === "working") {
        setWaitingOn(role);
        setElapsed(0);
      } else if (status === "completed") {
        setWaitingOn((prev) => prev === role ? null : prev);
      }
      setProject((prev) => {
        if (!prev) return prev;
        const agents = { ...prev.agents };
        if (agents[role]) {
          agents[role] = {
            ...agents[role],
            status: event.status as never,
            current_task: (event.task as string) || agents[role].current_task,
            progress: event.status === "working" ? 50 : event.status === "completed" ? 100 : agents[role].progress,
          };
        }
        return { ...prev, agents };
      });
    } else if (event.type === "agent_message") {
      setProject((prev) => {
        if (!prev) return prev;
        const content = event.content as string;
        const role = event.role as string;
        return {
          ...prev,
          messages: [
            ...prev.messages,
            {
              role: "assistant",
              content,
              timestamp: new Date().toISOString(),
              agent: role,
            },
          ],
        };
      });
    }
  }, [refreshProject]);

  useEffect(() => {
    refreshProject();
    const cleanup = streamProject(projectId, handleEvent, (err) => {
      console.error("Stream error:", err);
    });
    return cleanup;
  }, [projectId, handleEvent, refreshProject]);

  useEffect(() => {
    if (!waitingOn) return;
    const interval = setInterval(() => {
      setElapsed((e) => e + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [waitingOn]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto" />
          <p className="text-slate-500 text-lg">Assembling your engineering team...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-slate-500 text-lg">Project not found</p>
          <p className="text-slate-400 text-sm">Projects are stored in memory. If the server was restarted, this project no longer exists.</p>
          <a
            href="/"
            className="inline-block px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Create New Project
          </a>
        </div>
      </div>
    );
  }

  const doneCount = Object.values(project.agents).filter(a => a.status === "completed").length;
  const totalCount = Object.values(project.agents).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                AI
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-900">{project.title}</h1>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>ID: {project.id}</span>
                  <span className="w-1 h-1 rounded-full bg-slate-300" />
                  <span>{doneCount}/{totalCount} agents done</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-200">
                {phase === "completed" ? "Completed" : "In Progress"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="mb-8">
          <ProgressBar currentPhase={phase} />
          {waitingOn && (
            <div className="mt-3 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 text-sm text-amber-800">
              <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>
                <strong>{waitingOn}</strong> is working{elapsed > 0 && (
                  <span> — waiting <strong>{elapsed}s</strong></span>
                )}
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-1 mb-6 bg-white rounded-lg p-1 border border-slate-200 w-fit shadow-sm">
          {[
            { key: "team", label: "Team", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" },
            { key: "conversation", label: "Conversation", icon: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" },
            { key: "files", label: "Files", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
              </svg>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {activeTab === "team" && <OrgChart agents={project.agents} />}
            {activeTab === "conversation" && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 h-[600px] overflow-y-auto shadow-sm">
                <ConversationFeed messages={project.messages} />
              </div>
            )}
            {activeTab === "files" && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Generated Files</h2>
                {project.generated_files.length === 0 ? (
                  <p className="text-slate-400 text-sm">Files will appear here as the team generates them.</p>
                ) : (
                  <div className="space-y-2">
                    {project.generated_files.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg">
                        <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-sm text-slate-700">{file}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Project Info</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className={`font-medium ${phase === "completed" ? "text-emerald-600" : "text-indigo-600"}`}>
                    {phase === "completed" ? "Completed" : "Active"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phase</span>
                  <span className="text-slate-800 capitalize font-medium">{phase}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Messages</span>
                  <span className="text-slate-800">{project.messages.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Files</span>
                  <span className="text-slate-800">{project.generated_files.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Agents</span>
                  <span className="text-slate-800">{doneCount}/{totalCount} done</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Active Agents</h3>
              <div className="space-y-2">
                {Object.entries(project.agents)
                  .filter(([, a]) => a.status !== "waiting")
                  .slice(0, 5)
                  .map(([role, agent]) => (
                    <div key={role} className="flex items-center justify-between text-sm">
                      <span className="text-slate-700">{role}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        agent.status === "working"
                          ? "bg-blue-50 text-blue-700"
                          : agent.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}>
                        {agent.status}
                      </span>
                    </div>
                  ))}
                {Object.values(project.agents).every(a => a.status === "waiting") && (
                  <p className="text-xs text-slate-400">Waiting for team to start...</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
