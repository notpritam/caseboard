import { readFileSync, readdirSync, writeFileSync, existsSync, statSync } from "fs";
import { join, basename } from "path";
import type {
  CaseFile,
  CaseType,
  Difficulty,
  Suspect,
  Evidence,
  Location,
  EvidenceType,
  DisplayAs,
  TimelineEvent,
  RedHerring,
  Hint,
} from "../types/index.js";

const CASE_TYPES = ["crime", "heist", "missing", "conspiracy", "time-traveler", "historical"] as const;
const EVIDENCE_TYPES = ["document", "forensic", "testimony", "physical", "digital", "photo"] as const;
const DISPLAY_TYPES = ["report", "photo", "transcript", "record", "map", "note", "timeline"] as const;

function readMd(path: string): string {
  return readFileSync(path, "utf-8");
}

function stripFrontmatter(content: string): string {
  const match = content.match(/^---\n[\s\S]*?\n---\n([\s\S]*)$/);
  return match ? match[1].trim() : content.trim();
}

function extractSection(content: string, heading: string): string {
  const lines = content.split("\n");
  const escaped = escapeRegex(heading);
  const headingPattern = new RegExp(`^(#{2,})\\s+${escaped}\\s*$`);

  let startIdx = -1;
  let level = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(headingPattern);
    if (m) {
      startIdx = i + 1;
      level = m[1].length;
      break;
    }
  }
  if (startIdx < 0) return "";

  let endIdx = lines.length;
  for (let i = startIdx; i < lines.length; i++) {
    const hMatch = lines[i].match(/^(#{2,})\s/);
    if (hMatch && hMatch[1].length <= level) {
      endIdx = i;
      break;
    }
  }

  return lines.slice(startIdx, endIdx).join("\n").trim();
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractField(content: string, field: string): string {
  const pattern = new RegExp(`^-\\s*\\*\\*${escapeRegex(field)}\\*\\*:\\s*(.+)$`, "m");
  const match = content.match(pattern);
  return match ? match[1].trim() : "";
}

function extractAfterColon(line: string): string {
  const idx = line.indexOf(":");
  return idx >= 0 ? line.slice(idx + 1).trim() : line.trim();
}

function countStars(s: string): Difficulty {
  const count = (s.match(/★/g) || []).length;
  return Math.max(1, Math.min(5, count)) as Difficulty;
}

function parseTable(section: string): Record<string, string>[] {
  const lines = section.split("\n").filter((l) => l.trim().startsWith("|"));
  if (lines.length < 3) return [];

  const headers = lines[0]
    .split("|")
    .map((h) => h.trim())
    .filter(Boolean);
  const rows: Record<string, string>[] = [];

  for (let i = 2; i < lines.length; i++) {
    const cells = lines[i]
      .split("|")
      .map((c) => c.trim())
      .filter(Boolean);
    if (cells.every((c) => !c)) continue;
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h.toLowerCase().replace(/[^a-z0-9]/g, "_")] = cells[idx] || "";
    });
    rows.push(row);
  }
  return rows;
}

function parseCaseMd(content: string): {
  title: string;
  type: CaseType;
  difficulty: Difficulty;
  estimatedTime: string;
  setting: { location: string; timePeriod: string; atmosphere: string };
  solution: {
    culprit: string;
    motive: string;
    method: string;
    timeline: TimelineEvent[];
    keyEvidence: string[];
  };
  narrative: { opening: string; aiPersonality: string; revealScript: string };
  redHerrings: RedHerring[];
  hints: Hint[];
} {
  const body = stripFrontmatter(content);

  const titleMatch = body.match(/^# Case:\s*(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : "Untitled Case";

  const typeStr = extractField(body, "Type").toLowerCase();
  const type = (CASE_TYPES.includes(typeStr as CaseType) ? typeStr : "crime") as CaseType;

  const diffStr = extractField(body, "Difficulty");
  const difficulty = countStars(diffStr);

  const estimatedTime = extractField(body, "Estimated Time") || "1hr";

  const settingStr = extractField(body, "Setting");
  const atmosphereStr = extractField(body, "Atmosphere");
  const settingParts = settingStr.split(",").map((s) => s.trim());
  const setting = {
    location: settingParts[0] || "",
    timePeriod: settingParts.slice(1).join(", ") || "",
    atmosphere: atmosphereStr,
  };

  const culprit = extractField(body, "Culprit");
  const motiveSection = extractSection(body, "Why (Motive)");
  const methodSection = extractSection(body, "How (Method)");

  const whenSection = extractSection(body, "When (Timeline)");
  const timelineRows = parseTable(whenSection);
  const timeline: TimelineEvent[] = timelineRows
    .filter((r) => r.time || r.event)
    .map((r) => ({
      time: r.time || "",
      event: r.event || "",
      actor: r.actor || "",
      hidden: false,
    }));

  const proofSection = extractSection(body, "Solution Proof Chain");
  const keyEvidence: string[] = [];
  for (const line of proofSection.split("\n")) {
    const match = line.match(/^\d+\.\s*(\S+)/);
    if (match) keyEvidence.push(match[1]);
  }

  const hookSection = extractSection(body, "The Hook (What the Player Sees)");
  const aiSection = extractSection(body, "AI Case Handler Personality");
  const revealSection = extractSection(body, "Reveal Script");

  const rhSection = extractSection(body, "Red Herrings");
  const rhRows = parseTable(rhSection);
  const redHerrings: RedHerring[] = rhRows
    .filter((r) => r.suspect_clue)
    .map((r) => ({
      description: r.suspect_clue || "",
      whyMisleading: r.what_player_thinks || "",
      actualExplanation: r.actual_explanation || "",
    }));

  const hintsSection = extractSection(body, "Hints");
  let hints: Hint[] = [];
  if (hintsSection) {
    for (const line of hintsSection.split("\n")) {
      const m = line.match(/^\d+\.\s*(.+)/);
      if (m) hints.push({ trigger: "request", content: m[1], costPoints: 50 });
    }
  }
  if (hints.length === 0) {
    hints = [
      { trigger: "stuck", content: "Look carefully at the timeline — who had the opportunity?", costPoints: 50 },
      { trigger: "stuck", content: "Cross-reference the alibis with the physical evidence.", costPoints: 50 },
      { trigger: "stuck", content: "The motive connects to a secret one suspect is hiding.", costPoints: 50 },
    ];
  }

  return {
    title,
    type,
    difficulty,
    estimatedTime,
    setting,
    solution: { culprit, motive: motiveSection, method: methodSection, timeline, keyEvidence },
    narrative: { opening: hookSection, aiPersonality: aiSection, revealScript: revealSection },
    redHerrings,
    hints,
  };
}

function parseSuspect(content: string): Suspect {
  const body = stripFrontmatter(content);

  const nameMatch = body.match(/^# (.+)$/m);
  const name = nameMatch ? nameMatch[1].trim() : "Unknown";

  const role = extractField(body, "Role");
  const description = extractField(body, "Description");
  const appearance = extractSection(body, "Appearance").split("\n**Portrait")[0].trim();

  const alibi = extractSection(body, "Alibi");
  const alibiTruth = extractSection(body, "Alibi Reality");

  const motiveSection = extractSection(body, "Motive");
  const motiveStrength = extractField(body, "Strength");
  const motive = motiveStrength === "none" ? null : motiveSection.split("\n-")[0].trim();

  const secretsSection = extractSection(body, "Secrets");
  const secrets: string[] = [];
  for (const line of secretsSection.split("\n")) {
    const m = line.match(/^\d+\.\s*(.+)/);
    if (m) secrets.push(m[1]);
  }

  const personality = extractSection(body, "Personality");

  const tellsSection = extractSection(body, "Tell Signs (When Lying)");
  const tellSigns: string[] = [];
  for (const line of tellsSection.split("\n")) {
    const m = line.match(/^\d+\.\s*(.+)/);
    if (m) tellSigns.push(m[1]);
  }

  return { name, role, description, appearance, alibi, alibiTruth, motive, secrets, personality, tellSigns };
}

function parseEvidence(content: string): Evidence {
  const body = stripFrontmatter(content);

  const titleMatch = body.match(/^# (.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : "Unknown Evidence";

  const id = extractField(body, "ID");
  const typeStr = extractField(body, "Type").toLowerCase();
  const type = (EVIDENCE_TYPES.includes(typeStr as EvidenceType) ? typeStr : "document") as EvidenceType;
  const displayAsStr = extractField(body, "Display As").toLowerCase();
  const displayAs = (DISPLAY_TYPES.includes(displayAsStr as DisplayAs) ? displayAsStr : "report") as DisplayAs;

  const howFound = extractSection(body, "How It's Found");
  const locationField = extractField(body, "Location");
  const discoveredBy = howFound.split("\n")[0] || locationField;

  const playerContent = extractSection(body, "What the Player Sees");
  const codeBlockMatch = playerContent.match(/```[\s\S]*?\n([\s\S]*?)```/);
  const displayContent = codeBlockMatch ? codeBlockMatch[1].trim() : playerContent;

  const significance = extractSection(body, "What It Actually Proves");

  const redHerringCheck = body.includes("[x] Yes");

  const connectedSection = extractSection(body, "Connected Evidence");
  const connectedTo: string[] = [];
  for (const line of connectedSection.split("\n")) {
    const m = line.match(/^-\s*(\S+)/);
    if (m) connectedTo.push(m[1]);
  }

  return { id, type, title, content: displayContent, displayAs, discoveredBy, significance, redHerring: redHerringCheck, connectedTo };
}

function parseLocation(content: string): Location {
  const body = stripFrontmatter(content);

  const nameMatch = body.match(/^# (.+)$/m);
  const name = nameMatch ? nameMatch[1].trim() : "Unknown Location";

  const description = extractSection(body, "Description");

  const evSection = extractSection(body, "Evidence Available Here");
  const evRows = parseTable(evSection);
  const availableEvidence = evRows.map((r) => r.evidence_id).filter(Boolean);

  const atmosphere = [
    extractField(body, "Lighting"),
    extractField(body, "Sound"),
    extractField(body, "Smell"),
    extractField(body, "Mood"),
  ]
    .filter(Boolean)
    .join(". ");

  return { name, description, availableEvidence, atmosphere };
}

function compileCase(casePath: string): CaseFile {
  const caseContent = readMd(join(casePath, "case.md"));
  const caseData = parseCaseMd(caseContent);

  let caseId = basename(casePath);
  const statusPath = join(casePath, "STATUS.md");
  if (existsSync(statusPath)) {
    const statusContent = readMd(statusPath);
    const idMatch = statusContent.match(/\*\*Case ID\*\*:\s*`([^`]+)`/);
    if (idMatch) caseId = idMatch[1];
  }

  const suspectsDir = join(casePath, "suspects");
  const suspects: Suspect[] = [];
  if (existsSync(suspectsDir)) {
    for (const file of readdirSync(suspectsDir)) {
      if (file === "_template.md" || !file.endsWith(".md")) continue;
      suspects.push(parseSuspect(readMd(join(suspectsDir, file))));
    }
  }

  const evidenceDir = join(casePath, "evidence");
  const evidence: Evidence[] = [];
  if (existsSync(evidenceDir)) {
    for (const file of readdirSync(evidenceDir)) {
      if (file === "_template.md" || !file.endsWith(".md")) continue;
      evidence.push(parseEvidence(readMd(join(evidenceDir, file))));
    }
  }

  const locationsDir = join(casePath, "locations");
  const locations: Location[] = [];
  if (existsSync(locationsDir)) {
    for (const file of readdirSync(locationsDir)) {
      if (file === "_template.md" || !file.endsWith(".md")) continue;
      locations.push(parseLocation(readMd(join(locationsDir, file))));
    }
  }

  const errors: string[] = [];

  if (!caseData.solution.culprit) errors.push("No culprit defined in case.md");
  if (!caseData.narrative.opening) errors.push("No opening hook in case.md");
  if (suspects.length === 0) errors.push("No suspects found");
  if (evidence.length === 0) errors.push("No evidence found");
  if (locations.length === 0) errors.push("No locations found");

  const culpritExists = suspects.some(
    (s) => s.name.toLowerCase() === caseData.solution.culprit.toLowerCase()
  );
  if (caseData.solution.culprit && !culpritExists) {
    errors.push(`Culprit "${caseData.solution.culprit}" not found in suspects`);
  }

  const evidenceIds = new Set(evidence.map((e) => e.id));
  for (const keyId of caseData.solution.keyEvidence) {
    if (!evidenceIds.has(keyId)) {
      errors.push(`Key evidence "${keyId}" referenced in proof chain but not found in evidence/`);
    }
  }

  for (const ev of evidence) {
    for (const connId of ev.connectedTo) {
      if (!evidenceIds.has(connId)) {
        errors.push(`Evidence "${ev.id}" references connected evidence "${connId}" which doesn't exist`);
      }
    }
  }

  if (errors.length > 0) {
    console.error("\nCompilation errors:");
    errors.forEach((e) => console.error(`  - ${e}`));
    console.error("\nFix these issues before compiling.\n");
    process.exit(1);
  }

  return {
    id: caseId,
    title: caseData.title,
    type: caseData.type,
    difficulty: caseData.difficulty,
    estimatedTime: caseData.estimatedTime,
    setting: caseData.setting,
    solution: caseData.solution,
    suspects,
    evidence,
    locations,
    redHerrings: caseData.redHerrings,
    hints: caseData.hints,
    narrative: caseData.narrative,
  };
}

const casePath = process.argv[2];
if (!casePath) {
  console.error("Usage: tsx scripts/compile-case.ts cases/{slug}");
  process.exit(1);
}

if (!existsSync(casePath)) {
  console.error(`Case directory not found: ${casePath}`);
  process.exit(1);
}

console.log(`Compiling case: ${basename(casePath)}`);
const caseFile = compileCase(casePath);

const outputDir = "server/data/cases";
const outputPath = join(outputDir, `${caseFile.id}.json`);
writeFileSync(outputPath, JSON.stringify(caseFile, null, 2));

const size = statSync(outputPath).size;
console.log(`\nOutput: ${outputPath}`);
console.log(`Size: ${(size / 1024).toFixed(1)} KB`);
console.log(`Suspects: ${caseFile.suspects.length}`);
console.log(`Evidence: ${caseFile.evidence.length}`);
console.log(`Locations: ${caseFile.locations.length}`);
console.log(`Red Herrings: ${caseFile.redHerrings.length}`);
console.log(`Hints: ${caseFile.hints.length}`);
console.log(`\nDone. Restart the server to load the case.`);
