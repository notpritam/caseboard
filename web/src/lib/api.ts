import type { CasePreview, SessionState, SolveRequest, SolveResponse } from "@caseboard/types";

const BASE = "/api";

export async function getCases(): Promise<CasePreview[]> {
  const res = await fetch(`${BASE}/cases`);
  if (!res.ok) throw new Error("Failed to fetch cases");
  return res.json();
}

export async function getCase(id: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${BASE}/cases/${id}`);
  if (!res.ok) throw new Error("Case not found");
  return res.json();
}

export async function createSession(caseId: string): Promise<SessionState> {
  const res = await fetch(`${BASE}/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ caseId }),
  });
  if (!res.ok) throw new Error("Failed to create session");
  return res.json();
}

export async function getSession(id: string): Promise<SessionState> {
  const res = await fetch(`${BASE}/sessions/${id}`);
  if (!res.ok) throw new Error("Session not found");
  return res.json();
}

export async function submitSolution(sessionId: string, solution: SolveRequest): Promise<SolveResponse> {
  const res = await fetch(`${BASE}/sessions/${sessionId}/solve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(solution),
  });
  if (!res.ok) throw new Error("Failed to submit solution");
  return res.json();
}

export async function giveUp(sessionId: string): Promise<{ solution: unknown; evidenceMissed: unknown[]; iqChange: number }> {
  const res = await fetch(`${BASE}/sessions/${sessionId}/give-up`, { method: "POST" });
  if (!res.ok) throw new Error("Failed");
  return res.json();
}

export interface StreamEvent {
  type: "text" | "evidence" | "progress" | "done" | "error";
  content?: string;
  evidence?: Record<string, unknown>;
  message?: string;
  [key: string]: unknown;
}

export async function* streamChat(sessionId: string, message: string): AsyncGenerator<StreamEvent> {
  const res = await fetch(`${BASE}/chat/${sessionId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  if (!res.ok || !res.body) {
    yield { type: "error", message: "Failed to connect" };
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          const event: StreamEvent = JSON.parse(line.slice(6));
          yield event;
        } catch {}
      }
    }
  }
}
