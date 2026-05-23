# GitHub Projects + PAT — read this first

## Why your fine-grained PAT still can't see Projects

GitHub documents this explicitly: **fine-grained PATs cannot access Projects owned by a user account.** Repo permissions (Issues, Contents, etc.) are separate from Projects API access.

Your `smoke-test` board exists in the UI, but neither Cursor MCP nor `gh api graphql` can read it until you use a **classic PAT**.

## Fix (5 minutes)

1. Go to [github.com/settings/tokens/new](https://github.com/settings/tokens/new) (**Tokens classic**, not fine-grained)
2. Note: `Cursor smoke-test`
3. Scopes to tick:
   - `repo`
   - `read:project`
   - `project` (needed to move cards / add items via API)
4. Generate → paste into `.env` as `GITHUB_PAT`
5. Run:

```bash
./scripts/setup-mcp.sh
```

6. Reload MCP in Cursor (Settings → MCP → github should be green)

## Verify it worked

```bash
source .env && export GH_TOKEN="$GITHUB_PAT"
gh api graphql -f query='query { viewer { projectsV2(first:5) { nodes { number title } } } }'
```

You should see `smoke-test` in the list (no FORBIDDEN errors).

## Save your project number

From the board URL `https://github.com/users/SlimWojak/projects/N`:

```bash
mkdir -p .tapestry
cat > .tapestry/project.json <<'EOF'
{
  "owner": "SlimWojak",
  "repo": "smoke_tests",
  "projectNumber": N,
  "projectUrl": "https://github.com/users/SlimWojak/projects/N"
}
EOF
```

Replace `N` with your project number.

## What works before vs after

| Capability | Fine-grained PAT | Classic PAT + project scopes |
| --- | --- | --- |
| Issues, labels, comments | ✓ | ✓ |
| Read Project board | ✗ | ✓ |
| Add issues to board | ✗ | ✓ |
| Move Status columns | ✗ | ✓ |
| Cursor GitHub MCP `projects_*` tools | ✗ | ✓ |

## Manual board setup (do once, even before PAT fix)

On your **smoke-test** project:

1. **+ Add item** → search existing issues → add #1–#6
2. Default **Status** field: Todo | In Progress | Done
3. Optional: rename columns in project settings to match manifest (`Backlog`, `Design`, `Wiring`, `Smoke Test`, `Done`)

The agent can still **comment on issues** and **sync from manifest** without Projects API — see `scripts/spec-sync.sh`.
