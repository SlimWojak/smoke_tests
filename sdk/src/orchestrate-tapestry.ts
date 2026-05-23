import { Agent, CursorAgentError } from "@cursor/sdk";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { githubMcpServer, requireEnv } from "./env.js";

const root = join(import.meta.dirname, "../..");
const metaPath = join(root, ".tapestry/project.json");

const projectMeta = existsSync(metaPath)
  ? JSON.parse(readFileSync(metaPath, "utf8"))
  : { owner: "SlimWojak", projectNumber: null, projectUrl: "(run scripts/bootstrap-github.sh first)" };

const prompt = `
You are coordinating the **Tapestry** disposable trading ecosystem smoke test.

Context:
- Git repo defines component structure under ecosystem/ (BRAIN, RIVER, BROKER, CARTRIDGE, LEDGER)
- GitHub Project is the coordination board
- Owner: ${projectMeta.owner}
- Project: #${projectMeta.projectNumber ?? "?"} — ${projectMeta.projectUrl}

Tasks:
1. Use GitHub MCP projects tools to list project items for this board (include Status field values — fetch field IDs first if needed).
2. Summarize which components are on the board and their status.
3. If any issue titled [PLUMB] is still in Backlog/Todo, suggest moving it to "Wiring" (do not move unless you can confirm field IDs).
4. End with a one-paragraph read on how well Git structure + Project board align.

Use MCP only — no gh CLI.
`.trim();

try {
  await using agent = await Agent.create({
    apiKey: requireEnv("CURSOR_API_KEY"),
    model: { id: "composer-2.5" },
    local: { cwd: root, settingSources: [] },
    mcpServers: [githubMcpServer()],
  });

  console.log("=== Tapestry orchestration (SDK + GitHub MCP) ===\n");

  const run = await agent.send(prompt);
  console.log("run.id:", run.id, "| agent:", agent.agentId, "\n");

  for await (const event of run.stream()) {
    if (event.type === "assistant") {
      for (const block of event.message.content) {
        if (block.type === "text") process.stdout.write(block.text);
      }
    }
  }

  const result = await run.wait();
  console.log("\n\n--- status:", result.status, "---");
  process.exit(result.status === "error" ? 2 : 0);
} catch (err) {
  if (err instanceof CursorAgentError) {
    console.error("Startup failed:", err.message);
    process.exit(1);
  }
  throw err;
}
