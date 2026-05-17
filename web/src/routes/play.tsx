import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getSession, streamChat, submitSolution } from "../lib/api";
import { cn } from "../lib/cn";
import EvidenceCard from "../components/evidence/evidence-card";
import type { Evidence, SessionState, ScoreBreakdown } from "@caseboard/types";

interface Message {
  role: "user" | "assistant";
  content: string;
  evidence?: Partial<Evidence>[];
}

interface Progress {
  evidenceFound: number;
  totalEvidence: number;
  suspectsInterviewed: number;
  totalSuspects: number;
  locationsVisited: number;
  totalLocations: number;
}

export default function Play() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<SessionState | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [foundEvidence, setFoundEvidence] = useState<Partial<Evidence>[]>([]);
  const [solveOpen, setSolveOpen] = useState(false);
  const [score, setScore] = useState<{ score: ScoreBreakdown; solution: unknown; iqChange: number } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!sessionId) return;
    getSession(sessionId).then((s) => {
      setSession(s);
      if (s.messages.length > 0) {
        setMessages(s.messages.map((m) => ({ role: m.role, content: m.content, evidence: m.evidence })));
        const allEvidence = s.messages.flatMap((m) => m.evidence || []);
        setFoundEvidence(allEvidence);
      }
    });
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = useCallback(async () => {
    if (!sessionId || !input.trim() || streaming) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setStreaming(true);

    let assistantContent = "";
    const newEvidence: Partial<Evidence>[] = [];

    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    for await (const event of streamChat(sessionId, userMsg)) {
      if (event.type === "text") {
        assistantContent += event.content || "";
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: assistantContent, evidence: newEvidence.length > 0 ? [...newEvidence] : undefined };
          return updated;
        });
      } else if (event.type === "evidence") {
        const ev = event.evidence as Partial<Evidence>;
        newEvidence.push(ev);
        setFoundEvidence((prev) => [...prev, ev]);
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: assistantContent, evidence: [...newEvidence] };
          return updated;
        });
      } else if (event.type === "progress") {
        setProgress(event as unknown as Progress);
      }
    }

    setStreaming(false);
    inputRef.current?.focus();
  }, [sessionId, input, streaming]);

  const handleSolve = async (culprit: string, motive: string, method: string) => {
    if (!sessionId) return;
    const result = await submitSolution(sessionId, { culprit, motive, method });
    setScore({ score: result.score, solution: result.solution, iqChange: result.iqChange });
    setSolveOpen(false);
  };

  if (!session) {
    return <div className="flex items-center justify-center h-screen text-noir-500 text-sm">Loading case...</div>;
  }

  return (
    <div className="h-screen flex flex-col bg-noir-950">
      {/* Top bar */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-noir-800 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/")} className="text-noir-500 hover:text-noir-300 transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <h1 className="font-serif text-sm font-semibold text-noir-200">Case File</h1>
        </div>
        <div className="flex items-center gap-3">
          {progress && (
            <div className="flex items-center gap-4 text-[10px] text-noir-500 mr-4">
              <span>Evidence: {progress.evidenceFound}/{progress.totalEvidence}</span>
              <span>Suspects: {progress.suspectsInterviewed}/{progress.totalSuspects}</span>
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className={cn("text-xs px-3 py-1.5 rounded border transition-colors", sidebarOpen ? "border-noir-600 text-noir-300" : "border-noir-800 text-noir-500 hover:text-noir-300")}>
            Evidence Board
          </button>
          <button onClick={() => setSolveOpen(true)} disabled={session.status !== "active"} className="text-xs px-4 py-1.5 rounded bg-amber-900/40 text-amber-300 hover:bg-amber-900/60 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            Submit Theory
          </button>
        </div>
      </header>

      {/* Main area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-20">
                <p className="text-noir-500 text-sm italic">Start investigating. Ask the case handler anything.</p>
                <p className="text-noir-600 text-xs mt-2">Try: "What happened here?" or "Show me the crime scene"</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[75%] rounded-lg px-4 py-3", msg.role === "user" ? "bg-noir-800 text-noir-100" : "bg-noir-900 border border-noir-800 text-noir-200")}>
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                  {msg.evidence && msg.evidence.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {msg.evidence.map((ev, j) => (
                        <EvidenceCard key={j} evidence={ev} />
                      ))}
                    </div>
                  )}
                  {msg.role === "assistant" && streaming && i === messages.length - 1 && (
                    <span className="inline-block w-1.5 h-4 bg-noir-400 animate-pulse ml-0.5 align-middle" />
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-noir-800 p-4">
            <div className="flex gap-3 max-w-3xl mx-auto">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Investigate..."
                rows={1}
                disabled={streaming || session.status !== "active"}
                className="flex-1 bg-noir-900 border border-noir-700 rounded-lg px-4 py-3 text-sm text-noir-100 placeholder-noir-600 resize-none focus:outline-none focus:border-noir-500 disabled:opacity-50"
              />
              <button onClick={send} disabled={streaming || !input.trim()} className="px-5 py-3 bg-noir-100 text-noir-950 rounded-lg text-sm font-medium hover:bg-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Evidence sidebar */}
        {sidebarOpen && (
          <aside className="w-80 border-l border-noir-800 flex flex-col overflow-hidden flex-shrink-0">
            <div className="px-4 py-3 border-b border-noir-800">
              <h3 className="text-xs font-semibold text-noir-300 uppercase tracking-wider">Evidence Board</h3>
              <p className="text-[10px] text-noir-600 mt-0.5">{foundEvidence.length} items collected</p>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {foundEvidence.length === 0 ? (
                <p className="text-xs text-noir-600 text-center py-8 italic">No evidence collected yet. Start investigating to uncover clues.</p>
              ) : (
                foundEvidence.map((ev, i) => (
                  <div key={i} className="border border-noir-800 rounded p-3 hover:border-noir-600 transition-colors cursor-pointer">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn("w-2 h-2 rounded-full", ev.type === "forensic" ? "bg-evidence-forensic" : ev.type === "testimony" ? "bg-evidence-testimony" : ev.type === "digital" ? "bg-evidence-digital" : ev.type === "physical" ? "bg-evidence-physical" : "bg-evidence-document")} />
                      <span className="text-[10px] text-noir-500 uppercase">{ev.type}</span>
                    </div>
                    <p className="text-xs text-noir-200 font-medium">{ev.title}</p>
                  </div>
                ))
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Solve Modal */}
      {solveOpen && <SolveModal onSubmit={handleSolve} onClose={() => setSolveOpen(false)} />}

      {/* Score Reveal */}
      {score && <ScoreReveal score={score.score} iqChange={score.iqChange} onClose={() => { setScore(null); navigate("/"); }} />}
    </div>
  );
}

function SolveModal({ onSubmit, onClose }: { onSubmit: (culprit: string, motive: string, method: string) => void; onClose: () => void }) {
  const [culprit, setCulprit] = useState("");
  const [motive, setMotive] = useState("");
  const [method, setMethod] = useState("");

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-noir-900 border border-noir-700 rounded-xl max-w-lg w-full p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-serif text-xl text-noir-100 mb-1">Submit Your Theory</h2>
        <p className="text-xs text-noir-500 mb-6">You can only submit once. Make it count.</p>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-noir-400 block mb-1.5">Who did it?</label>
            <input value={culprit} onChange={(e) => setCulprit(e.target.value)} placeholder="Name of the culprit" className="w-full bg-noir-800 border border-noir-700 rounded px-3 py-2 text-sm text-noir-100 placeholder-noir-600 focus:outline-none focus:border-noir-500" />
          </div>
          <div>
            <label className="text-xs text-noir-400 block mb-1.5">Why? (Motive)</label>
            <textarea value={motive} onChange={(e) => setMotive(e.target.value)} placeholder="What drove them to do it?" rows={3} className="w-full bg-noir-800 border border-noir-700 rounded px-3 py-2 text-sm text-noir-100 placeholder-noir-600 resize-none focus:outline-none focus:border-noir-500" />
          </div>
          <div>
            <label className="text-xs text-noir-400 block mb-1.5">How? (Method)</label>
            <textarea value={method} onChange={(e) => setMethod(e.target.value)} placeholder="How did they do it?" rows={3} className="w-full bg-noir-800 border border-noir-700 rounded px-3 py-2 text-sm text-noir-100 placeholder-noir-600 resize-none focus:outline-none focus:border-noir-500" />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="text-xs px-4 py-2 text-noir-400 hover:text-noir-200">Cancel</button>
          <button onClick={() => onSubmit(culprit, motive, method)} disabled={!culprit.trim()} className="text-xs px-5 py-2 bg-amber-900/50 text-amber-300 rounded hover:bg-amber-900/70 disabled:opacity-30">
            Lock In Answer
          </button>
        </div>
      </div>
    </div>
  );
}

function ScoreReveal({ score, iqChange, onClose }: { score: ScoreBreakdown; iqChange: number; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-noir-900 border border-noir-700 rounded-xl max-w-md w-full p-8 text-center">
        <h2 className="font-serif text-2xl text-noir-100 mb-2">Case Closed</h2>
        <div className="text-5xl font-serif font-bold text-amber-400 my-6">{score.total}</div>
        <p className="text-xs text-noir-500 mb-6">points earned</p>

        <div className="space-y-2 text-left mb-6">
          <ScoreLine label="Correct Culprit" value={score.culprit} max={500} />
          <ScoreLine label="Motive" value={score.motive} max={200} />
          <ScoreLine label="Method" value={score.method} max={200} />
          <ScoreLine label="Efficiency" value={score.efficiency} max={300} />
          <ScoreLine label="Time Bonus" value={score.timeBonus} max={200} />
          <ScoreLine label="Evidence Found" value={score.evidenceBonus} max={200} />
          {score.hintPenalty < 0 && <ScoreLine label="Hint Penalty" value={score.hintPenalty} max={0} negative />}
        </div>

        <div className={cn("text-sm font-medium mb-6", iqChange >= 0 ? "text-emerald-400" : "text-red-400")}>
          Detective IQ {iqChange >= 0 ? "+" : ""}{iqChange}
        </div>

        <button onClick={onClose} className="px-6 py-2.5 bg-noir-100 text-noir-950 rounded text-sm font-medium hover:bg-white">
          Back to Cases
        </button>
      </div>
    </div>
  );
}

function ScoreLine({ label, value, max, negative }: { label: string; value: number; max: number; negative?: boolean }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-[11px] text-noir-400 w-28 flex-shrink-0">{label}</span>
      {!negative && (
        <div className="flex-1 h-1.5 bg-noir-800 rounded-full overflow-hidden">
          <div className="h-full bg-amber-500/60 rounded-full" style={{ width: `${pct}%` }} />
        </div>
      )}
      <span className={cn("text-xs font-mono w-12 text-right", negative ? "text-red-400" : value > 0 ? "text-noir-200" : "text-noir-600")}>
        {value > 0 ? "+" : ""}{value}
      </span>
    </div>
  );
}
