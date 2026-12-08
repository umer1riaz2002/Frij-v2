import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { FridgeStore } from "../storage/store.js";
import { getDbPath } from "./db-path.js";
import { summarizeFridge } from "../core/summary.js";

// create/open fridge database
const store = new FridgeStore(getDbPath());

// create MCP server, tools added here
const server = new McpServer({ name: "frij", version: "0.1.0" });

// tool: what's in the fridge
server.registerTool(
  // name claude calls
  "list_fridge",
  {
    title: "List fridge",
    description:
      "Show everything in the fridge, grouped by item, with amounts and expiry dates. Use this before suggesting recipes or answering what the user has.",
  },
  async () => ({
    content: [
      { type: "text", text: summarizeFridge(store.load(), new Date()) },
    ],
  }),
);

// Claude connect and communicate over stdio
await server.connect(new StdioServerTransport());

// startup message (stderr for debug)
console.error(`Frij is running, ${store.load().length} items in the fridge`);
