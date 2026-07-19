import { ProjectPhase } from "@/types";

interface ProgressBarProps {
  currentPhase: ProjectPhase;
}

const phases: { key: ProjectPhase; label: string; icon: string }[] = [
  { key: "discovery", label: "Discovery", icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" },
  { key: "design", label: "Design", icon: "M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" },
  { key: "development", label: "Development", icon: "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" },
  { key: "testing", label: "Testing", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
  { key: "security", label: "Security", icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" },
  { key: "deployment", label: "Deployment", icon: "M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" },
  { key: "completed", label: "Deploy", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
];

const phaseIndex: Record<ProjectPhase, number> = {
  discovery: 0,
  design: 1,
  development: 2,
  testing: 3,
  security: 4,
  deployment: 5,
  completed: 6,
};

export default function ProgressBar({ currentPhase }: ProgressBarProps) {
  const currentIdx = phaseIndex[currentPhase] ?? 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-slate-800">Pipeline Progress</h2>
        <span className="text-xs text-slate-400">
          Phase {currentIdx + 1} of {phases.length}
        </span>
      </div>

      <div className="relative">
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-200" />

        <div className="absolute top-4 left-0 h-0.5 bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-700 ease-out"
          style={{ width: `${(currentIdx / (phases.length - 1)) * 100}%` }}
        />

        <div className="relative flex justify-between">
          {phases.map((phase, idx) => {
            const isCompleted = idx < currentIdx;
            const isCurrent = idx === currentIdx;

            return (
              <div key={phase.key} className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 ${
                  isCompleted
                    ? "bg-emerald-500 text-white shadow-sm"
                    : isCurrent
                    ? "bg-indigo-600 text-white shadow-md ring-4 ring-indigo-100"
                    : "bg-slate-100 text-slate-400"
                }`}>
                  {isCompleted ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={phase.icon} />
                    </svg>
                  )}
                </div>
                <span className={`mt-1.5 text-[10px] font-medium whitespace-nowrap ${
                  isCurrent ? "text-indigo-700" : isCompleted ? "text-emerald-600" : "text-slate-400"
                }`}>
                  {phase.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
