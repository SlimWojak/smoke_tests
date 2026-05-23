#!/usr/bin/env bash
# Generate MCP config from .env (keeps PAT out of git)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="$ROOT/.env"
PROJECT_OUT="$ROOT/.cursor/mcp.json"
GLOBAL_OUT="$HOME/.cursor/mcp.json"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing .env — copy .env.example first" >&2
  exit 1
fi

# shellcheck disable=SC1091
source "$ENV_FILE"
: "${GITHUB_PAT:?GITHUB_PAT not set in .env}"

write_config() {
  local out="$1"
  mkdir -p "$(dirname "$out")"
  cat > "$out" <<EOF
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer ${GITHUB_PAT}",
        "X-MCP-Toolsets": "default,projects"
      }
    }
  }
}
EOF
  echo "  wrote $out"
}

echo "=== MCP config sync ==="
write_config "$PROJECT_OUT"

# Optional: also write global if empty or user passes --global
if [[ "${1:-}" == "--global" ]] || [[ ! -s "$GLOBAL_OUT" ]] || [[ "$(cat "$GLOBAL_OUT" 2>/dev/null)" == '{"mcpServers": {}}' ]]; then
  write_config "$GLOBAL_OUT"
else
  echo "  skip global ($GLOBAL_OUT already has servers; use --global to overwrite)"
fi

echo ""
echo "Next:"
echo "  1. Settings → MCP → enable 'github' (project) if toggled off"
echo "  2. Fix red 'GitHub MCP' PLUGIN — see docs/mcp-troubleshooting.md"
echo "  3. Reload MCP or restart Cursor"
