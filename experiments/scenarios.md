# Smoke test scenarios

Run each scenario on **both** tracks. Use the same GitHub org/user and project so results are comparable.

Replace placeholders before running:

- `OWNER` — GitHub user or org (e.g. `SlimWojak`)
- `PROJECT_NUMBER` — existing Projects v2 board number
- `REPO` — repo to link items from (e.g. `smoke_tests`)

## S0 — Connectivity

**Prompt / goal:** Confirm GitHub Projects tools are reachable.

- List open projects for `OWNER`
- Expected: at least one project returned, or a clear empty-state error

**Pass criteria:** Tool call succeeds; no auth scope errors.

---

## S1 — Read board state

**Prompt / goal:** Understand current project layout.

- Get project metadata (title, fields, views if exposed)
- List project items with Status field values (pass `fields` IDs when listing items — MCP docs warn titles-only without field IDs)
- Expected: items with status labels, not just bare titles

**Pass criteria:** Agent returns structured summary of columns/statuses and item counts.

---

## S2 — Add an item

**Prompt / goal:** Link an existing issue or PR to the board.

- Create or pick an open issue in `REPO`
- Add it to project `PROJECT_NUMBER` under `OWNER`
- Set Status to a non-default column (e.g. "In Progress" or equivalent)

**Pass criteria:** Item appears on board with correct status. Verify in GitHub UI.

---

## S3 — Update item status

**Prompt / goal:** Move an item between columns.

- Pick an existing project item
- Update its Status field to a different value
- Re-list items filtered to that status

**Pass criteria:** Status change visible in UI and in a follow-up list call.

---

## S4 — Multi-step orchestration

**Prompt / goal:** Simulate a lightweight workflow.

> "List all items in Status 'Todo'. For each item linked to an open issue in `REPO`, add a comment summarizing what blockers might exist based on the issue body. Then move items with no blockers to 'In Progress'."

**Pass criteria:** Agent completes without manual tool invocation; document how many round-trips / tool calls each track needed.

---

## S5 — Error handling

**Prompt / goal:** Observe failure modes.

- Try to add a non-existent issue number to the project
- Try to update an item with an invalid field ID

**Pass criteria:** Graceful error messages; no silent success.

---

## Notes to capture per run

See [`results/TEMPLATE.md`](../results/TEMPLATE.md). At minimum:

- Track (SDK / MCP)
- Scenario ID
- Model (`composer-2.5`)
- Tool calls observed (count + names)
- Wall-clock time
- Subjective: prompt complexity, debuggability, would-use-again (Y/N)
