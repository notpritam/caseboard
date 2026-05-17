# Caseboard

An interactive mystery-solving platform. Users play detective through AI conversation, discover evidence, interview suspects, and build a case board to solve mysteries.

## Quick Start — Every Session

1. Run `/case-status` to see all cases and their authoring state
2. Follow the recommended action

## Workflow Commands

| Command | Purpose |
|---------|---------|
| `/case-status {slug?}` | Show case overview or detailed status for one case |
| `/create-case {slug}` | Scaffold a new case from templates |
| `/validate-case {slug}` | Run 23-check validation (logic, fairness, content, engagement) |
| `/compile-case {slug}` | Convert markdown case files → playable JSON for the server |

**Standard authoring loop**: `create-case` → write suspects/evidence/locations → fill knowledge matrix → `validate-case` → `compile-case`

## Project Structure

```
caseboard/
├── .claude/commands/          # Workflow commands (above)
├── cases/                     # Case authoring workspace
│   ├── _template/             # Template files for new cases
│   │   ├── case.md            # Master case file template
│   │   ├── STATUS.md          # Progress tracker template
│   │   ├── validation.md      # 23-check validation template
│   │   ├── knowledge-matrix.md # Information flow template
│   │   ├── suspects/_template.md
│   │   ├── evidence/_template.md
│   │   └── locations/_template.md
│   └── {case-slug}/           # Authored cases (one folder each)
├── scripts/
│   ├── validate-case.sh       # Shell validator (structure + metadata)
│   └── compile-case.ts        # Markdown → JSON compiler
├── server/                    # Hono backend
│   ├── src/
│   │   ├── index.ts           # Server entry
│   │   ├── claude.ts          # Anthropic SDK client
│   │   ├── session.ts         # In-memory session store
│   │   ├── cases.ts           # Case loader (reads JSON from data/)
│   │   ├── prompts/
│   │   │   └── case-handler.ts # System prompt + tool definitions
│   │   └── routes/
│   │       ├── chat.ts        # SSE streaming chat endpoint
│   │       ├── cases.ts       # Case listing + detail endpoints
│   │       ├── sessions.ts    # Session create/get
│   │       └── solve.ts       # Solution submission + scoring
│   └── data/cases/            # Compiled case JSON files (playable)
├── web/                       # React + Vite frontend
│   └── src/
│       ├── routes/
│       │   ├── landing.tsx    # Case selection
│       │   └── play.tsx       # Game UI (chat + evidence sidebar)
│       ├── components/
│       │   └── evidence/
│       │       └── evidence-card.tsx  # Type-styled evidence renderer
│       └── lib/
│           └── api.ts         # Typed API client with SSE streaming
├── types/
│   └── index.ts               # Shared TypeScript types
└── IDEATION.md                # Design decisions and research
```

## Case Authoring System

### Templates

All case content is authored as structured markdown in `cases/{slug}/`. Templates in `cases/_template/` define the schema.

### Case File Structure

Each case folder contains:
- **case.md** — The truth: culprit, motive, method, timeline, puzzle architecture, reveal script
- **STATUS.md** — Authoring progress tracker
- **suspects/*.md** — One file per suspect: identity, alibi (claimed + real), secrets, interview behavior, tell signs
- **evidence/*.md** — One file per evidence item: classification, discovery trigger, player-visible content, hidden significance
- **locations/*.md** — One file per location: description, available evidence, atmosphere
- **knowledge-matrix.md** — Who knows what, information flow, critical path to solution
- **validation.md** — 23-check validation across logic, fairness, content, and engagement

### Validation System

23 checks in 4 categories:
- **Logic (7)**: Solution provable, unique, timeline consistent, no impossible knowledge, culprit has means/opportunity/motive
- **Fairness (6)**: Player can solve, multiple paths, no hidden prerequisites, red herrings explained, difficulty matches, reveal satisfying
- **Content (5)**: All suspects profiled, all evidence cards written, all locations described, knowledge matrix complete, AI personality defined
- **Engagement (5)**: Opening hooks, at least one twist, suspects feel real, atmospheric locations, pacing works

### Compilation

`tsx scripts/compile-case.ts cases/{slug}` reads all markdown files and outputs `server/data/cases/{case-id}.json` matching the `CaseFile` TypeScript interface. The server loads these JSON files at startup.

## AI Architecture

### Two-Layer System

1. **Offline**: Case is authored as markdown, validated, compiled to structured JSON
2. **Live**: AI case handler mediates access to the case data during gameplay. It knows the full solution but only reveals what the player earns through investigation.

### Case Handler Rules

The AI case handler (defined in `server/src/prompts/case-handler.ts`):
- Never reveals the solution directly
- Never contradicts established case facts
- Never invents information not in the case file
- Uses tool_use to surface evidence cards inline in chat
- Each suspect has their own personality, secrets, tell signs, and reveal conditions

### Tool Use

Three tools the AI can call during conversation:
- `reveal_evidence` — surfaces an evidence card in the chat
- `mark_suspect_interviewed` — tracks which suspects the player has talked to
- `mark_location_visited` — tracks which locations the player has explored

## Scoring System

| Component | Points | Notes |
|-----------|--------|-------|
| Correct culprit | 500 | Must match exactly |
| Correct motive | 200 | Partial credit via word overlap |
| Correct method | 200 | Partial credit via word overlap |
| Efficiency | 300 | Fewer messages = higher score |
| Time bonus | 200 | Faster solve = higher bonus |
| Hint penalty | -50 each | Per hint requested |

## Detective IQ System

ELO-like rating across cases:
- **Rookie** (0-99): Just starting
- **Inspector** (100-199): Getting the hang of it
- **Detective** (200-299): Solid investigator
- **Ace** (300-399): Rarely stumped
- **Sherlock** (400+): Elite

## Tech Stack

- **Server**: Hono (Node.js) + Anthropic SDK + SSE streaming
- **Client**: React + Vite + Tailwind CSS
- **Types**: Shared TypeScript interfaces in `types/`
- **AI**: Claude with tool_use for structured evidence revelation
- **Cases**: Markdown authoring → JSON compilation → server data

## Development

```bash
# Start dev servers (backend + frontend)
pnpm dev

# Validate a case
bash scripts/validate-case.sh cases/{slug}

# Compile a case to playable JSON
npx tsx scripts/compile-case.ts cases/{slug}
```

## Key Design Decisions

See `IDEATION.md` for full research and rationale. Key choices:
- Shared war room model for multiplayer (not separate investigations)
- Evidence as styled inline cards, not prose descriptions
- Pre-authored cases with validation, not pure AI generation
- Suspect interviews via AI persona switching with knowledge constraints
- Knowledge matrix pattern (from Lorekeeper) for information flow tracking
