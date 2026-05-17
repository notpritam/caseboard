# Caseboard — Interactive Mystery Solving Platform

## The Pitch

A platform where users play detective. They enter a mystery — crime scene, missing person, time traveler hiding in plain sight — and solve it through conversation with an AI case handler. Evidence drops into the chat as styled documents. Multiple players can investigate the same case together in real-time.

---

## Core Concept

**AI as the case world, user as the detective.**

The user talks to an AI that acts as a neutral case handler / narrator. The AI knows the full solution but only reveals what the user earns through investigation. Users explore freely: interview witnesses, examine locations, cross-reference evidence, challenge alibis.

### What makes it different from "just chatting with ChatGPT"

1. **Locked solution graph** — The AI can't contradict itself or make up facts. Every mystery is pre-generated as structured data (suspects, motives, evidence, timeline, red herrings). The AI mediates access to this data, it doesn't improvise it.
2. **Documents as conversation artifacts** — Evidence isn't described in text. It renders as styled inline cards: autopsy reports, phone records, suspect photos, security footage stills, maps, handwritten notes. These become reference material users scroll back to.
3. **Multiplayer investigation** — Teams work the same case together in a shared chat room. Different players can pursue different leads simultaneously.
4. **Scoring and reveal** — Users submit a theory (who, how, why). The system scores it against the solution. After solving (or giving up), they get the full breakdown showing what they missed and what was hiding in plain sight.

---

## Mystery Types

| Type | Example | Hook |
|------|---------|------|
| Crime Scene | Murder in a locked penthouse | Classic whodunit — alibis, forensics, motive |
| Time Traveler | Find who in a group of 8 people is from the future | Behavioral analysis, anachronisms, logic puzzles |
| Conspiracy | Corporate cover-up, follow the money | Document analysis, connecting dots across organizations |
| Missing Person | Someone vanished, reconstruct their last 48 hours | Timeline reconstruction, witness interviews |
| Heist | A painting was stolen from a museum | Security systems, inside jobs, sleight of hand |
| Historical | Who poisoned the emperor? | Period-accurate evidence, unreliable narrators |

---

## Multiplayer Design

### The Problem
How do multiple players investigate together without it being chaos?

### Decision: Shared Room, Individual Threads

**Model: War room with a shared evidence board.**

- Players join a **case room** (2-6 players per case)
- There is ONE shared chat with the AI case handler — everyone sees all messages
- Any player can ask questions, examine evidence, interview witnesses
- Evidence cards that drop into chat are automatically pinned to a **shared evidence board** (sidebar)
- Players can **pin notes** to the board — "I think the gardener is lying about Tuesday"
- Players can **tag evidence** — highlight, annotate, draw connections on the board

### Why shared chat, not separate investigations?

- The "aha" moments come from **one player noticing what another player missed** — "wait, go back to what the maid said about the key"
- Separate chats mean duplicated effort and no collaborative spark
- The drama of real-time disagreement ("it's obviously the wife" / "no way, check the timestamps") IS the gameplay

### Turn Structure Options

| Option | Pros | Cons |
|--------|------|------|
| **Free-for-all** — anyone types anytime | Natural, fast | Can get chaotic with 5+ players |
| **Round-robin** — players take turns asking | Orderly, everyone participates | Slow, frustrating to wait |
| **Roles** — each player owns a domain (forensics, interviews, documents) | Structured, feels like a team | Restrictive, might not suit all cases |
| **Free + cooldown** — anyone can ask, but 30s cooldown per player after a question | Balanced, prevents one player dominating | Artificial feeling |

**Recommendation: Free-for-all with a soft rate limit.** Each player can send a message every ~15 seconds. Fast enough to feel fluid, slow enough that everyone gets a word in. For competitive mode, round-robin works better.

### Game Modes

| Mode | Players | Structure |
|------|---------|-----------|
| **Solo** | 1 | Just you and the AI. Pure investigation. |
| **Co-op** | 2-4 | Shared room, work together to solve it. Scored as a team. |
| **Competitive** | 2-6 | Same case, separate rooms. First to solve wins. Can see each other's progress bar (% evidence found) but not their evidence. |
| **Live Event** | 10-100+ | A new case drops at a set time. Everyone races. Leaderboard. Weekly/monthly events. |

---

## Case File Schema (Pre-generated)

Every mystery is a structured JSON document that becomes the AI's grounding truth.

```
CaseFile {
  id: string
  title: string
  type: "crime" | "time-traveler" | "conspiracy" | "missing" | "heist" | "historical"
  difficulty: 1-5
  estimatedTime: "15min" | "30min" | "1hr" | "2hr"
  
  setting {
    location: string
    timePeriod: string
    atmosphere: string
    map?: LocationMap
  }
  
  solution {
    culprit: string
    motive: string
    method: string
    timeline: Event[]          // What actually happened, in order
    keyEvidence: string[]      // The 3-5 pieces that prove it
  }
  
  suspects[] {
    name: string
    role: string
    description: string
    appearance: string         // For generating portrait cards
    alibi: string              // What they claim
    alibiTruth: string         // What actually happened
    motive: string | null      // Why they might have done it
    secrets: string[]          // Things they're hiding (not all crime-related)
    personality: string        // How they behave in interviews
    tellSigns: string[]        // Behavioral cues when lying
  }
  
  evidence[] {
    id: string
    type: "document" | "forensic" | "testimony" | "physical" | "digital" | "photo"
    title: string
    content: string            // The actual evidence content
    displayAs: "report" | "photo" | "transcript" | "record" | "map" | "note"
    discoveredBy: string       // What action/question reveals this
    significance: string       // What this actually proves (hidden from player)
    redHerring: boolean
    connectedTo: string[]      // IDs of related evidence
  }
  
  locations[] {
    name: string
    description: string
    availableEvidence: string[] // Evidence IDs findable here
    atmosphere: string
  }
  
  redHerrings[] {
    description: string
    whyMisleading: string      // What players might wrongly conclude
    actualExplanation: string  // The innocent explanation
  }
  
  hints[] {
    trigger: string            // When to offer this hint (e.g., "player stuck for 5+ minutes")
    content: string
    costPoints: number         // Using hints reduces final score
  }
  
  narrative {
    opening: string            // The initial briefing text
    aiPersonality: string      // How the case handler should behave
    revealScript: string       // The dramatic reveal after solving
  }
}
```

---

## Evidence Card Types (UI Components)

These render inline in chat when the AI reveals evidence:

| Card Type | Visual | Content |
|-----------|--------|---------|
| **Suspect Profile** | Portrait image, name, age, role | Bio, known associations, last seen |
| **Forensic Report** | Clipboard/medical styling | Findings, diagrams, technical details |
| **Witness Transcript** | Chat-bubble or Q&A format | Timestamped interview with highlights |
| **Phone Records** | Table/spreadsheet look | Call logs, timestamps, highlighted anomalies |
| **Photo Evidence** | Polaroid/crime scene style | Image with markers/annotations |
| **Map/Floorplan** | Top-down diagram | Locations marked, paths drawn |
| **Document** | Aged paper / official letterhead | Letters, contracts, emails, memos |
| **Timeline** | Horizontal or vertical timeline | Events placed, gaps visible |
| **Digital Record** | Terminal/screen aesthetic | Browser history, chat logs, transactions |

---

## AI Architecture

### Two-Layer System

1. **Case Generator (offline/batch)**
   - Takes a mystery type + difficulty + theme
   - Generates the complete CaseFile JSON
   - Runs a **consistency validator**: checks alibis don't contradict timeline, evidence is sufficient to solve, red herrings have innocent explanations, solution is logically airtight
   - Generates evidence card content and image prompts
   - Stores in database as a playable case

2. **Case Handler (live, per-session)**
   - System prompt contains the CaseFile JSON
   - Strict instructions: NEVER reveal solution, NEVER contradict case file, NEVER invent new facts
   - Tracks what the player has discovered (evidence_found[], suspects_interviewed[], locations_visited[])
   - Adjusts behavior based on player progress — drops subtle hints if stuck, raises tension if close
   - Renders evidence cards when appropriate (returns structured JSON that frontend renders as cards)

### AI Response Format

```json
{
  "message": "The forensic report is back from the lab...",
  "evidence": [
    {
      "id": "forensic-001",
      "type": "forensic",
      "displayAs": "report",
      "title": "Toxicology Report — Victim",
      "content": "..."
    }
  ],
  "progress": {
    "evidenceFound": 7,
    "totalEvidence": 15,
    "suspectsInterviewed": 3,
    "totalSuspects": 5
  },
  "mood": "tension-rising"
}
```

---

## Scoring System

| Factor | Points | Notes |
|--------|--------|-------|
| Correct culprit | +500 | Binary — right or wrong |
| Correct motive | +200 | Partial credit for close |
| Correct method | +200 | Partial credit for close |
| Evidence efficiency | +0-300 | Fewer questions = higher score (detective skill) |
| Time bonus | +0-200 | Faster = more points |
| Hints used | -50 each | Penalty per hint |
| Red herrings avoided | +50 each | Bonus for not chasing false leads |
| Key evidence found | +25 each | For each critical piece identified |

---

## Tech Stack (Initial Thinking)

| Layer | Tech | Why |
|-------|------|-----|
| Frontend | React + Tailwind | Fast iteration, component-based evidence cards |
| Real-time | WebSockets (Socket.io or native) | Multiplayer chat, shared board updates |
| Backend | Node.js / Hono | API, session management, AI orchestration |
| AI | Claude API | Case generation + live case handler |
| Database | PostgreSQL | Cases, sessions, user accounts, scores |
| Auth | Clerk or Auth.js | Social login, user profiles |
| Hosting | Vercel + Railway / Fly.io | Frontend static, backend needs persistent connections for WS |

---

## MVP Scope

### Phase 1 — Solo Play (2-3 weeks)
- [ ] Case generator pipeline (AI generates CaseFile JSON, validator checks it)
- [ ] Chat UI with evidence card rendering
- [ ] 3 hand-crafted cases + 5 AI-generated cases
- [ ] Solution submission and scoring
- [ ] Evidence board sidebar (pins discovered evidence)
- [ ] Basic user accounts + case history

### Phase 2 — Multiplayer Co-op (2 weeks)
- [ ] WebSocket room system
- [ ] Shared chat with player identification
- [ ] Shared evidence board with annotations
- [ ] Team scoring

### Phase 3 — Competitive + Polish (2 weeks)
- [ ] Competitive mode (separate rooms, progress visibility)
- [ ] Case difficulty ratings
- [ ] Leaderboards
- [ ] Weekly live events
- [ ] Case categories and filtering

### Phase 4 — Scale (ongoing)
- [ ] AI case generation at scale (hundreds of cases)
- [ ] User-created cases (case builder tool)
- [ ] Mobile app
- [ ] Premium cases / subscription model

---

## Detective IQ System

Players build a **Detective IQ** score across all cases they solve. This is the persistent meta-game.

### How IQ is Calculated

Each case solve produces a **case score** (0-1400 points from the scoring rubric). The Detective IQ is an ELO-like rating that adjusts based on:

- **Case difficulty** — solving a 5-star case moves your IQ more than a 1-star
- **Efficiency** — fewer questions asked = sharper detective = more IQ gain
- **Speed** — faster solves against the estimated time = bonus
- **Accuracy** — wrong culprit = IQ drops. Getting motive/method wrong = smaller drop
- **Streak** — consecutive correct solves build a multiplier

### IQ Tiers

| IQ Range | Title | Badge |
|----------|-------|-------|
| 0-800 | Rookie | Bronze magnifying glass |
| 801-1000 | Inspector | Silver badge |
| 1001-1200 | Detective | Gold badge |
| 1201-1400 | Senior Detective | Platinum badge |
| 1401-1600 | Chief Inspector | Diamond badge |
| 1601-1800 | Master Detective | Obsidian badge |
| 1801+ | Sherlock | Custom animated badge |

### Leaderboard

- **Global leaderboard** — all-time top detectives by IQ
- **Weekly leaderboard** — resets weekly, based on IQ gained that week
- **Case leaderboard** — per-case rankings (who solved it fastest/best)
- **Friends leaderboard** — compete with people you know

### IQ Profile

Each player gets a public profile showing:
- Current IQ + tier badge
- Cases solved (count + list)
- Accuracy rate (% correct culprit)
- Average efficiency (questions per solve)
- Specialization — which mystery type they're best at (crime, heist, etc.)
- Solve streak (current + longest)

---

## Decisions (Resolved)

1. **Case replayability** — AI generates cases with parameterized templates. Same structure, different characters/motives/evidence per seed. Aim for 50+ cases at launch via batch generation. Replay value comes from competitive mode (same case, different approach) and new weekly drops.

2. **Cheating in competitive** — Accept it for now. Time pressure is the natural deterrent. For live events: unique case variants per room (same structure, shuffled suspects/motives). Not worth over-engineering for MVP.

3. **AI consistency** — Backend validates every AI response before sending. Check: does the response reference any evidence the player hasn't discovered? Does it contradict the case file timeline? If yes, regenerate. Simple string-matching + structured output validation.

4. **Evidence images** — Stylized illustrations via AI image generation for suspect portraits and key evidence. Everything else is typography-driven cards (reports, records, transcripts). The text-heavy aesthetic fits the detective genre and is cheaper to produce.

5. **Monetization** — Free tier: 3 cases/week. Premium: unlimited cases + competitive mode + leaderboards. $5/month or $40/year. Decide after validating engagement.

6. **Narrative voice** — Case handler adapts to case type. Noir for crime, clinical for forensic-heavy, casual for lighter mysteries. Defined per case in the CaseFile schema (`narrative.aiPersonality`). Not player-chosen — the voice IS the atmosphere.

7. **Difficulty scaling** — Three levers: (a) evidence ambiguity — same clue supports multiple theories, (b) unreliable witnesses — testimony contradicts physical evidence, (c) timeline complexity — events happen in parallel, alibi windows overlap. Stars 1-5 map to how many of these are active.
