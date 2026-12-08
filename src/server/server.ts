import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { FridgeStore } from "../storage/store.js";
import { getDbPath } from "./db-path.js";
import { summarizeFridge } from "../core/summary.js";
import * as z from "zod";
import { CATEGORIES } from "../core/categories.js";
import { SIZES } from "../core/sizes.js";
import { cleanItem } from "../core/clean-item.js";
import { addItem } from "../core/stack.js";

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

// tool: add food in fridge
server.registerTool(
  // name claude calls
  "add_item",
  {
    title: "Add item",
    description:
      "Add food to the fridge. Use when the user says they bought or have something. Pick the closest category. Only include size or expiry date if the user mentioned them.",
    inputSchema: {
      name: z.string().describe("Food name, e.g. milk"),
      quantity: z.number().positive().describe("How much, e.g. 2"),
      unit: z.string().describe("Unit, e.g. l, g, cup or piece"),
      category: z.enum(CATEGORIES),
      size: z.enum(SIZES).optional(),
      expiresAt: z.iso.date().optional().describe("Expiry date, YYYY-MM-DD"),
    },
  },
  async (input) => {
    try {
      // clean up
      const item = cleanItem(input, new Date());
      // load fridge, add item, save
      store.save(addItem(store.load(), item));
      // return results to claude
      return {
        content: [
          {
            type: "text",
            text: `Added ${item.quantity} ${item.unit} ${item.name}.`,
          },
        ],
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        content: [{ type: "text", text: `Could not add item: ${message}` }],
        isError: true, // send failure
      };
    }
  },
);

// Claude connect and communicate over stdio
await server.connect(new StdioServerTransport());

// startup message (stderr for debug)
console.error(`Frij is running, ${store.load().length} items in the fridge`);
