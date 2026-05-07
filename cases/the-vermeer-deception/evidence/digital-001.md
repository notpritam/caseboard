---
about: "Evidence — Webb's laptop containing encrypted files documenting his provenance laundering side business. Critical path evidence revealing the victim's secrets."
last_updated: "2026-05-07"
updated_at: "init"
change: "Full evidence card created"
---

# Webb's Laptop — Encrypted Files

## Classification

- **ID**: digital-001
- **Type**: digital
- **Display As**: record

## Discovery

### How It's Found
Player must search Webb's workspace in the restoration lab, request analysis of his personal devices, or ask about his computer.

- **Location**: Basement restoration lab (Webb's desk)
- **Requires**: Player must investigate Webb's workspace or request a digital forensic examination

### What the Player Sees

```
METROPOLITAN POLICE — DIGITAL FORENSICS UNIT
DEVICE ANALYSIS REPORT

Case Ref: MPS/ART/2026/10-1847
Exhibit: DFU-EX-0009
Device: Apple MacBook Pro 14" (2024), recovered from
        desk in basement restoration lab
Owner: Dr. Marcus Webb (staff records)
Encryption: FileVault enabled; password recovered from
            keychain on Webb's iPhone (exhibit DFU-EX-0010)

ANALYSIS SUMMARY:
Standard analysis of documents, email, browser history,
and connected accounts. One encrypted partition required
additional decryption (see below).

STANDARD PARTITION — Items of Note:

  Email (marcus.webb@ashworthsterling.co.uk):
  - Routine work correspondence re: authentication
    schedules, condition reports, consignment evaluations
  - No emails referencing Victor Hale's consignment after
    the initial authentication report (5 weeks prior)
  - No communications with Nadia Ostrova in the past
    6 months (unusually sparse for colleagues who share
    a department)

  Browser History:
  - Art authentication databases, auction records,
    scholarly archives — routine for his role
  - No suspicious searches

ENCRYPTED PARTITION — "Insurance":
  Hidden VeraCrypt volume, 2GB, passphrase recovered
  from a handwritten note taped inside Webb's desk
  drawer (passphrase: "Rembrandt1606")

  Contents: 47 files, organised by date (2019-2026)

  FILE STRUCTURE:
  /Insurance/
  ├── 2019/
  │   ├── Client_A_Mesopotamian_Cylinder_Seal.pdf
  │   ├── Client_A_Payment_Confirmation_£52,000.pdf
  │   └── Authentication_Certificate_SIGNED.pdf
  ├── 2020/
  │   ├── Client_B_Flemish_Panel_Painting.pdf
  │   ├── Client_B_Payment_Confirmation_£85,000.pdf
  │   ├── Client_C_Roman_Bronze_Figurine.pdf
  │   ├── Client_C_Payment_Confirmation_£48,000.pdf
  │   └── Authentication_Certificates_SIGNED.pdf
  ├── 2021/
  │   ├── Client_D_Ottoman_Manuscript.pdf
  │   ├── Client_D_Payment_Confirmation_£120,000.pdf
  │   ├── Client_E_Impressionist_Sketch.pdf
  │   ├── Client_E_Payment_Confirmation_£200,000.pdf
  │   └── Authentication_Certificates_SIGNED.pdf
  ├── 2022/
  │   ├── Client_F_Chinese_Jade_Bi_Disc.pdf
  │   ├── Client_F_Payment_Confirmation_£95,000.pdf
  │   ├── Client_G_Pre-Raphaelite_Oil.pdf
  │   ├── Client_G_Payment_Confirmation_£175,000.pdf
  │   └── Petrov_K_Correspondence.pdf  *** FLAG ***
  ├── ...
  └── 2026/
      ├── Active_Clients_List.pdf
      └── Total_Received_Summary.pdf

  SELECTED FILE CONTENTS:

  Total_Received_Summary.pdf:
  ┌─────────────────────────────────────────────────┐
  │ PERSONAL RECORD — NOT FOR DISTRIBUTION           │
  │                                                   │
  │ Total authentication fees received               │
  │ (off-books, 2019-2026):          £1,247,000      │
  │                                                   │
  │ Items authenticated:              23              │
  │ Clients served:                   11              │
  │ Items later flagged by third      0               │
  │ parties:                                          │
  │                                                   │
  │ Note: This file is my insurance. If anything      │
  │ happens to me, the solicitor has instructions     │
  │ to release this archive to the Metropolitan       │
  │ Police Art and Antiquities Unit.                  │
  │ — M.W.                                           │
  └─────────────────────────────────────────────────┘

  Petrov_K_Correspondence.pdf (excerpt):
  ┌─────────────────────────────────────────────────┐
  │ From: K. Petrov (encrypted email, ProtonMail)    │
  │ To: M. Webb (personal email)                     │
  │ Date: 14 March 2022                              │
  │                                                   │
  │ Marcus — the Hale consignment will come to you   │
  │ through normal channels. Provenance package is    │
  │ attached. Standard terms apply. I trust your      │
  │ professional judgment will find everything in     │
  │ order. — K.P.                                    │
  │                                                   │
  │ [Webb's annotation: "Hale/Vermeer — authenticated│
  │ HONESTLY. The painting is genuine. I did not      │
  │ fabricate anything for this piece. But the        │
  │ provenance Petrov supplied is fabricated. I       │
  │ authenticated the PAINTING, not the PROVENANCE.  │
  │ The distinction matters. — M.W."]                │
  └─────────────────────────────────────────────────┘

  Active_Clients_List.pdf:
  - 11 client pseudonyms (A through K)
  - Client pseudonyms cross-reference to separate
    contact files (also encrypted, decryption ongoing)
  - Client K identified as Konstantin Petrov
```

## Hidden Significance

### What It Actually Proves
This evidence reveals the victim's secret life and creates a major red herring:

1. **Webb was running a provenance laundering business** — 23 items authenticated for £1.247 million over seven years. He was certifying stolen or illegally obtained art as legitimate for paying clients.
2. **His "insurance" file** — Webb knew what he was doing was criminal and kept records as leverage in case he was ever threatened. This makes his death look like a professional hit.
3. **The Petrov connection** — Webb knew Petrov, knew the Vermeer's provenance was fabricated, but insists he authenticated the painting itself honestly. This is TRUE — the painting WAS genuine when he examined it.
4. **Webb's annotation is critical** — "I authenticated the PAINTING, not the PROVENANCE." This means Webb's authentication of the Vermeer as genuine was correct. The forgery swap happened AFTER his examination.
5. **The misdirection** — These files make it look like Webb was killed by a criminal client (underworld retribution). Combined with doc-002 (burner phone threats), players may pursue a hitman theory. In reality, Dominic killed him during a panicked confrontation about the forgery.

### Connected Evidence
- doc-002 — Webb's burner phone texts from threatening clients strengthen the false underworld-retribution theory
- uv-001 — the painting was genuine when Webb authenticated it; the swap happened afterward
- forensic-002 — Webb died at 7:20 PM, before the blackout, inconsistent with a coordinated underworld operation

### Red Herring?
- [ ] Yes
- [x] No — genuine clue (critical path, but PART of the information creates a red herring trail toward underworld retribution)

## Visual (Optional)

**Image Prompt:**
> Photograph of a laptop screen displaying a file directory with folder names and dates. A forensic examiner's gloved hands are visible on the keyboard. The screen shows a dark terminal-style interface with the file tree structure. An evidence tag is attached to the laptop. Dim lab lighting, blue screen glow. Photorealistic.
