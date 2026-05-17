import crypto from "crypto";
import type { SessionState, ChatMessage, Evidence } from "../../types/index.js";

const sessions = new Map<string, SessionState>();

export function createSession(caseId: string): SessionState {
  const session: SessionState = {
    id: crypto.randomUUID(),
    caseId,
    evidenceFound: [],
    suspectsInterviewed: [],
    locationsVisited: [],
    hintsUsed: 0,
    messageCount: 0,
    startedAt: Date.now(),
    status: "active",
    messages: [],
  };
  sessions.set(session.id, session);
  return session;
}

export function getSession(id: string): SessionState | undefined {
  return sessions.get(id);
}

export function addMessage(id: string, msg: ChatMessage): void {
  const session = sessions.get(id);
  if (!session) return;
  session.messages.push(msg);
  session.messageCount++;
}

export function addEvidence(id: string, evidenceId: string): void {
  const session = sessions.get(id);
  if (!session || session.evidenceFound.includes(evidenceId)) return;
  session.evidenceFound.push(evidenceId);
}

export function addSuspect(id: string, name: string): void {
  const session = sessions.get(id);
  if (!session || session.suspectsInterviewed.includes(name)) return;
  session.suspectsInterviewed.push(name);
}

export function addLocation(id: string, name: string): void {
  const session = sessions.get(id);
  if (!session || session.locationsVisited.includes(name)) return;
  session.locationsVisited.push(name);
}

export function useHint(id: string): void {
  const session = sessions.get(id);
  if (!session) return;
  session.hintsUsed++;
}

export function markSolved(id: string): void {
  const session = sessions.get(id);
  if (!session) return;
  session.status = "solved";
}

export function markGaveUp(id: string): void {
  const session = sessions.get(id);
  if (!session) return;
  session.status = "gave-up";
}
