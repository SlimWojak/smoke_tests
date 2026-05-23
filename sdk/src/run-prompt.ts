import { Agent, CursorAgentError } from "@cursor/sdk";
import { githubMcpServer, requireEnv } from "./env.js";

const prompt = process.argv.slice(2).join(" ").trim();
if (!prompt) {
  console.error("Usage: npm run smoke:prompt -- \"your prompt here\"");
  process.exit(1);
}

try {
  await using agent = await Agent.create({
    apiKey: requireEnv("CURSOR_API_KEY"),
    model: { id: "composer-2.5" },
    local: { cwd: process.cwd(), settingSources: [] },
    mcpServers: [githubMcpServer()],
  });

  const run = await agent.send(prompt);
  console.log("run.id:", run.id);

  for await (const event of run.stream()) {
    if (event.type === "assistant") {
      for (const block of event.message.content) {
        if (block.type === "text") process.stdout.write(block.text);
      }
    }
  }

  const result = await run.wait();
  process.exit(result.status === "error" ? 2 : 0);
} catch (err) {
  if (err instanceof CursorAgentError) {
    console.error("Startup failed:", err.message);
    process.exit(1);
  }
  throw err;
}
