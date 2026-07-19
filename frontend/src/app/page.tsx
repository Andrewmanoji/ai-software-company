"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createProject } from "@/lib/api";

export default function HomePage() {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;

    setLoading(true);
    setError("");
    try {
      const { project_id } = await createProject(
        idea.split(".")[0].slice(0, 80),
        idea
      );
      router.push(`/dashboard/${project_id}`);
    } catch (err) {
      console.error(err);
      setError("Failed to create project. Is the backend server running?");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl w-full text-center space-y-8 animate-fade-in">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-full border border-indigo-100 mb-4">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            AI-Powered Engineering Team
          </div>
          <h1 className="text-5xl font-bold text-slate-900 tracking-tight">
            AI Software Company
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Turn one sentence into an entire software company that designs,
            builds, tests, secures, and deploys your application.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl mx-auto">
          <div className="relative">
            <textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Describe your application idea..."
              className="w-full px-6 py-5 text-lg bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none h-32 transition-all duration-200 shadow-sm"
              disabled={loading}
            />
            <div className="absolute bottom-4 right-4 text-xs text-slate-400">
              {idea.length} chars
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            </div>
          )}
          <button
            type="submit"
            disabled={loading || !idea.trim()}
            className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold rounded-xl text-lg hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-indigo-200"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Assembling your engineering team...
              </span>
            ) : (
              "Build My Application"
            )}
          </button>
        </form>

        <div className="flex flex-wrap justify-center gap-2 text-sm text-slate-400">
          <span className="px-3 py-1 bg-slate-100 rounded-full">Workforce Management</span>
          <span className="px-3 py-1 bg-slate-100 rounded-full">Inventory System</span>
          <span className="px-3 py-1 bg-slate-100 rounded-full">AI CRM</span>
          <span className="px-3 py-1 bg-slate-100 rounded-full">Task Manager</span>
        </div>
      </div>
    </main>
  );
}
