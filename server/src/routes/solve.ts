import { Hono } from "hono";
import { getSession, markSolved, markGaveUp } from "../session.js";
import { getCase } from "../cases.js";
import type { ScoreBreakdown, SolveRequest, SolveResponse } from "../../../types/index.js";

const solveRoutes = new Hono();

solveRoutes.post("/:sessionId/solve", async (c) => {
  const session = getSession(c.req.param("sessionId"));
  if (!session) return c.json({ error: "Session not found" }, 404);
  if (session.status !== "active") return c.json({ error: "Already solved or given up" }, 400);

  const caseFile = getCase(session.caseId);
  if (!caseFile) return c.json({ error: "Case not found" }, 404);

  const body = await c.req.json<SolveRequest>();
  const solution = caseFile.solution;

  const culpritCorrect = body.culprit.toLowerCase().trim() === solution.culprit.toLowerCase().trim();
  const motiveScore = scoreSimilarity(body.motive, solution.motive);
  const methodScore = scoreSimilarity(body.method, solution.method);

  const totalEvidence = caseFile.evidence.filter((e) => !e.redHerring).length;
  const evidenceRatio = totalEvidence > 0 ? session.evidenceFound.length / totalEvidence : 0;

  const elapsedMinutes = (Date.now() - session.startedAt) / 60000;
  const estimatedMinutes = parseEstimatedTime(caseFile.estimatedTime);
  const timeRatio = estimatedMinutes > 0 ? Math.max(0, 1 - (elapsedMinutes / (estimatedMinutes * 2))) : 0;

  const questionEfficiency = Math.max(0, 300 - session.messageCount * 10);

  const score: ScoreBreakdown = {
    culprit: culpritCorrect ? 500 : 0,
    motive: Math.round(motiveScore * 200),
    method: Math.round(methodScore * 200),
    efficiency: Math.min(300, questionEfficiency),
    timeBonus: Math.round(timeRatio * 200),
    hintPenalty: session.hintsUsed * -50,
    evidenceBonus: Math.round(evidenceRatio * 25 * totalEvidence),
    total: 0,
  };
  score.total = Math.max(0, score.culprit + score.motive + score.method + score.efficiency + score.timeBonus + score.hintPenalty + score.evidenceBonus);

  markSolved(session.id);

  const iqChange = calculateIqChange(score.total, caseFile.difficulty, culpritCorrect);

  const evidenceMissed = caseFile.evidence.filter(
    (e) => !e.redHerring && !session.evidenceFound.includes(e.id)
  );

  const response: SolveResponse = {
    score,
    solution: caseFile.solution,
    evidenceMissed,
    iqChange,
  };

  return c.json(response);
});

solveRoutes.post("/:sessionId/give-up", (c) => {
  const session = getSession(c.req.param("sessionId"));
  if (!session) return c.json({ error: "Session not found" }, 404);

  const caseFile = getCase(session.caseId);
  if (!caseFile) return c.json({ error: "Case not found" }, 404);

  markGaveUp(session.id);

  return c.json({
    solution: caseFile.solution,
    evidenceMissed: caseFile.evidence.filter(
      (e) => !e.redHerring && !session.evidenceFound.includes(e.id)
    ),
    iqChange: -Math.round(caseFile.difficulty * 15),
  });
});

function scoreSimilarity(playerAnswer: string, correct: string): number {
  const pWords = new Set(playerAnswer.toLowerCase().split(/\s+/));
  const cWords = new Set(correct.toLowerCase().split(/\s+/));
  let matches = 0;
  for (const w of cWords) {
    if (w.length > 3 && pWords.has(w)) matches++;
  }
  const significantWords = Array.from(cWords).filter((w) => w.length > 3).length;
  return significantWords > 0 ? Math.min(1, matches / (significantWords * 0.5)) : 0;
}

function parseEstimatedTime(est: string): number {
  if (est.includes("hr")) return parseInt(est) * 60;
  if (est.includes("min")) return parseInt(est);
  return 30;
}

function calculateIqChange(score: number, difficulty: number, correct: boolean): number {
  if (!correct) return -Math.round(difficulty * 10);
  const base = Math.round((score / 1400) * 100);
  return Math.round(base * (1 + (difficulty - 1) * 0.25));
}

export default solveRoutes;
