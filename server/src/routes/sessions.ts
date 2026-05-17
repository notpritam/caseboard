import { Hono } from "hono";
import { createSession, getSession } from "../session.js";
import { getCase } from "../cases.js";

const sessionRoutes = new Hono();

sessionRoutes.post("/", async (c) => {
  const body = await c.req.json<{ caseId: string }>();
  const caseFile = getCase(body.caseId);
  if (!caseFile) return c.json({ error: "Case not found" }, 404);

  const session = createSession(body.caseId);
  return c.json(session, 201);
});

sessionRoutes.get("/:id", (c) => {
  const session = getSession(c.req.param("id"));
  if (!session) return c.json({ error: "Session not found" }, 404);
  return c.json(session);
});

export default sessionRoutes;
