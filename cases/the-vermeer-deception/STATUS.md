---
about: "Case progress tracker for The Vermeer Deception"
last_updated: "2026-05-07"
updated_at: "init"
change: "Full case authored"
---

# Case Status: The Vermeer Deception

**Case ID**: `case-003`
**Author**: notpritamm
**Created**: 2026-05-07
**Last Updated**: 2026-05-07

---

## Authoring Phase

| Phase | Status | Notes |
|-------|--------|-------|
| Concept (case.md) | `done` | Full case designed with 5-layer puzzle architecture, 3 interlocking crimes |
| Suspects written | `7/7` | 6 living suspects + 1 victim, all profiles complete with interview behaviour |
| Evidence written | `16/16` | All evidence cards with player-visible content, 4 dual-meaning items |
| Locations written | `6/6` | All locations with atmosphere and evidence mapping |
| Knowledge matrix | `done` | Full matrix with 3 critical paths and 6 red herring paths |
| Validation | `PASS` (23/23) | All checks passing |
| Compiled to JSON | `no` | Run /compile-case the-vermeer-deception |

## Current Focus

**Working on**: Ready for compilation
**Blocked by**: Nothing

## Suspects

| Name | Profile | Alibi | Secrets | Tells | Interview Triggers | Portrait |
|------|---------|-------|---------|-------|--------------------|----------|
| Dominic Ashworth | done | done | done | done | done | todo |
| Nadia Ostrova | done | done | done | done | done | todo |
| Liang Chen | done | done | done | done | done | todo |
| Serena Ashworth | done | done | done | done | done | todo |
| Victor Hale | done | done | done | done | done | todo |
| Dr. Yuki Tanaka | done | done | done | done | done | todo |
| Marcus Webb (victim) | done | — | done | — | — | todo |

## Evidence

| ID | Type | Content Written | Discovery Trigger | Connected To | Image |
|----|------|----------------|-------------------|-------------|-------|
| cctv-001 | digital | done | Request security footage review | forensic-001, forensic-002 | todo |
| forensic-001 | forensic | done | Examine the murder weapon | cctv-001, forensic-002, uv-001 | todo |
| forensic-002 | forensic | done | Request autopsy results | cctv-001, forensic-001 | todo |
| uv-001 | forensic | done | Examine the painting / ask about authentication | forensic-001, shipping-001, forensic-003 | todo |
| digital-001 | digital | done | Search Webb's workspace | doc-002, forensic-002 | todo |
| shipping-001 | document | done | Investigate shipping records | financial-001, forensic-003, uv-001 | todo |
| forensic-003 | forensic | done | Forensic analysis of the blank canvas | shipping-001, uv-001 | todo |
| financial-001 | digital | done | Financial investigation / follow the shipping | shipping-001, forensic-003 | todo |
| digital-002 | digital | done | Search Nadia's workspace or devices | uv-001, forensic-003 | todo |
| physical-001 | physical | done | Investigate the blackout cause | cctv-002, physical-002 | todo |
| cctv-002 | digital | done | Request enhanced security footage | physical-001, cctv-001, forensic-002 | todo |
| digital-003 | digital | done | Investigate bidder records | physical-001, physical-002 | todo |
| physical-002 | physical | done | Search the escape route | physical-001, digital-003 | todo |
| cctv-003 | digital | done | Review preview period footage | doc-001 | todo |
| doc-001 | document | done | Press Victor about provenance / investigate Petrov | cctv-003 | todo |
| financial-002 | document | done | Investigate auction house finances | — | todo |
| doc-002 | document | done | Search Webb's personal effects | digital-001 | todo |

## Locations

| Name | Description | Evidence Mapped | Atmosphere | Scene Image |
|------|------------|----------------|------------|-------------|
| The Auction Room | done | done | done | todo |
| The Basement Restoration Lab | done | done | done | todo |
| The Security Office | done | done | done | todo |
| The Shipping & Receiving Bay | done | done | done | todo |
| The Administrative Offices | done | done | done | todo |
| The Preview Gallery | done | done | done | todo |

## Puzzle Architecture

- [x] Solution proof chain defined (case.md)
- [x] Red herrings have innocent explanations
- [x] Knowledge matrix maps all info flow
- [x] Critical path is solvable (3 separate paths for 3 crimes)
- [x] Multiple investigation routes exist
- [x] At least one twist/misdirection layer (4 layers)
- [x] Dual-meaning evidence implemented (4 items)

## Open Issues

| # | Issue | Severity | Status |
|---|-------|----------|--------|
| — | No open issues | — | — |

## Validation Summary

**Logic**: 7/7
**Fairness**: 6/6
**Content**: 5/5
**Engagement**: 5/5
**Total**: 23/23

**Result**: `PASS`

## Images

| Asset | Type | Status | Prompt Written |
|-------|------|--------|----------------|
| Dominic Ashworth | suspect-portrait | todo | done |
| Nadia Ostrova | suspect-portrait | todo | done |
| Liang Chen | suspect-portrait | todo | done |
| Serena Ashworth | suspect-portrait | todo | done |
| Victor Hale | suspect-portrait | todo | done |
| Dr. Yuki Tanaka | suspect-portrait | todo | done |
| Marcus Webb | suspect-portrait | todo | done |
| The Auction Room | location-scene | todo | done |
| The Basement Restoration Lab | location-scene | todo | done |
| The Security Office | location-scene | todo | done |
| The Shipping & Receiving Bay | location-scene | todo | done |
| The Administrative Offices | location-scene | todo | done |
| The Preview Gallery | location-scene | todo | done |
| CCTV Timestamp Log | evidence-photo | todo | todo |
| Bronze Bookend | evidence-photo | todo | todo |
| Autopsy Report | evidence-photo | todo | todo |
| UV Pigment Analysis | evidence-photo | todo | todo |
| Webb's Laptop | evidence-photo | todo | todo |
| Shipping Manifest | evidence-photo | todo | todo |
| Blank Canvas Thumbprint | evidence-photo | todo | todo |
| Shell Company Records | evidence-photo | todo | todo |
| RF Jammer Device | evidence-photo | todo | todo |
| Infrared CCTV Clip | evidence-photo | todo | todo |
| Bidder Registration | evidence-photo | todo | todo |
| Night-Vision Goggles | evidence-photo | todo | todo |
| Victor & Petrov CCTV | evidence-photo | todo | todo |
| Purchase Receipt | evidence-photo | todo | todo |
| Serena's Loan Documents | evidence-photo | todo | todo |
| Webb's Burner Phone | evidence-photo | todo | todo |

## Compilation

- **Last compiled**: never
- **Output**: `server/data/cases/case-003.json`
- **Compile errors**: none
