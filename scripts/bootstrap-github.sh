#!/usr/bin/env bash
# Bootstrap GitHub Project + component issues for the Tapestry smoke test.
# Usage: ./scripts/bootstrap-github.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

: "${GITHUB_PAT:?Set GITHUB_PAT in .env}"
export GH_TOKEN="$GITHUB_PAT"

OWNER="${GITHUB_OWNER:-SlimWojak}"
REPO="${GITHUB_REPO:-smoke_tests}"
PROJECT_TITLE="${PROJECT_TITLE:-Tapestry Smoke}"

echo "→ Resolving owner node id for $OWNER"
OWNER_ID=$(gh api graphql -f query='
  query($login: String!) {
    user(login: $login) { id }
  }' -f login="$OWNER" --jq '.data.user.id')

echo "→ Creating project: $PROJECT_TITLE"
if ! PROJECT_JSON=$(gh api graphql -f query='
  mutation($ownerId: ID!, $title: String!) {
    createProjectV2(input: { ownerId: $ownerId, title: $title }) {
      projectV2 { id number url }
    }
  }' -f ownerId="$OWNER_ID" -f title="$PROJECT_TITLE" 2>&1); then
  echo "  ⚠ Project creation failed (PAT needs Projects write). Creating issues only."
  echo "  See docs/projects-pat-setup.md"
  exec "$(dirname "$0")/bootstrap-issues.sh"
fi

PROJECT_ID=$(echo "$PROJECT_JSON" | jq -r '.data.createProjectV2.projectV2.id')
PROJECT_NUMBER=$(echo "$PROJECT_JSON" | jq -r '.data.createProjectV2.projectV2.number')
PROJECT_URL=$(echo "$PROJECT_JSON" | jq -r '.data.createProjectV2.projectV2.url')

echo "  Project #$PROJECT_NUMBER → $PROJECT_URL"

declare -a COMPONENTS=(
  "BRAIN|Orchestrator stub — risk gate + order routing"
  "RIVER|Mock tick stream — deterministic data ingress"
  "BROKER|Paper execution gateway"
  "CARTRIDGE|Strategy plugin slot (mean-reversion-v0)"
  "LEDGER|Fill audit trail + position snapshot"
  "PLUMB|Validate manifest.yaml pipes match contracts"
)

echo "→ Creating component issues"
for entry in "${COMPONENTS[@]}"; do
  IFS='|' read -r name body <<< "$entry"
  title="[$name] Smoke component"
  issue_url=$(gh issue create \
    --repo "$OWNER/$REPO" \
    --title "$title" \
    --body "$body

Part of the disposable **Tapestry** trading ecosystem smoke test.
See \`ecosystem/manifest.yaml\` for topology." \
    --label "tapestry-smoke" 2>/dev/null || \
  gh issue create \
    --repo "$OWNER/$REPO" \
    --title "$title" \
    --body "$body

Part of the disposable **Tapestry** trading ecosystem smoke test.
See \`ecosystem/manifest.yaml\` for topology.")

  issue_num=$(basename "$issue_url" | tr -d '#')
  echo "  Issue #$issue_num — $name"

  gh api graphql -f query='
    mutation($projectId: ID!, $contentId: ID!) {
      addProjectV2ItemById(input: { projectId: $projectId, contentId: $contentId }) {
        item { id }
      }
    }' -f projectId="$PROJECT_ID" -f contentId="$(gh api repos/"$OWNER"/"$REPO"/issues/"$issue_num" --jq .node_id)"
done

# Persist for SDK scripts / docs
mkdir -p .tapestry
cat > .tapestry/project.json <<EOF
{
  "owner": "$OWNER",
  "repo": "$REPO",
  "projectNumber": $PROJECT_NUMBER,
  "projectUrl": "$PROJECT_URL",
  "projectId": "$PROJECT_ID"
}
EOF

echo ""
echo "✓ Bootstrap complete"
echo "  Board: $PROJECT_URL"
echo "  Meta:  .tapestry/project.json"
