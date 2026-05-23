import { Agent, CursorAgentError } from "@cursor/sdk";
import { githubMcpServer, requireEnv } from "./env.js";

const owner = process.env.GITHUB_OWNER ?? "SlimWojak";

const prompt = `
Use the GitHub MCP projects tools to list open projects for owner "${owner}".

Steps:
1. Call projects_list with method list_projects for owner "${owner}".
2. Summarize project titles, numbers, and open/closed state.
3. If no projects exist, say so clearly.

Do not use gh CLI — use MCP tools only.
`.trim();

try {
  await using agent = await Agent.create({
    apiKey: requireEnv("CURSOR_API_KEY"),
    model: { id: "composer-2.5" },
    local: { cwd: process.cwd(), settingSources: [] },
    mcpServers: [githubMcpServer()],
  });

  const run = await agent.send(prompt);
  console.log("run.id:", run.id);
  console.log("agent.id:", agent.agentId);

  for await (const event of run.stream()) {
    if (event.type === "assistant") {
      for (const block of event.message.content) {
        if (block.type === "text") process.stdout.write(block.text);
      }
    }
  }

  const result = await run.wait();
  if (result.status === "error") {
    console.error("\nRun failed:", result.id);
    process.exit(2);
  }
} catch (err) {
  if (err instanceof CursorAgentError) {
    console.error("Startup failed:", err.message, "retryable=", err.isRetryable);
    process.exit(1);
  }
  throw err;
}
