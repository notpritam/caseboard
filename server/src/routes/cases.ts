import { Hono } from "hono";
import { getAllPreviews, getCase } from "../cases.js";

const caseRoutes = new Hono();

caseRoutes.get("/", (c) => {
  return c.json(getAllPreviews());
});

caseRoutes.get("/:id", (c) => {
  const caseFile = getCase(c.req.param("id"));
  if (!caseFile) return c.json({ error: "Case not found" }, 404);

  const sanitized = {
    id: caseFile.id,
    title: caseFile.title,
    type: caseFile.type,
    difficulty: caseFile.difficulty,
    estimatedTime: caseFile.estimatedTime,
    setting: caseFile.setting,
    narrative: { opening: caseFile.narrative.opening },
    suspects: caseFile.suspects.map((s) => ({
      name: s.name,
      role: s.role,
      description: s.description,
      appearance: s.appearance,
      alibi: s.alibi,
    })),
    locations: caseFile.locations.map((l) => ({
      name: l.name,
      description: l.description,
      atmosphere: l.atmosphere,
    })),
  };

  return c.json(sanitized);
});

export default caseRoutes;
