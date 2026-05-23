#!/usr/bin/env bash
# Agentic plumber (phase 1): sync ecosystem/manifest.yaml → GitHub issue comments.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -f .env ]]; then set -a; source .env; set +a; fi
export GH_TOKEN="${GITHUB_PAT:-$(gh auth token 2>/dev/null || true)}"
: "${GH_TOKEN:?Need GITHUB_PAT in .env or gh auth login}"

OWNER="${GITHUB_OWNER:-SlimWojak}"
REPO="${GITHUB_REPO:-smoke_tests}"

echo "=== Spec sync: manifest → issues ==="

ensure_label() {
  local name="$1" color="$2" desc="$3"
  gh label create "$name" --repo "$OWNER/$REPO" --color "$color" --description "$desc" 2>/dev/null || true
}

ensure_label "wired" "0E8A16" "Has code stub"
ensure_label "stub" "FBCA04" "Spec only"

sync_component() {
  local key="$1"
  local prefix="$2"
  local path="ecosystem/components/${key}"
  local has_code="no"
  local files=""

  if compgen -G "${path}/*.ts" > /dev/null; then
    has_code="yes"
    files=$(basename -a "${path}"/*.ts 2>/dev/null | tr '\n' ', ' | sed 's/, $//')
  fi

  local issue_num
  issue_num=$(gh issue list --repo "$OWNER/$REPO" --search "${prefix} in:title" --json number --jq '.[0].number')

  local body
  body="## 🤖 Agentic plumber report

**Spec:** \`ecosystem/manifest.yaml\` → component \`${key}\`
**Path:** \`${path}/\`
**Code stub:** ${has_code}${files:+ (\`${files}\`)}

---
_Auto-synced by \`scripts/spec-sync.sh\`_"

  gh issue comment "$issue_num" --repo "$OWNER/$REPO" --body "$body"
  echo "  ✓ #$issue_num $prefix — code=$has_code"

  if [[ "$has_code" == "yes" ]]; then
    gh issue edit "$issue_num" --repo "$OWNER/$REPO" --add-label "wired" --remove-label "stub" 2>/dev/null || \
      gh issue edit "$issue_num" --repo "$OWNER/$REPO" --add-label "wired"
  else
    gh issue edit "$issue_num" --repo "$OWNER/$REPO" --add-label "stub" --remove-label "wired" 2>/dev/null || \
      gh issue edit "$issue_num" --repo "$OWNER/$REPO" --add-label "stub"
  fi
}

sync_component "brain" "[BRAIN]"
sync_component "river" "[RIVER]"
sync_component "broker" "[BROKER]"
sync_component "cartridge" "[CARTRIDGE]"
sync_component "ledger" "[LEDGER]"

pipe_count=$(grep -c "^  - from:" ecosystem/manifest.yaml || true)
plumb_num=$(gh issue list --repo "$OWNER/$REPO" --search "[PLUMB] in:title" --json number --jq '.[0].number')
gh issue comment "$plumb_num" --repo "$OWNER/$REPO" --body "## 🤖 Agentic plumber report

**Spec check:** \`ecosystem/manifest.yaml\` defines **${pipe_count} pipes**.
**Contracts:** \`ecosystem/contracts/events.ts\`

Run local smoke: \`npx tsx ecosystem/smoke-run.ts\`

Next: add issues #1–#6 to **smoke-test** Project, then switch to classic PAT for board control."
echo "  ✓ #$plumb_num [PLUMB]"

echo ""
echo "Done → https://github.com/$OWNER/$REPO/issues"
