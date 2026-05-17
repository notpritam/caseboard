import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const PORT = Number(process.env.PORT) || 3001;
export const CASES_DIR = path.resolve(__dirname, "../data/cases");
export const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "";
