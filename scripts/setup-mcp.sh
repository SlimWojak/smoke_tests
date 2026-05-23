#!/usr/bin/env bash
# Generate .cursor/mcp.json from .env (keeps PAT out of git)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="$ROOT/.env"
OUT="$ROOT/.cursor/mcp.json"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing .env — copy .env.example first" >&2
  exit 1
fi

# shellcheck disable=SC1091
source "$ENV_FILE"
: "${GITHUB_PAT:?GITHUB_PAT not set in .env}"

mkdir -p "$ROOT/.cursor"
cat > "$OUT" <<EOF
{
  "mcpServers": {
    "github": {
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer ${GITHUB_PAT}"
      }
    }
  }
}
EOF

echo "Wrote $OUT — reload MCP in Cursor (Settings → MCP)"
