import fs from "fs/promises";
import path from "path";
import { CASES_DIR } from "./config.js";
import type { CaseFile, CasePreview } from "../../types/index.js";

const caseStore = new Map<string, CaseFile>();

export async function loadCases(): Promise<void> {
  try {
    const files = await fs.readdir(CASES_DIR);
    for (const file of files) {
      if (!file.endsWith(".json")) continue;
      const raw = await fs.readFile(path.join(CASES_DIR, file), "utf-8");
      const caseFile: CaseFile = JSON.parse(raw);
      caseStore.set(caseFile.id, caseFile);
    }
    console.log(`Loaded ${caseStore.size} cases`);
  } catch {
    console.log("No cases directory found, starting empty");
  }
}

export function getCase(id: string): CaseFile | undefined {
  return caseStore.get(id);
}

export function getAllPreviews(): CasePreview[] {
  return Array.from(caseStore.values()).map((c) => ({
    id: c.id,
    title: c.title,
    type: c.type,
    difficulty: c.difficulty,
    estimatedTime: c.estimatedTime,
    setting: c.setting,
    narrative: { opening: c.narrative.opening },
    suspectCount: c.suspects.length,
    locationCount: c.locations.length,
  }));
}

export function addCase(caseFile: CaseFile): void {
  caseStore.set(caseFile.id, caseFile);
}
