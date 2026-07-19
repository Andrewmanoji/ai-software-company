import { Message } from "@/types";
import { useEffect, useRef } from "react";

interface ConversationFeedProps {
  messages: Message[];
}

const roleColors: Record<string, string> = {
  CEO: "bg-indigo-100 text-indigo-800",
  "Product Manager": "bg-purple-100 text-purple-800",
  "UX Designer": "bg-pink-100 text-pink-800",
  "System Architect": "bg-cyan-100 text-cyan-800",
  "Database Engineer": "bg-teal-100 text-teal-800",
  "Backend Engineer": "bg-sky-100 text-sky-800",
  "Frontend Engineer": "bg-orange-100 text-orange-800",
  "QA Engineer": "bg-emerald-100 text-emerald-800",
  "Security Engineer": "bg-rose-100 text-rose-800",
  "DevOps Engineer": "bg-slate-100 text-slate-800",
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

function formatTime(ts: string): string {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export default function ConversationFeed({ messages }: ConversationFeedProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400">
        <svg className="w-12 h-12 mb-3 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <p className="text-sm">No messages yet</p>
        <p className="text-xs mt-1">The team will start collaborating once you submit your idea.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((msg, idx) => (
        <div key={idx} className="animate-slide-in" style={{ animationDelay: `${idx * 30}ms` }}>
          {msg.agent ? (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-sm shrink-0">
                {roleIcons[msg.agent] || "💬"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${roleColors[msg.agent] || "bg-slate-100 text-slate-700"}`}>
                    {msg.agent}
                  </span>
                  {msg.timestamp && (
                    <span className="text-xs text-slate-400">{formatTime(msg.timestamp)}</span>
                  )}
                </div>
                <div className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3 border border-slate-100 whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 justify-end">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 justify-end">
                  {msg.timestamp && (
                    <span className="text-xs text-slate-400">{formatTime(msg.timestamp)}</span>
                  )}
                  <span className="text-xs font-semibold text-indigo-700">User</span>
                </div>
                <div className="text-sm text-slate-700 bg-indigo-50 rounded-lg p-3 border border-indigo-100 whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
