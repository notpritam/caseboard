import { Hono } from "hono";
import { readFileSync, writeFileSync, existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getCase } from "../cases.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CASES_DIR = path.resolve(__dirname, "../../../cases");

interface PlaythroughState {
  caseId: string;
  caseSlug: string;
  startedAt: string;
  status: "active" | "solved" | "gave-up";
  mode: string;
  currentSuspect: string | null;
  evidenceFound: string[];
  suspectsInterviewed: string[];
  locationsVisited: string[];
  hintsUsed: number;
  actionCount: number;
  notes: string[];
}

interface BoardData {
  playthrough: PlaythroughState;
  caseTitle: string;
  suspects: { name: string; role: string; interviewed: boolean }[];
  evidence: { id: string; type: string; title: string; found: boolean; content?: string; displayAs?: string }[];
  locations: { name: string; visited: boolean }[];
}

function getPlaythroughPath(slug: string): string {
  return path.join(CASES_DIR, slug, "playthrough.json");
}

const boardRoutes = new Hono();

boardRoutes.get("/:slug", (c) => {
  const slug = c.req.param("slug");
  const ptPath = getPlaythroughPath(slug);

  if (!existsSync(ptPath)) {
    return c.json({ error: "No active playthrough for this case" }, 404);
  }

  const playthrough: PlaythroughState = JSON.parse(readFileSync(ptPath, "utf-8"));
  const caseFile = getCase(playthrough.caseId);

  if (!caseFile) {
    return c.json({ error: "Case not found" }, 404);
  }

  const board: BoardData = {
    playthrough,
    caseTitle: caseFile.title,
    suspects: caseFile.suspects.map((s) => ({
      name: s.name,
      role: s.role,
      interviewed: playthrough.suspectsInterviewed.includes(s.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")),
    })),
    evidence: caseFile.evidence.map((e) => {
      const found = playthrough.evidenceFound.includes(e.id);
      return {
        id: e.id,
        type: e.type,
        title: found ? e.title : "???",
        found,
        content: found ? e.content : undefined,
        displayAs: found ? e.displayAs : undefined,
      };
    }),
    locations: caseFile.locations.map((l) => ({
      name: l.name,
      visited: playthrough.locationsVisited.includes(l.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")),
    })),
  };

  return c.json(board);
});

boardRoutes.post("/:slug", async (c) => {
  const slug = c.req.param("slug");
  const ptPath = getPlaythroughPath(slug);

  const body = await c.req.json<PlaythroughState>();
  writeFileSync(ptPath, JSON.stringify(body, null, 2));

  return c.json({ ok: true });
});

export default boardRoutes;
