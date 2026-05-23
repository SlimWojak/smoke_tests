#!/usr/bin/env bash
# Create Tapestry component issues only (works with repo-scoped PAT).
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -f .env ]]; then set -a; source .env; set +a; fi
: "${GITHUB_PAT:?Set GITHUB_PAT in .env}"
export GH_TOKEN="$GITHUB_PAT"

OWNER="${GITHUB_OWNER:-SlimWojak}"
REPO="${GITHUB_REPO:-smoke_tests}"

declare -a COMPONENTS=(
  "BRAIN|Orchestrator stub — risk gate + order routing"
  "RIVER|Mock tick stream — deterministic data ingress"
  "BROKER|Paper execution gateway"
  "CARTRIDGE|Strategy plugin slot (mean-reversion-v0)"
  "LEDGER|Fill audit trail + position snapshot"
  "PLUMB|Validate manifest.yaml pipes match contracts"
)

echo "→ Creating issues on $OWNER/$REPO"
for entry in "${COMPONENTS[@]}"; do
  IFS='|' read -r name body <<< "$entry"
  title="[$name] Smoke component"
  if gh issue list --repo "$OWNER/$REPO" --search "$title in:title" --json title --jq '.[].title' | grep -qxF "$title"; then
    echo "  skip (exists): $title"
    continue
  fi
  url=$(gh issue create --repo "$OWNER/$REPO" --title "$title" --body "$body

Part of the disposable **Tapestry** trading ecosystem smoke test.
See \`ecosystem/manifest.yaml\` for topology.")
  echo "  $url"
done

echo ""
echo "→ Manual step: create a user Project board named 'Tapestry Smoke'"
echo "  https://github.com/users/$OWNER/projects/new"
echo "  Add the issues above — then run: npm run orchestrate:tapestry (from sdk/)"
