# Track B — GitHub MCP in Cursor IDE

Use this track when you want the **in-IDE agent** (Composer) to drive GitHub Projects directly via MCP tools — no SDK script required.

## Official GitHub MCP server

Docs: [github/github-mcp-server — install in Cursor](https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-cursor.md)

Projects toolset exposes three tools:

| Tool | Scope | Purpose |
| --- | --- | --- |
| `projects_list` | `read:project` | List projects, fields, items, status updates |
| `projects_get` | `read:project` | Get single project / item / field details |
| `projects_write` | `project` | Add/update/delete items, status updates |

## PAT scopes

Your current `gh auth status` token has `repo`, `read:org`, `gist`, `workflow` — **not** Projects scopes.

Create a classic PAT or fine-grained token with:

- **Read tests:** `read:project`
- **Write tests (S2–S4):** `project` (classic) or Projects read/write (fine-grained)

Store it in `.env` as `GITHUB_PAT` (never commit).

## Setup (hosted — recommended)

Add to **project** config (copy from example, substitute token):

```bash
cp mcp/mcp.json.example .cursor/mcp.json
# edit .cursor/mcp.json — replace YOUR_GITHUB_PAT or use env var substitution if your Cursor version supports it
```

Or add globally in `~/.cursor/mcp.json` if you want GitHub MCP everywhere.

Restart Cursor (or reload MCP). Confirm the `github` server shows green in **Settings → MCP**.

## Setup (local Docker — alternative)

Requires Docker Desktop. See upstream install guide for the `ghcr.io/github/github-mcp-server` image.

## Running scenarios

1. Open this repo in Cursor
2. Ensure GitHub MCP is connected
3. Open [`experiments/scenarios.md`](../experiments/scenarios.md)
4. Paste scenario prompts into Composer agent mode
5. Record results in `results/` from [`TEMPLATE.md`](../results/TEMPLATE.md)

## What to watch for

- **Field IDs:** `projects_list` with `list_project_items` needs `fields` IDs or you only get titles. Ask the agent to list fields first, then re-query items.
- **Owner type:** pass `owner` and optionally `owner_type` (`user` vs `org`) when ambiguous.
- **No SDK overhead:** great for exploration; harder to reproduce exactly unless you save prompts and tool traces.
- **Human in the loop:** natural for S4-style workflows where you want to approve each mutation.

## SDK + MCP hybrid (Track A overlap)

The SDK can attach the same GitHub MCP server inline on `Agent.create()` — see [`sdk/README.md`](../sdk/README.md). Compare:

- IDE MCP = interactive, uses your Cursor session
- SDK inline MCP = scripted, headless, CI-friendly
