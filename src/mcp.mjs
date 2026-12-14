// Local, read-only MCP stdio adapter. No network or access to the enquiry inbox.
import { createInterface } from "node:readline";
import { readFileSync } from "node:fs";
const { services } = JSON.parse(
  readFileSync(new URL("../services.json", import.meta.url)),
);
const ids = services.map((s) => new URL(s.url).pathname.slice(1));
const tools = [
  {
    name: "list_services",
    description: "List ImmutableOps service IDs, names and summaries.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "consultation_link",
    description:
      "Return a service description and its public consultation form for the user to review. Does not book or send anything.",
    inputSchema: {
      type: "object",
      properties: { service: { type: "string", enum: ids } },
      required: ["service"],
      additionalProperties: false,
    },
  },
].map((t) => ({
  ...t,
  annotations: { readOnlyHint: true, openWorldHint: false },
}));
const content = (value) => ({
  content: [{ type: "text", text: JSON.stringify(value) }],
});
export function handle(message) {
  const { id, method, params } = message ?? {};
  const error = (code, message) => ({
    jsonrpc: "2.0",
    id: id ?? null,
    error: { code, message },
  });
  if (message?.jsonrpc !== "2.0" || typeof method !== "string")
    return error(-32600, "Invalid request");
  if (id === undefined) return;
  let result;
  switch (method) {
    case "initialize":
      result = {
        protocolVersion: "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "immutableops-directory", version: "1.0.0" },
      };
      break;
    case "ping":
      result = {};
      break;
    case "tools/list":
      result = { tools };
      break;
    case "tools/call": {
      const args = params?.arguments ?? {};
      if (params?.name === "list_services" && Object.keys(args).length === 0)
        result = content(
          services.map(({ name, summary, url }, i) => ({
            id: ids[i],
            name,
            summary,
            url,
          })),
        );
      else if (
        params?.name === "consultation_link" &&
        Object.keys(args).length === 1 &&
        ids.includes(args.service)
      )
        result = content(services[ids.indexOf(args.service)]);
      else return error(-32602, "Unknown tool or invalid service");
      break;
    }
    default:
      return error(-32601, "Method not found");
  }
  return { jsonrpc: "2.0", id, result };
}
if (import.meta.main) {
  for await (const line of createInterface({ input: process.stdin })) {
    let reply;
    try {
      reply = handle(JSON.parse(line));
    } catch {
      reply = {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      };
    }
    if (reply) process.stdout.write(JSON.stringify(reply) + "\n");
  }
}
