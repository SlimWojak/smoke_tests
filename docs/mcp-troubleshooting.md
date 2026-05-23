# GitHub MCP red dot — troubleshooting

Your **classic PAT works**. We verified it with curl and `gh api` — Projects, issues, everything responds.

The red dot is a **Cursor connection** problem, not a token permissions problem.

## Two different "GitHub" entries in Cursor

Cursor often shows **two** GitHub MCP servers. They are not the same:

| Name in Settings | Internal ID | Config source |
| --- | --- | --- |
| **GitHub MCP** (plugin) | `plugin-github-github` | Cursor GitHub plugin / UI auth |
| **github** (project) | `project-0-smoke_tests-github` | `.cursor/mcp.json` in this repo |

Your Cursor logs show the **plugin** failing with:

```
Authorization header is badly formatted
```

That means the plugin's stored auth is empty, malformed, or has a double `Bearer` prefix — **not** that your PAT scopes are wrong.

## Fix A — Configure the GitHub plugin (most likely what you're seeing)

1. **Settings → MCP** (or Tools & Integrations → MCP)
2. Find **GitHub MCP** (the one that's red)
3. Click the **pencil / edit** icon
4. Paste your classic PAT as the **raw token only**:

   ```
   ghp_xxxxxxxxxxxx
   ```

   Do **not** include `Bearer ` — Cursor adds that automatically. Including it causes `badly formatted`.

5. Save → **Reload** that server (or restart Cursor)

Alternatively use **Connect with GitHub** OAuth if offered — that bypasses PAT paste issues.

## Fix B — Use project config only (disable broken plugin)

If the plugin keeps failing, rely on `.cursor/mcp.json`:

```bash
./scripts/setup-mcp.sh
```

Then in Settings → MCP:

- **Disable** or remove the broken **GitHub MCP** plugin entry
- **Enable** the project-level **github** entry (from `smoke_tests/.cursor/mcp.json`)
- Reload

## Fix C — Docker local server (fallback)

If hosted HTTP keeps failing:

```json
{
  "mcpServers": {
    "github": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "GITHUB_PERSONAL_ACCESS_TOKEN", "ghcr.io/github/github-mcp-server"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_..."
      }
    }
  }
}
```

Requires Docker Desktop running.

## Verify PAT independently (should pass)

```bash
source .env && export GH_TOKEN="$GITHUB_PAT"
gh api graphql -f query='query { viewer { login projectsV2(first:3) { nodes { number title } } } }'
```

HTTP probe (optional):

```bash
curl -sS -o /dev/null -w "%{http_code}\n" \
  -H "Authorization: Bearer $GITHUB_PAT" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"t","version":"1"}}}' \
  https://api.githubcopilot.com/mcp/
```

Expect `200`.

## Check Cursor logs yourself

```bash
ls -t ~/Library/Application\ Support/Cursor/logs | head -1
# then open: .../window*/exthost/anysphere.cursor-mcp/MCP\ plugin-github-github*.log
```

Look for `badly formatted`, `400`, or `401`.

## What "green" looks like

When working, Composer Agent should list tools like `projects_list`, `projects_get`, `issues_list`, etc. under Available Tools.

Test prompt:

```
Use GitHub MCP to list items on SlimWojak project #3 with Status values.
```

Should match the 6 cards we wired earlier.
