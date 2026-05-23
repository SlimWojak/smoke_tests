export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export function githubMcpServer() {
  const pat = requireEnv("GITHUB_PAT");
  return {
    name: "github",
    url: "https://api.githubcopilot.com/mcp/",
    headers: { Authorization: `Bearer ${pat}` },
  } as const;
}
