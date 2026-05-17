import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.env") });
import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import { PORT } from "./config.js";
import { loadCases } from "./cases.js";
import caseRoutes from "./routes/cases.js";
import sessionRoutes from "./routes/sessions.js";
import chatRoutes from "./routes/chat.js";
import solveRoutes from "./routes/solve.js";
import boardRoutes from "./routes/board.js";

const app = new Hono();

app.use("*", cors());

app.get("/health", (c) => c.json({ ok: true, version: "0.1.0" }));

app.route("/cases", caseRoutes);
app.route("/sessions", sessionRoutes);
app.route("/chat", chatRoutes);
app.route("/sessions", solveRoutes);
app.route("/board", boardRoutes);

async function main() {
  await loadCases();
  serve({ fetch: app.fetch, port: PORT }, () => {
    console.log(`Caseboard server running on http://localhost:${PORT}`);
  });
}

main();
