import { Hono } from "hono";
import { stream } from "hono/streaming";
import { getSession, addMessage, addEvidence, addSuspect, addLocation } from "../session.js";
import { getCase } from "../cases.js";
import { streamChat } from "../claude.js";
import { buildSystemPrompt, caseHandlerTools } from "../prompts/case-handler.js";
import type { Evidence, ChatMessage } from "../../../types/index.js";

const chatRoutes = new Hono();

chatRoutes.post("/:sessionId", async (c) => {
  const session = getSession(c.req.param("sessionId"));
  if (!session) return c.json({ error: "Session not found" }, 404);
  if (session.status !== "active") return c.json({ error: "Session is not active" }, 400);

  const caseFile = getCase(session.caseId);
  if (!caseFile) return c.json({ error: "Case not found" }, 404);

  const body = await c.req.json<{ message: string }>();
  const userMessage = body.message;

  addMessage(session.id, { role: "user", content: userMessage, timestamp: Date.now() });

  const systemPrompt = buildSystemPrompt(caseFile, session);

  const messages = session.messages.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  c.header("Content-Type", "text/event-stream");
  c.header("Cache-Control", "no-cache");
  c.header("Connection", "keep-alive");

  return stream(c, async (s) => {
    const revealedEvidence: Evidence[] = [];

    try {
      const fullText = await streamChat(systemPrompt, messages, caseHandlerTools, {
        onText: (text) => {
          s.write(`data: ${JSON.stringify({ type: "text", content: text })}\n\n`);
        },
        onToolUse: (name, input) => {
          if (name === "reveal_evidence") {
            const evidenceId = input.evidence_id as string;
            addEvidence(session.id, evidenceId);

            const evidenceData = caseFile.evidence.find((e) => e.id === evidenceId);
            const card: Partial<Evidence> = {
              id: evidenceId,
              type: (input.type as Evidence["type"]) || evidenceData?.type || "document",
              title: (input.title as string) || evidenceData?.title || "",
              content: (input.content as string) || evidenceData?.content || "",
              displayAs: (input.display_as as Evidence["displayAs"]) || evidenceData?.displayAs || "report",
            };

            revealedEvidence.push(card as Evidence);
            s.write(`data: ${JSON.stringify({ type: "evidence", evidence: card })}\n\n`);
          }
          if (name === "mark_suspect_interviewed") {
            addSuspect(session.id, input.suspect_name as string);
          }
          if (name === "mark_location_visited") {
            addLocation(session.id, input.location_name as string);
          }
        },
        onDone: () => {
          const updatedSession = getSession(session.id)!;
          s.write(`data: ${JSON.stringify({
            type: "progress",
            evidenceFound: updatedSession.evidenceFound.length,
            totalEvidence: caseFile.evidence.filter((e) => !e.redHerring).length,
            suspectsInterviewed: updatedSession.suspectsInterviewed.length,
            totalSuspects: caseFile.suspects.length,
            locationsVisited: updatedSession.locationsVisited.length,
            totalLocations: caseFile.locations.length,
          })}\n\n`);
          s.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
        },
      });

      addMessage(session.id, {
        role: "assistant",
        content: fullText,
        evidence: revealedEvidence.length > 0 ? revealedEvidence : undefined,
        timestamp: Date.now(),
      });
    } catch (err) {
      console.error("Chat error:", err);
      s.write(`data: ${JSON.stringify({ type: "error", message: String(err) })}\n\n`);
    }
  });
});

export default chatRoutes;
