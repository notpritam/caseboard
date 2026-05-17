---
about: "Case progress tracker for The Blackwood Manor Murder"
last_updated: "2026-05-07"
updated_at: "init"
change: "Full case authored"
---

# Case Status: The Blackwood Manor Murder

**Case ID**: `case-002`
**Author**: notpritamm
**Created**: 2026-05-07
**Last Updated**: 2026-05-07

---

## Authoring Phase

| Phase | Status | Notes |
|-------|--------|-------|
| Concept (case.md) | `done` | Full case designed with 3-layer puzzle architecture |
| Suspects written | `6/6` | All profiles complete with interview behaviour |
| Evidence written | `11/11` | All evidence cards with player-visible content |
| Locations written | `5/5` | All locations with atmosphere and evidence mapping |
| Knowledge matrix | `done` | Full matrix with critical path and red herring paths |
| Validation | `PASS` (23/23) | All checks passing |
| Compiled to JSON | `no` | Run /compile-case the-blackwood-manor |

## Current Focus

**Working on**: Ready for compilation
**Blocked by**: Nothing

## Suspects

| Name | Profile | Alibi | Secrets | Tells | Interview Triggers | Portrait |
|------|---------|-------|---------|-------|--------------------|----------|
| Victoria Blackwood | done | done | done | done | done | todo |
| Thomas Blackwood | done | done | done | done | done | todo |
| Dr. Helena Cross | done | done | done | done | done | todo |
| James Hargrove | done | done | done | done | done | todo |
| Maggie Chen | done | done | done | done | done | todo |
| Raphael Stone | done | done | done | done | done | todo |

## Evidence

| ID | Type | Content Written | Discovery Trigger | Connected To | Image |
|----|------|----------------|-------------------|-------------|-------|
| autopsy-001 | forensic | done | Start of case | med-001, med-002, doc-001 | todo |
| med-001 | forensic | done | Examine bedroom | autopsy-001, med-002, digital-001 | todo |
| med-002 | document | done | Cross-reference medication | med-001, autopsy-001 | todo |
| doc-001 | document | done | Search study desk | autopsy-001, med-001, digital-001 | todo |
| doc-002 | document | done | Ask about inheritance | doc-003, phone-001 | todo |
| doc-003 | document | done | Press Thomas about finances | doc-002, testimony-001 | todo |
| phone-001 | digital | done | Request phone records | doc-001, testimony-001, physical-002 | todo |
| forensic-001 | forensic | done | Examine study (start) | autopsy-001, med-001, testimony-001 | todo |
| testimony-001 | testimony | done | Interview Maggie/staff | med-001, doc-001, forensic-001, doc-003 | todo |
| digital-001 | digital | done | Search Helena's devices | med-001, doc-001, autopsy-001 | todo |
| physical-001 | physical | done | Search Helena's room | med-001, digital-001, autopsy-001 | todo |
| physical-002 | digital | done | Investigate Raphael | phone-001 | todo |

## Locations

| Name | Description | Evidence Mapped | Atmosphere | Scene Image |
|------|------------|----------------|------------|-------------|
| The Study | done | done | done | todo |
| The Dining Room | done | done | done | todo |
| Edward's Bedroom | done | done | done | todo |
| The Library | done | done | done | todo |
| The Kitchen | done | done | done | todo |

## Puzzle Architecture

- [x] Solution proof chain defined (case.md)
- [x] Red herrings have innocent explanations
- [x] Knowledge matrix maps all info flow
- [x] Critical path is solvable
- [x] Multiple investigation routes exist
- [x] At least one twist/misdirection layer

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
| Victoria Blackwood | suspect-portrait | todo | done |
| Thomas Blackwood | suspect-portrait | todo | done |
| Dr. Helena Cross | suspect-portrait | todo | done |
| James Hargrove | suspect-portrait | todo | done |
| Maggie Chen | suspect-portrait | todo | done |
| Raphael Stone | suspect-portrait | todo | done |
| The Study | location-scene | todo | done |
| The Dining Room | location-scene | todo | done |
| Edward's Bedroom | location-scene | todo | done |
| The Library | location-scene | todo | done |
| The Kitchen | location-scene | todo | done |
| Toxicology Report | evidence-photo | todo | todo |
| Medication Bottle | evidence-photo | todo | done |
| GMC Draft Letter | evidence-photo | todo | done |
| Search History | evidence-photo | todo | done |
| Medical Bag | evidence-photo | todo | done |
| Flight Booking | evidence-photo | todo | done |

## Compilation

- **Last compiled**: never
- **Output**: `server/data/cases/case-002.json`
- **Compile errors**: none
