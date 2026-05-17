import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { cn } from "../lib/cn";
import EvidenceCard from "../components/evidence/evidence-card";
import type { Evidence } from "@caseboard/types";

interface BoardSuspect {
  name: string;
  role: string;
  interviewed: boolean;
}

interface BoardEvidence {
  id: string;
  type: string;
  title: string;
  found: boolean;
  content?: string;
  displayAs?: string;
}

interface BoardLocation {
  name: string;
  visited: boolean;
}

interface PlaythroughState {
  caseId: string;
  caseSlug: string;
  startedAt: string;
  status: "active" | "solved" | "gave-up";
  mode: string;
  currentSuspect: string | null;
  evidenceFound: string[];
  suspectsInterviewed: string[];
  locationsVisited: string[];
  hintsUsed: number;
  actionCount: number;
  notes: string[];
}

interface BoardData {
  playthrough: PlaythroughState;
  caseTitle: string;
  suspects: BoardSuspect[];
  evidence: BoardEvidence[];
  locations: BoardLocation[];
}

const POLL_INTERVAL = 3000;

export default function Board() {
  const { slug } = useParams<{ slug: string }>();
  const [board, setBoard] = useState<BoardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"evidence" | "suspects" | "locations" | "notes">("evidence");

  const fetchBoard = useCallback(async () => {
    if (!slug) return;
    try {
      const res = await fetch(`/api/board/${slug}`);
      if (!res.ok) {
        if (res.status === 404) {
          setError("No active playthrough. Run /play-case " + slug + " in Claude Code to start.");
          return;
        }
        throw new Error("Failed to fetch board");
      }
      const data: BoardData = await res.json();
      setBoard(data);
      setError(null);
    } catch {
      setError("Server not running. Start with: cd caseboard && pnpm dev");
    }
  }, [slug]);

  useEffect(() => {
    fetchBoard();
    const interval = setInterval(fetchBoard, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchBoard]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center space-y-4">
          <div className="text-4xl">🔍</div>
          <p className="text-noir-400 text-sm font-mono">{error}</p>
        </div>
      </div>
    );
  }

  if (!board) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-noir-500 text-sm animate-pulse">Loading case board...</div>
      </div>
    );
  }

  const { playthrough: pt } = board;
  const foundEvidence = board.evidence.filter((e) => e.found);
  const interviewedCount = board.suspects.filter((s) => s.interviewed).length;
  const visitedCount = board.locations.filter((l) => l.visited).length;

  const elapsed = Math.floor((Date.now() - new Date(pt.startedAt).getTime()) / 60000);
  const elapsedStr = elapsed < 60 ? `${elapsed}m` : `${Math.floor(elapsed / 60)}h ${elapsed % 60}m`;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-noir-800 bg-noir-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-serif text-noir-100">{board.caseTitle}</h1>
              <p className="text-xs text-noir-500 mt-1 font-mono">
                {pt.status === "active" ? "Investigation in progress" : pt.status === "solved" ? "Case solved" : "Case closed — gave up"}
              </p>
            </div>
            <StatusBadge status={pt.status} />
          </div>

          {/* Stats bar */}
          <div className="flex gap-6 mt-4 text-xs text-noir-400">
            <Stat label="Evidence" value={`${foundEvidence.length}/${board.evidence.length}`} color="text-amber-400" />
            <Stat label="Suspects" value={`${interviewedCount}/${board.suspects.length}`} color="text-purple-400" />
            <Stat label="Locations" value={`${visitedCount}/${board.locations.length}`} color="text-teal-400" />
            <Stat label="Actions" value={String(pt.actionCount)} color="text-noir-300" />
            <Stat label="Hints" value={`${pt.hintsUsed}/3`} color="text-orange-400" />
            <Stat label="Time" value={elapsedStr} color="text-noir-300" />
          </div>

          {/* Progress bar */}
          <div className="mt-3 h-1 bg-noir-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-600 to-teal-600 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, ((foundEvidence.length + interviewedCount + visitedCount) / (board.evidence.length + board.suspects.length + board.locations.length)) * 100)}%` }}
            />
          </div>
        </div>
      </header>

      {/* Mode indicator */}
      {pt.status === "active" && (
        <div className={cn(
          "border-b text-xs font-mono px-6 py-2 text-center",
          pt.mode === "narrator"
            ? "border-noir-800 bg-noir-900/50 text-noir-400"
            : "border-purple-900/50 bg-purple-950/20 text-purple-400"
        )}>
          {pt.mode === "narrator" ? "Talking to: Inspector Marsh (Narrator)" : `Interviewing: ${pt.currentSuspect}`}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-noir-800 bg-noir-950/50">
        <div className="max-w-6xl mx-auto px-6 flex gap-0">
          {(["evidence", "suspects", "locations", "notes"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "px-4 py-3 text-xs font-medium capitalize border-b-2 transition-colors",
                tab === t ? "border-noir-200 text-noir-100" : "border-transparent text-noir-500 hover:text-noir-300"
              )}
            >
              {t}
              {t === "evidence" && ` (${foundEvidence.length})`}
              {t === "notes" && pt.notes.length > 0 && ` (${pt.notes.length})`}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-6">
        {tab === "evidence" && <EvidenceTab evidence={board.evidence} />}
        {tab === "suspects" && <SuspectsTab suspects={board.suspects} />}
        {tab === "locations" && <LocationsTab locations={board.locations} />}
        {tab === "notes" && <NotesTab notes={pt.notes} />}
      </main>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-noir-600">{label}:</span>
      <span className={cn("font-mono", color)}>{value}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    active: "bg-green-950/50 border-green-800/50 text-green-400",
    solved: "bg-amber-950/50 border-amber-800/50 text-amber-400",
    "gave-up": "bg-red-950/50 border-red-800/50 text-red-400",
  };
  return (
    <span className={cn("text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full border font-mono", styles[status as keyof typeof styles] || styles.active)}>
      {status === "gave-up" ? "gave up" : status}
    </span>
  );
}

function EvidenceTab({ evidence }: { evidence: BoardEvidence[] }) {
  const found = evidence.filter((e) => e.found);
  const hidden = evidence.filter((e) => !e.found);

  return (
    <div className="space-y-6">
      {found.length > 0 && (
        <section>
          <h3 className="text-xs uppercase tracking-wider text-noir-500 mb-3">Discovered Evidence</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {found.map((e) => (
              <EvidenceCard
                key={e.id}
                evidence={{ id: e.id, type: e.type, title: e.title, content: e.content, displayAs: e.displayAs } as Partial<Evidence>}
              />
            ))}
          </div>
        </section>
      )}

      {hidden.length > 0 && (
        <section>
          <h3 className="text-xs uppercase tracking-wider text-noir-500 mb-3">Undiscovered ({hidden.length})</h3>
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {hidden.map((e) => (
              <div key={e.id} className="rounded-lg border border-noir-800/30 bg-noir-900/30 px-3 py-2.5 flex items-center gap-2">
                <div className="w-5 h-5 rounded bg-noir-800/50 flex items-center justify-center text-noir-600 text-[10px]">?</div>
                <span className="text-xs text-noir-600 font-mono">{e.id}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {found.length === 0 && (
        <div className="text-center py-12 text-noir-600 text-sm">
          No evidence discovered yet. Start investigating in Claude Code.
        </div>
      )}
    </div>
  );
}

function SuspectsTab({ suspects }: { suspects: BoardSuspect[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {suspects.map((s) => (
        <div
          key={s.name}
          className={cn(
            "rounded-lg border p-4 transition-colors",
            s.interviewed
              ? "border-purple-800/40 bg-purple-950/20"
              : "border-noir-800/30 bg-noir-900/30"
          )}
        >
          <div className="flex items-start justify-between">
            <div>
              <h4 className={cn("text-sm font-medium", s.interviewed ? "text-noir-100" : "text-noir-400")}>{s.name}</h4>
              <p className="text-xs text-noir-500 mt-0.5">{s.role}</p>
            </div>
            {s.interviewed ? (
              <span className="text-[9px] uppercase tracking-wider text-purple-400 bg-purple-950/50 px-2 py-0.5 rounded-full border border-purple-800/30">
                interviewed
              </span>
            ) : (
              <span className="text-[9px] uppercase tracking-wider text-noir-600 bg-noir-800/30 px-2 py-0.5 rounded-full border border-noir-800/20">
                not interviewed
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function LocationsTab({ locations }: { locations: BoardLocation[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {locations.map((l) => (
        <div
          key={l.name}
          className={cn(
            "rounded-lg border p-4 transition-colors",
            l.visited
              ? "border-teal-800/40 bg-teal-950/20"
              : "border-noir-800/30 bg-noir-900/30"
          )}
        >
          <div className="flex items-center justify-between">
            <h4 className={cn("text-sm font-medium", l.visited ? "text-noir-100" : "text-noir-400")}>{l.name}</h4>
            {l.visited ? (
              <span className="text-[9px] uppercase tracking-wider text-teal-400 bg-teal-950/50 px-2 py-0.5 rounded-full border border-teal-800/30">
                visited
              </span>
            ) : (
              <span className="text-[9px] uppercase tracking-wider text-noir-600 bg-noir-800/30 px-2 py-0.5 rounded-full border border-noir-800/20">
                not visited
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function NotesTab({ notes }: { notes: string[] }) {
  if (notes.length === 0) {
    return (
      <div className="text-center py-12 text-noir-600 text-sm">
        No investigation notes yet. Type "note: your thought" in Claude Code to add notes.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {notes.map((note, i) => (
        <div key={i} className="rounded-lg border border-noir-800/30 bg-noir-900/40 px-4 py-3 text-sm text-noir-300">
          <span className="text-noir-600 font-mono text-xs mr-2">#{i + 1}</span>
          {note}
        </div>
      ))}
    </div>
  );
}
