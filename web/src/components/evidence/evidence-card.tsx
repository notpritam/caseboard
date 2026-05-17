import { useState } from "react";
import { cn } from "../../lib/cn";
import type { Evidence, DisplayAs } from "@caseboard/types";

const TYPE_STYLES: Record<string, { bg: string; border: string; accent: string; label: string }> = {
  forensic: { bg: "bg-teal-950/40", border: "border-teal-800/50", accent: "text-teal-400", label: "Forensic Report" },
  document: { bg: "bg-amber-950/30", border: "border-amber-800/40", accent: "text-amber-400", label: "Document" },
  testimony: { bg: "bg-purple-950/30", border: "border-purple-800/40", accent: "text-purple-400", label: "Testimony" },
  physical: { bg: "bg-orange-950/30", border: "border-orange-800/40", accent: "text-orange-400", label: "Physical Evidence" },
  digital: { bg: "bg-blue-950/30", border: "border-blue-800/40", accent: "text-blue-400", label: "Digital Record" },
  photo: { bg: "bg-pink-950/30", border: "border-pink-800/40", accent: "text-pink-400", label: "Photo" },
};

export default function EvidenceCard({ evidence }: { evidence: Partial<Evidence> }) {
  const [expanded, setExpanded] = useState(false);
  const style = TYPE_STYLES[evidence.type || "document"] || TYPE_STYLES.document;

  return (
    <div
      className={cn("rounded-lg border overflow-hidden cursor-pointer transition-all", style.bg, style.border, expanded ? "ring-1 ring-noir-600" : "")}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Header */}
      <div className="px-3 py-2 flex items-center gap-2">
        <TypeIcon type={evidence.type || "document"} />
        <div className="flex-1 min-w-0">
          <span className={cn("text-[9px] uppercase tracking-wider", style.accent)}>{style.label}</span>
          <p className="text-xs font-medium text-noir-100 truncate">{evidence.title}</p>
        </div>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cn("text-noir-500 transition-transform flex-shrink-0", expanded && "rotate-180")}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>

      {/* Content */}
      {expanded && (
        <div className="px-3 pb-3 border-t border-noir-800/50">
          <ContentRenderer displayAs={evidence.displayAs || "note"} content={evidence.content || ""} />
        </div>
      )}
    </div>
  );
}

function ContentRenderer({ displayAs, content }: { displayAs: DisplayAs; content: string }) {
  switch (displayAs) {
    case "report":
      return (
        <div className="mt-2 font-mono text-[11px] text-noir-300 leading-relaxed whitespace-pre-wrap bg-noir-900/50 rounded p-3 border border-noir-800/30">
          {content}
        </div>
      );
    case "transcript":
      return (
        <div className="mt-2 space-y-1.5">
          {content.split("\n").map((line, i) => {
            const isQ = line.startsWith("Q:");
            const isA = line.startsWith("A:");
            return (
              <p key={i} className={cn("text-[11px] leading-relaxed", isQ ? "text-noir-400 font-medium" : isA ? "text-noir-200 pl-3 border-l-2 border-noir-700" : "text-noir-300")}>
                {line}
              </p>
            );
          })}
        </div>
      );
    case "record":
      return (
        <div className="mt-2 font-mono text-[11px] text-noir-300 leading-relaxed whitespace-pre-wrap bg-noir-950/50 rounded p-3 border border-noir-800/30">
          {content}
        </div>
      );
    case "map":
      return (
        <div className="mt-2 text-[11px] text-noir-300 leading-relaxed whitespace-pre-wrap bg-noir-950/80 rounded p-3 border border-dashed border-noir-700 font-mono">
          {content}
        </div>
      );
    default:
      return (
        <div className="mt-2 text-[11px] text-noir-300 leading-relaxed whitespace-pre-wrap">
          {content}
        </div>
      );
  }
}

function TypeIcon({ type }: { type: string }) {
  const cls = "w-5 h-5 flex-shrink-0";
  switch (type) {
    case "forensic":
      return <svg className={cn(cls, "text-teal-500")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 2L7.5 4H4.5A1.5 1.5 0 003 5.5v13A1.5 1.5 0 004.5 20h15a1.5 1.5 0 001.5-1.5v-13A1.5 1.5 0 0019.5 4H16.5L15 2H9z" /><circle cx="12" cy="12" r="4" /></svg>;
    case "testimony":
      return <svg className={cn(cls, "text-purple-500")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>;
    case "digital":
      return <svg className={cn(cls, "text-blue-500")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></svg>;
    case "physical":
      return <svg className={cn(cls, "text-orange-500")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" /></svg>;
    default:
      return <svg className={cn(cls, "text-amber-500")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" /></svg>;
  }
}
