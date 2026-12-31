#!/usr/bin/env node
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
import { removeItem } from "../core/remove.js";
import { cookRecipe } from "../core/cook.js";
import {
  mismatchedKind,
  convertedIngredient,
  TARGETS,
} from "../core/unit-mismatch.js";
import { convertAmount } from "./spoonacular.js";
import type { FridgeItem, RecipeIngredient } from "../core/entities.js";
import {
  findMissing,
  addToList,
  removeFromList,
  describeList,
} from "../core/grocery.js";
import { normalizeName } from "../core/normalize.js";
import { findUnit } from "../core/units.js";

// create/open fridge database
const store = new FridgeStore(getDbPath());

// create MCP server
const server = new McpServer({ name: "frij", version: "0.1.0" });

// convert recipe amounts when unitKind mismatch
async function convertMismatches(
  ingredients: RecipeIngredient[],
  items: FridgeItem[],
): Promise<{ converted: RecipeIngredient[]; notes: string[] }> {
  // if unitKind mismatch, saved rate or spoonacular
  const apiKey = process.env.SPOONACULAR_API_KEY;
  const converted: RecipeIngredient[] = [];
  const extraNotes: string[] = [];
  for (const ingredient of ingredients) {
    const kind = mismatchedKind(ingredient, items);
    if (kind === undefined) {
      converted.push(ingredient);
      continue;
    }
    // same lookup key for same ingredient and unitkinds
    const food = normalizeName(ingredient.name);
    const fromUnit = findUnit(ingredient.unit)?.name ?? ingredient.unit;
    const toUnit = TARGETS[kind].spoonacular;
    let rate = store.getRate(food, fromUnit, toUnit);
    let source = "saved rate";
    try {
      if (rate === undefined) {
        // miss both spoonacular and cache, claude converts
        if (!apiKey) {
          converted.push(ingredient);
          continue;
        }
        const amount = await convertAmount(
          food,
          ingredient.quantity,
          fromUnit,
          toUnit,
          apiKey,
        );
        // normalize conversion rate to 1 unitKind before saving
        rate = amount / ingredient.quantity;
        store.saveRate(food, fromUnit, toUnit, rate);
        source = "Spoonacular";
      }
      const result = convertedIngredient(
        ingredient.name,
        rate * ingredient.quantity,
        kind,
      );
      converted.push(result);
      extraNotes.push(
        `${ingredient.name}: converted ${ingredient.quantity} ${ingredient.unit} to ${result.quantity} ${result.unit} (${source})`,
      );
    } catch (error) {
      // request claude for conversion
      console.error("Spoonacular conversion failed:", error);
      converted.push(ingredient);
    }
  }
  return { converted, notes: extraNotes };
}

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

// tool: add item to fridge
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
// tool: remove item from fridge
server.registerTool(
  // name claude calls
  "remove_item",
  {
    title: "Remove item",
    description:
      "Remove an item from the fridge completely, e.g. when the user threw it out or finished it. Removes every batch unless expiresAt picks one batch.",
    inputSchema: {
      name: z.string().describe("Food name, e.g. milk"),
      expiresAt: z.iso
        .date()
        .optional()
        .describe("Only remove the batch with this expiry date, YYYY-MM-DD"),
    },
  },
  async ({ name, expiresAt }) => {
    const { remaining, removed } = removeItem(store.load(), name, expiresAt);
    // no match
    if (removed.length === 0) {
      return {
        content: [{ type: "text", text: `No ${name} found in the fridge.` }],
        isError: true,
      };
    }
    // save remaining and add
    store.save(remaining);
    const amounts = removed
      .map((item) => `${item.quantity} ${item.unit}`)
      .join(" + ");
    // tell Claude what was removed
    return {
      content: [
        { type: "text", text: `Removed ${amounts} ${removed[0]?.name}.` },
      ],
    };
  },
);

// tool: undo last change
server.registerTool(
  "undo",
  {
    title: "Undo",
    description:
      "Undo the last change to the fridge (add, remove, or cook). Can be used again to go further back.",
  },
  async () => ({
    content: [
      {
        type: "text",
        text: store.undo() ? "Undid the last change." : "Nothing to undo.",
      },
    ],
  }),
);

// tool: subtract ingredients used up in a recipe
server.registerTool(
  // name claude calls
  "cook",
  {
    title: "I cooked this",
    description:
      "Subtract a recipe's ingredients from the fridge after the user cooks it. Takes from the soonest-expiring batch first. Report anything missing or short. If an ingredient is stored in a different kind of unit (e.g. cups vs grams), convert it to a best estimate and call again for just that ingredient.",
    inputSchema: {
      ingredients: z
        .array(
          z.object({
            name: z.string().describe("Ingredient name, e.g. milk"),
            quantity: z.number().positive().describe("Amount used, e.g. 250"),
            unit: z.string().describe("Unit, e.g. ml, g, cup or piece"),
          }),
        )
        .describe("Every ingredient the recipe used"),
    },
  },
  async ({ ingredients }) => {
    // initial state
    const before = store.load();
    // convert mismatched units first
    const { converted, notes: conversionNotes } = await convertMismatches(
      ingredients,
      before,
    );
    // changing state
    const { items, notes } = cookRecipe(before, converted);
    notes.push(...conversionNotes);
    if (JSON.stringify(items) !== JSON.stringify(before)) {
      store.save(items);
    }
    return {
      content: [{ type: "text", text: notes.join("\n") }],
    };
  },
);

// ingredient scheme for grocery list
const groceryInput = z
  .array(
    z.object({
      name: z.string().describe("Food name, e.g. milk"),
      quantity: z.number().positive().describe("How much, e.g. 2"),
      unit: z.string().describe("Unit, e.g. l, g, cup or piece"),
    }),
  )
  .describe("The foods and amounts");

// tool: show the grocery list
server.registerTool(
  "show_grocery_list",
  {
    title: "Show grocery list",
    description:
      "Show the user's grocery list. Use when they ask what they need to buy or before changing the list.",
  },
  () => ({
    content: [{ type: "text", text: describeList(store.loadGroceries()) }],
  }),
);

// tool: adding items to the grocery list
server.registerTool(
  "add_to_grocery_list",
  {
    title: "Add to grocery list",
    description:
      "Add foods to the grocery list. Amounts of a food already on the list are added together.",
    inputSchema: { items: groceryInput },
  },
  ({ items }) => {
    try {
      const list = addToList(store.loadGroceries(), items);
      store.saveGroceries(list);
      return { content: [{ type: "text", text: describeList(list) }] };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        content: [{ type: "text", text: `Could not add: ${message}` }],
        isError: true,
      };
    }
  },
);

// tool: removing items from grocery list
server.registerTool(
  "remove_from_grocery_list",
  {
    title: "Remove from grocery list",
    description:
      "Take foods off the grocery list by name, e.g. after the user buys them or changes their mind. Removes every entry for that food.",
    inputSchema: {
      names: z.array(z.string()).describe("Food names to remove, e.g. milk"),
    },
  },
  ({ names }) => {
    const { list, removed } = removeFromList(store.loadGroceries(), names);
    // no match
    if (removed.length === 0) {
      return {
        content: [{ type: "text", text: "None of those are on the list." }],
      };
    }
    store.saveGroceries(list);
    return { content: [{ type: "text", text: describeList(list) }] };
  },
);

// tool: add ingredients missing from fridge
server.registerTool(
  "add_recipe_to_grocery_list",
  {
    title: "Shop for a recipe",
    description:
      "Compare a recipe's ingredients with the fridge and add only what's missing or short to the grocery list. Nothing in the fridge changes. Use when the user wants to make a recipe.",
    inputSchema: { ingredients: groceryInput },
  },
  async ({ ingredients }) => {
    const items = store.load();
    // convert mismatched units
    const { converted, notes } = await convertMismatches(ingredients, items);
    const { missing, unsure } = findMissing(items, converted);
    const lines: string[] = [];
    if (missing.length === 0) {
      lines.push("The fridge already has everything; nothing added.");
    } else {
      const list = addToList(store.loadGroceries(), missing);
      store.saveGroceries(list);
      lines.push(describeList(list));
    }
    for (const name of unsure) {
      lines.push(
        `${name}: couldn't compare with the fridge (unknown or different kind of unit). Convert the amount to the fridge's unit (a best estimate) and call again for ${name}`,
      );
    }
    lines.push(...notes);
    return { content: [{ type: "text", text: lines.join("\n") }] };
  },
);

// Claude connect and communicate over stdio
await server.connect(new StdioServerTransport());

// startup message (stderr for debug)
console.error(`Frij is running, ${store.load().length} items in the fridge`);
