---
about: "Case validation checklist — ensures the mystery is solvable, fair, and consistent"
last_updated: "2026-05-07"
updated_at: "init"
change: "All 23 checks validated"
---

# Case Validation: The Blackwood Manor Murder

**Status**: `PASS`

---

## Logic Checks (7)

- [x] **Solution is provable** — autopsy-001 proves digitalis poisoning, med-001 proves medication tampering, testimony-001 places Helena at the scene of tampering, doc-001 provides motive, digital-001 proves premeditation
- [x] **Solution is unique** — no other suspect has medical knowledge + access to medication + motive. Victoria and Thomas lack pharmaceutical expertise. James and Raphael had no access to the medication. Maggie had access but no motive.
- [x] **Timeline is consistent** — Helena switches medication at 2 PM, Edward takes dose at 10:30 PM, dies 12-2 AM. 4-8 hour delay matches toxicology. All other movements verified via phone records and staff observations.
- [x] **No impossible knowledge** — each suspect only references information they could reasonably know per the knowledge matrix. Helena's medical expertise is established through her role.
- [x] **Culprit had means** — Helena is a physician with foxglove growing in her garden, knowledge of digitalis pharmacology, and access to empty capsules (ordered online).
- [x] **Culprit had opportunity** — Helena visited Edward's bedroom at 2 PM Saturday under the pretense of checking medication, a routine she'd performed many times. 45-minute window is sufficient.
- [x] **Culprit had motive** — Edward's GMC complaint (doc-001) would destroy Helena's career and lead to criminal prosecution. She found the draft during the same visit when she switched the medication.

## Fairness Checks (6)

- [x] **Player can solve it** — all four critical path evidence items (autopsy-001, med-001, doc-001, digital-001) are discoverable through reasonable investigation actions
- [x] **Multiple paths to key deductions** — the medication can be discovered via bedroom examination OR asking about Edward's routine. Helena's motive can be found via the GMC letter OR her search history. Her opportunity is established by Maggie's testimony OR confronting Helena directly.
- [x] **No hidden prerequisites** — no evidence requires an absurdly specific question. "Examine the bedroom" finds the medication. "Interview Maggie" reveals Helena's movements. "Search Helena's belongings" finds the medical bag.
- [x] **Red herrings have explanations** — Victoria's motive (needed Edward alive for prenup), Thomas's debts (art theft strategy needed Edward alive), locked room (Edward locked it himself), Raphael's flight (fleeing forgery scandal, not murder), James's absence (confirmed by phone records)
- [x] **Difficulty matches rating** — difficulty 3/5. The locked room distraction and multiple red herring suspects add complexity, but the critical path requires 4-6 investigation steps. Appropriate for 1-hour solve time.
- [x] **Reveal is satisfying** — the reveal script connects all evidence, explains why each suspect looked guilty but wasn't, and delivers the thematic punch (Edward collected secrets, Helena was the one who couldn't afford to be collected)

## Content Checks (5)

- [x] **All suspects have profiles** — 6 suspects with complete profiles including alibi, alibi truth, secrets, interview behaviour, tell signs, pressure triggers, and connection maps
- [x] **All evidence has cards** — 11 evidence items with player-visible content formatted as realistic documents, reports, transcripts, and records
- [x] **All locations described** — 5 locations with atmosphere, key details, evidence mapping, and visual prompts
- [x] **Knowledge matrix complete** — full matrix mapping 19 information items across 6 suspects + player, with information flow table, critical path, and red herring paths
- [x] **AI personality defined** — Inspector Marsh: dry, methodical, understated British formality, skeptical of easy answers

## Engagement Checks (5)

- [x] **Opening hooks immediately** — "The toxicology report just came back: digitalis poisoning" + locked room mystery = immediate two-pronged hook
- [x] **At least one twist** — the locked room is irrelevant (the murder happened in the bedroom, not the study). The "obvious" suspects (Victoria, Thomas) are red herrings. The quiet, helpful doctor is the killer.
- [x] **Suspects feel real** — Victoria's performative grief, Thomas's defensive bluster, Helena's clinical composure, James's lawyerly hedging, Maggie's tactical silence, Raphael's escalating charm. Each has distinct voice and psychology.
- [x] **Environment is atmospheric** — Cotswolds manor, creaking floorboards, servants' corridors, portrait of the first wife, cold fireplace ash. Sensory details in every location.
- [x] **Pacing works** — surface (locked room, inheritance motives) → depth (medication tampering, medical access) → revelation (Helena's premeditated switch, Edward's secret-collecting habits)

---

## Tracking

### Evidence Chain
| Evidence ID | What It Proves | Connected To | Critical Path? |
|-------------|---------------|-------------|----------------|
| autopsy-001 | Digitalis poisoning, not natural death | med-001, med-002, doc-001 | YES |
| med-001 | Medication was tampered with (hand-filled capsules) | autopsy-001, med-002, digital-001 | YES |
| med-002 | Pharmacy records confirm tampering | med-001, autopsy-001 | Supporting |
| doc-001 | Helena's motive (Edward's GMC complaint) | autopsy-001, med-001, digital-001 | YES |
| doc-002 | Victoria/Thomas inheritance motive (red herring) | doc-003, phone-001 | Red herring |
| doc-003 | Thomas's desperate financial situation (red herring) | doc-002, testimony-001 | Red herring |
| phone-001 | James alibi confirmed, Victoria-James texts, Helena phone silence | doc-001, testimony-001, physical-002 | Supporting |
| forensic-001 | Locked room details, port clean | autopsy-001, med-001, testimony-001 | Red herring (locked room) |
| testimony-001 | Helena visited bedroom at 2 PM, household timeline | med-001, doc-001, forensic-001 | YES |
| digital-001 | Helena researched foxglove extraction | med-001, doc-001, autopsy-001 | YES (case-closing) |
| physical-001 | Foxglove extract and capsules in Helena's bag | med-001, digital-001, autopsy-001 | Supporting |
| physical-002 | Raphael's Buenos Aires flight (red herring) | phone-001 | Red herring |

### Red Herrings
| What | Misleads Toward | Actual Explanation | Discoverable? |
|------|----------------|-------------------|---------------|
| Victoria's inheritance share | Victoria killed for money | Needed Edward alive for prenup renegotiation | Yes — press her about prenup |
| Thomas's £400K debts | Thomas killed for inheritance | Was stealing art instead — killing Edward triggers audit | Yes — press about art storage |
| Locked study door | Impossible murder / secret access | Edward locked it himself, poison was in medication | Yes — forensic-001 + med-001 |
| Raphael's flight booking | Raphael fleeing after murder | Booked before murder, fleeing forgery exposure | Yes — physical-002 timestamps |
| James's evening absence | James conspiring with Victoria | Confirmed 93-min phone call to law partner | Yes — phone-001 |
| Victoria-James hallway meeting | Conspiracy to murder | Discussing whether Edward knew about affair | Yes — Maggie testimony + texts |

### Suspect Coverage
| Suspect | Profile | Alibi | Secrets | Tells | Interview Triggers |
|---------|---------|-------|---------|-------|--------------------|
| Victoria Blackwood | done | done | done | done | done |
| Thomas Blackwood | done | done | done | done | done |
| Dr. Helena Cross | done | done | done | done | done |
| James Hargrove | done | done | done | done | done |
| Maggie Chen | done | done | done | done | done |
| Raphael Stone | done | done | done | done | done |

---

**Total checks**: 23
**Passing**: 23/23
**Result**: PASS
