#!/usr/bin/env bash
set -euo pipefail

# Validate a caseboard case for completeness and consistency.
# Usage: bash scripts/validate-case.sh cases/{case-name}
# Or:    bash scripts/validate-case.sh cases/{case-name}/validation.md

CASE_PATH="$1"

# If pointed at validation.md, go up to the case dir
if [[ "$CASE_PATH" == */validation.md ]]; then
  CASE_PATH="$(dirname "$CASE_PATH")"
fi

if [[ ! -d "$CASE_PATH" ]]; then
  echo "ERROR: Case directory not found: $CASE_PATH"
  exit 1
fi

CASE_NAME="$(basename "$CASE_PATH")"
VALIDATION_FILE="$CASE_PATH/validation.md"
CASE_FILE="$CASE_PATH/case.md"
KM_FILE="$CASE_PATH/knowledge-matrix.md"

ERRORS=0
WARNINGS=0

err() { echo "  FAIL: $1"; ((ERRORS++)); }
warn() { echo "  WARN: $1"; ((WARNINGS++)); }
pass() { echo "  PASS: $1"; }

echo "============================================"
echo "  CASEBOARD CASE VALIDATOR"
echo "  Case: $CASE_NAME"
echo "============================================"
echo ""

# ── 1. Structure Check ──────────────────────────────────────────────

echo "── Structure ──"

if [[ -f "$CASE_FILE" ]]; then
  pass "case.md exists"
else
  err "case.md missing"
fi

if [[ -f "$KM_FILE" ]]; then
  pass "knowledge-matrix.md exists"
else
  err "knowledge-matrix.md missing"
fi

if [[ -f "$VALIDATION_FILE" ]]; then
  pass "validation.md exists"
else
  err "validation.md missing"
fi

# Check suspects
SUSPECT_COUNT=0
if [[ -d "$CASE_PATH/suspects" ]]; then
  SUSPECT_COUNT=$(find "$CASE_PATH/suspects" -name "*.md" ! -name "_template.md" | wc -l | tr -d ' ')
  if [[ "$SUSPECT_COUNT" -gt 0 ]]; then
    pass "suspects/ has $SUSPECT_COUNT profile(s)"
  else
    err "suspects/ directory exists but has no profiles"
  fi
else
  err "suspects/ directory missing"
fi

# Check evidence
EVIDENCE_COUNT=0
if [[ -d "$CASE_PATH/evidence" ]]; then
  EVIDENCE_COUNT=$(find "$CASE_PATH/evidence" -name "*.md" ! -name "_template.md" | wc -l | tr -d ' ')
  if [[ "$EVIDENCE_COUNT" -gt 0 ]]; then
    pass "evidence/ has $EVIDENCE_COUNT item(s)"
  else
    err "evidence/ directory exists but has no items"
  fi
else
  err "evidence/ directory missing"
fi

# Check locations
LOCATION_COUNT=0
if [[ -d "$CASE_PATH/locations" ]]; then
  LOCATION_COUNT=$(find "$CASE_PATH/locations" -name "*.md" ! -name "_template.md" | wc -l | tr -d ' ')
  if [[ "$LOCATION_COUNT" -gt 0 ]]; then
    pass "locations/ has $LOCATION_COUNT location(s)"
  else
    err "locations/ directory exists but has no files"
  fi
else
  err "locations/ directory missing"
fi

echo ""

# ── 2. Validation Checklist ─────────────────────────────────────────

echo "── Validation Checklist ──"

if [[ -f "$VALIDATION_FILE" ]]; then
  TOTAL_CHECKS=$(grep -c '^\- \[' "$VALIDATION_FILE" 2>/dev/null || echo 0)
  PASSING=$(grep -c '^\- \[x\]' "$VALIDATION_FILE" 2>/dev/null || echo 0)
  FAILING=$((TOTAL_CHECKS - PASSING))

  echo "  Checks: $PASSING / $TOTAL_CHECKS passing"

  if [[ "$FAILING" -gt 0 ]]; then
    echo "  Failing checks:"
    grep '^\- \[ \]' "$VALIDATION_FILE" | while IFS= read -r line; do
      check_name=$(echo "$line" | sed 's/^- \[ \] \*\*\([^*]*\)\*\*.*/\1/')
      echo "    [ ] $check_name"
    done
  fi

  # Check status field
  STATUS=$(grep '^\*\*Status\*\*:' "$VALIDATION_FILE" 2>/dev/null | sed 's/.*`\([^`]*\)`.*/\1/' || echo "NOT FOUND")
  echo "  Status: $STATUS"

  if [[ "$STATUS" == "PASS" || "$STATUS" == "OVERRIDE" ]]; then
    pass "Validation status is $STATUS"
  elif [[ "$STATUS" == "INCOMPLETE" ]]; then
    err "Validation status is INCOMPLETE"
  else
    err "Validation status not found or invalid: $STATUS"
  fi
else
  err "Cannot check validation — validation.md missing"
fi

echo ""

# ── 3. Content Completeness ─────────────────────────────────────────

echo "── Content Completeness ──"

# Check case.md has solution filled in
if [[ -f "$CASE_FILE" ]]; then
  if grep -q '{TITLE}' "$CASE_FILE" 2>/dev/null; then
    err "case.md still has {TITLE} placeholder"
  else
    pass "case.md title filled in"
  fi

  if grep -q '^\*\*Culprit\*\*:.*{name}' "$CASE_FILE" 2>/dev/null; then
    err "case.md culprit not filled in"
  else
    pass "case.md culprit defined"
  fi

  if grep -q '^## Reveal Script' "$CASE_FILE" 2>/dev/null; then
    # Check there's content after the reveal script header
    REVEAL_LINES=$(awk '/^## Reveal Script/{found=1; next} found{print}' "$CASE_FILE" | grep -c '[a-zA-Z]' 2>/dev/null || echo 0)
    if [[ "$REVEAL_LINES" -gt 0 ]]; then
      pass "Reveal script has content ($REVEAL_LINES lines)"
    else
      err "Reveal script section is empty"
    fi
  else
    err "No reveal script section in case.md"
  fi
fi

# Check suspect profiles for completeness
if [[ -d "$CASE_PATH/suspects" ]]; then
  for suspect_file in "$CASE_PATH/suspects"/*.md; do
    [[ "$(basename "$suspect_file")" == "_template.md" ]] && continue
    [[ ! -f "$suspect_file" ]] && continue
    suspect_name=$(basename "$suspect_file" .md)

    if grep -q '{NAME}' "$suspect_file" 2>/dev/null; then
      err "Suspect $suspect_name still has {NAME} placeholder"
    fi

    if ! grep -q '## Interview Behavior' "$suspect_file" 2>/dev/null; then
      err "Suspect $suspect_name missing Interview Behavior section"
    fi

    if ! grep -q '### Tell Signs' "$suspect_file" 2>/dev/null; then
      warn "Suspect $suspect_name missing Tell Signs"
    fi
  done
fi

# Check evidence for content
if [[ -d "$CASE_PATH/evidence" ]]; then
  for ev_file in "$CASE_PATH/evidence"/*.md; do
    [[ "$(basename "$ev_file")" == "_template.md" ]] && continue
    [[ ! -f "$ev_file" ]] && continue
    ev_name=$(basename "$ev_file" .md)

    if grep -q '{TITLE}' "$ev_file" 2>/dev/null; then
      err "Evidence $ev_name still has {TITLE} placeholder"
    fi

    if ! grep -q '### What the Player Sees' "$ev_file" 2>/dev/null; then
      err "Evidence $ev_name missing player-visible content"
    fi
  done
fi

# Check knowledge matrix has content beyond template
if [[ -f "$KM_FILE" ]]; then
  KM_ROWS=$(grep -c '^|' "$KM_FILE" 2>/dev/null || echo 0)
  if [[ "$KM_ROWS" -gt 6 ]]; then
    pass "Knowledge matrix has content ($KM_ROWS table rows)"
  else
    warn "Knowledge matrix looks sparse ($KM_ROWS table rows — may still be template)"
  fi
fi

echo ""

# ── 4. Metadata Check ───────────────────────────────────────────────

echo "── Metadata ──"

for md_file in $(find "$CASE_PATH" -name "*.md" ! -name "_template.md" ! -name "README.md"); do
  fname=$(echo "$md_file" | sed "s|$CASE_PATH/||")

  if ! head -1 "$md_file" | grep -q '^---$' 2>/dev/null; then
    warn "$fname missing YAML frontmatter"
    continue
  fi

  if ! grep -q '^about:' "$md_file" 2>/dev/null; then
    warn "$fname missing 'about' in frontmatter"
  fi

  if grep -q 'YYYY-MM-DD' "$md_file" 2>/dev/null; then
    warn "$fname has placeholder date (YYYY-MM-DD)"
  fi
done

echo ""

# ── Summary ──────────────────────────────────────────────────────────

echo "============================================"
echo "  SUMMARY"
echo "============================================"
echo "  Suspects: $SUSPECT_COUNT"
echo "  Evidence: $EVIDENCE_COUNT"
echo "  Locations: $LOCATION_COUNT"
echo "  Errors:   $ERRORS"
echo "  Warnings: $WARNINGS"
echo ""

if [[ "$ERRORS" -gt 0 ]]; then
  echo "  RESULT: FAIL ($ERRORS errors)"
  exit 1
else
  if [[ "$WARNINGS" -gt 0 ]]; then
    echo "  RESULT: PASS (with $WARNINGS warnings)"
  else
    echo "  RESULT: PASS"
  fi
  exit 0
fi
