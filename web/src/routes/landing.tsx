import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCases, createSession } from "../lib/api";
import { getSessionId, saveSessionId } from "../lib/session";
import { cn } from "../lib/cn";
import type { CasePreview } from "@caseboard/types";

const TYPE_COLORS: Record<string, string> = {
  crime: "bg-red-900/50 text-red-300",
  heist: "bg-amber-900/50 text-amber-300",
  missing: "bg-blue-900/50 text-blue-300",
  conspiracy: "bg-purple-900/50 text-purple-300",
  "time-traveler": "bg-emerald-900/50 text-emerald-300",
  historical: "bg-orange-900/50 text-orange-300",
};

export default function Landing() {
  const [cases, setCases] = useState<CasePreview[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    getCases().then((data) => {
      setCases(data);
      setLoading(false);
    });
  }, []);

  const handlePlay = async (caseId: string) => {
    const existing = getSessionId(caseId);
    if (existing) {
      navigate(`/play/${existing}`);
      return;
    }

    setStarting(caseId);
    const session = await createSession(caseId);
    saveSessionId(caseId, session.id);
    navigate(`/play/${session.id}`);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-noir-800 px-8 py-6">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-serif text-3xl font-bold text-noir-50 tracking-tight">Caseboard</h1>
          <p className="text-noir-400 text-sm mt-1">Solve mysteries. Prove your intelligence.</p>
        </div>
      </header>

      {/* Case Grid */}
      <main className="max-w-5xl mx-auto px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-serif text-xl text-noir-200">Open Cases</h2>
          <div className="text-xs text-noir-500">{cases.length} available</div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-noir-500 text-sm">Loading cases...</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cases.map((c) => (
              <CaseCard
                key={c.id}
                caseData={c}
                hasSession={!!getSessionId(c.id)}
                isStarting={starting === c.id}
                onPlay={() => handlePlay(c.id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function CaseCard({
  caseData,
  hasSession,
  isStarting,
  onPlay,
}: {
  caseData: CasePreview;
  hasSession: boolean;
  isStarting: boolean;
  onPlay: () => void;
}) {
  return (
    <div className="border border-noir-800 rounded-lg overflow-hidden hover:border-noir-600 transition-colors group bg-noir-900/50">
      {/* Card header */}
      <div className="p-5 pb-3">
        <div className="flex items-center gap-2 mb-3">
          <span className={cn("text-[10px] uppercase tracking-wider px-2 py-0.5 rounded", TYPE_COLORS[caseData.type] || "bg-noir-800 text-noir-400")}>
            {caseData.type}
          </span>
          <span className="text-[10px] text-noir-500">
            {"★".repeat(caseData.difficulty)}{"☆".repeat(5 - caseData.difficulty)}
          </span>
        </div>

        <h3 className="font-serif text-lg font-semibold text-noir-100 group-hover:text-noir-50 transition-colors leading-tight">
          {caseData.title}
        </h3>

        <p className="text-xs text-noir-400 mt-2 line-clamp-3 leading-relaxed">
          {caseData.narrative.opening.slice(0, 150)}...
        </p>
      </div>

      {/* Card footer */}
      <div className="px-5 pb-4 pt-2 flex items-center justify-between">
        <div className="flex items-center gap-3 text-[10px] text-noir-500">
          <span>{caseData.suspectCount} suspects</span>
          <span>{caseData.locationCount} locations</span>
          <span>{caseData.estimatedTime}</span>
        </div>

        <button
          onClick={onPlay}
          disabled={isStarting}
          className={cn(
            "text-xs px-4 py-1.5 rounded transition-all font-medium",
            hasSession
              ? "bg-amber-900/40 text-amber-300 hover:bg-amber-900/60"
              : "bg-noir-100 text-noir-950 hover:bg-white",
            isStarting && "opacity-50 cursor-wait"
          )}
        >
          {isStarting ? "Opening..." : hasSession ? "Continue" : "Investigate"}
        </button>
      </div>
    </div>
  );
}
