export type CaseType = "crime" | "time-traveler" | "conspiracy" | "missing" | "heist" | "historical";
export type Difficulty = 1 | 2 | 3 | 4 | 5;
export type EvidenceType = "document" | "forensic" | "testimony" | "physical" | "digital" | "photo";
export type DisplayAs = "report" | "photo" | "transcript" | "record" | "map" | "note" | "timeline";

export interface CaseSetting {
  location: string;
  timePeriod: string;
  atmosphere: string;
}

export interface CaseSolution {
  culprit: string;
  motive: string;
  method: string;
  timeline: TimelineEvent[];
  keyEvidence: string[];
}

export interface TimelineEvent {
  time: string;
  event: string;
  actor: string;
  hidden?: boolean;
}

export interface Suspect {
  name: string;
  role: string;
  description: string;
  appearance: string;
  alibi: string;
  alibiTruth: string;
  motive: string | null;
  secrets: string[];
  personality: string;
  tellSigns: string[];
}

export interface Evidence {
  id: string;
  type: EvidenceType;
  title: string;
  content: string;
  displayAs: DisplayAs;
  discoveredBy: string;
  significance: string;
  redHerring: boolean;
  connectedTo: string[];
}

export interface Location {
  name: string;
  description: string;
  availableEvidence: string[];
  atmosphere: string;
}

export interface RedHerring {
  description: string;
  whyMisleading: string;
  actualExplanation: string;
}

export interface Hint {
  trigger: string;
  content: string;
  costPoints: number;
}

export interface CaseNarrative {
  opening: string;
  aiPersonality: string;
  revealScript: string;
}

export interface CaseFile {
  id: string;
  title: string;
  type: CaseType;
  difficulty: Difficulty;
  estimatedTime: string;
  setting: CaseSetting;
  solution: CaseSolution;
  suspects: Suspect[];
  evidence: Evidence[];
  locations: Location[];
  redHerrings: RedHerring[];
  hints: Hint[];
  narrative: CaseNarrative;
}

export interface CasePreview {
  id: string;
  title: string;
  type: CaseType;
  difficulty: Difficulty;
  estimatedTime: string;
  setting: CaseSetting;
  narrative: { opening: string };
  suspectCount: number;
  locationCount: number;
}

export interface SessionState {
  id: string;
  caseId: string;
  evidenceFound: string[];
  suspectsInterviewed: string[];
  locationsVisited: string[];
  hintsUsed: number;
  messageCount: number;
  startedAt: number;
  status: "active" | "solved" | "gave-up";
  messages: ChatMessage[];
  score?: ScoreBreakdown;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  evidence?: Evidence[];
  timestamp: number;
}

export interface ScoreBreakdown {
  total: number;
  culprit: number;
  motive: number;
  method: number;
  efficiency: number;
  timeBonus: number;
  hintPenalty: number;
  evidenceBonus: number;
}

export interface SolveRequest {
  culprit: string;
  motive: string;
  method: string;
}

export interface SolveResponse {
  score: ScoreBreakdown;
  solution: CaseSolution;
  evidenceMissed: Evidence[];
  iqChange: number;
}

export interface PlayerProfile {
  id: string;
  name: string;
  iq: number;
  tier: string;
  casesSolved: number;
  accuracy: number;
  avgEfficiency: number;
  streak: number;
  longestStreak: number;
  specialization: CaseType | null;
}
