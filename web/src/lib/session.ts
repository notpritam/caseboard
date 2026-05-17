const KEY = "caseboard_sessions";

type SessionMap = Record<string, string>;

function load(): SessionMap {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveSessionId(caseId: string, sessionId: string): void {
  const map = load();
  map[caseId] = sessionId;
  localStorage.setItem(KEY, JSON.stringify(map));
}

export function getSessionId(caseId: string): string | null {
  return load()[caseId] || null;
}

export function clearSession(caseId: string): void {
  const map = load();
  delete map[caseId];
  localStorage.setItem(KEY, JSON.stringify(map));
}
