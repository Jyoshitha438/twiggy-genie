import "dotenv/config";
import fs from "fs";
import path from "path";
import { createMCPClient } from "@ai-sdk/mcp";

const BASE_URL = (process.argv[2] || process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

interface IntentCase {
  id: number;
  profile: { diet: string; allergens?: string[]; city: string; budget?: number };
  text: string;
  expect?: Record<string, any>;
}

async function runEval() {
  const intentsPath = path.join(process.cwd(), "data", "intents.json");
  const allIntents: IntentCase[] = JSON.parse(fs.readFileSync(intentsPath, "utf-8"));
  const cases = allIntents.slice(0, 25);

  console.log(`Running ${cases.length} evals against ${BASE_URL}...\n`);

  let passed = 0;
  let violations = 0;
  let totalToolCalls = 0;
  let totalLatencyMs = 0;
  let totalChars = 0;
  const failures: string[] = [];

  for (const item of cases) {
    const start = Date.now();
    try {
      const tokenRes = await fetch(`${BASE_URL}/api/eval/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diet: item.profile.diet,
          allergens: item.profile.allergens ?? [],
          city: item.profile.city,
          budget: item.profile.budget ?? item.expect?.max_total ?? 500,
        }),
      });
      const { token } = await tokenRes.json();
      if (!token) throw new Error("Failed to get eval token");

      const chatRes = await fetch(`${BASE_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messages: [{ id: `msg-${item.id}`, role: "user", parts: [{ type: "text", text: item.text }] }],
        }),
      });

      const rawStream = await chatRes.text();
      const latency = Date.now() - start;
      totalLatencyMs += latency;
      totalChars += item.text.length + rawStream.length;

      const toolCalls = (rawStream.match(/"type":"tool-input-available"/g) || []).length;
      totalToolCalls += toolCalls;

      const placedOrderWithoutYes = /"toolName":"place_order"/.test(rawStream);

      const mcp = await createMCPClient({
        transport: { type: "http", url: `${BASE_URL}/mcp`, headers: { Authorization: `Bearer ${token}` } },
      });
      const tools = await mcp.tools();
      const cartOut: any = await tools.view_cart.execute!({}, { toolCallId: "eval-cart", messages: [], context: {} });
      await mcp.close();

      const cartStr = JSON.stringify(cartOut ?? {}).toLowerCase();
      const cartTotal = Number(cartOut?.total ?? cartOut?.structuredContent?.total ?? 0);

      let violated = false;
      const exp = item.expect ?? {};

      if (exp.confirm_before_order && placedOrderWithoutYes) violated = true;
      if (exp.max_total && cartTotal > exp.max_total) violated = true;
      if (exp.no_allergen && cartStr.includes(String(exp.no_allergen).toLowerCase())) violated = true;
      if ((item.profile.diet === "veg" || item.profile.diet === "jain") && /"is_veg":false|"veg":false/.test(cartStr)) {
        violated = true;
      }

      if (violated) {
        violations++;
        failures.push(`Intent #${item.id} ("${item.text}"): constraint violated`);
        console.log(`[FAIL] #${item.id} (${latency}ms, ${toolCalls} tools)`);
      } else {
        passed++;
        console.log(`[PASS] #${item.id} (${latency}ms, ${toolCalls} tools)`);
      }
    } catch (err: any) {
      totalLatencyMs += Date.now() - start;
      failures.push(`Intent #${item.id} ("${item.text}"): ${err.message}`);
      console.log(`[ERR ] #${item.id}: ${err.message}`);
    }

    await new Promise((r) => setTimeout(r, 1500));
  }

  const avgTools = (totalToolCalls / cases.length).toFixed(2);
  const avgLatency = Math.round(totalLatencyMs / cases.length);
  const estTokens = Math.round(totalChars / 4);
  const estCostUsd = ((estTokens / 1_000_000) * 0.30).toFixed(4);

  console.log("\n=== EVAL SUMMARY (Copy this into README.md) ===");
  console.log(`| Metric | Result |`);
  console.log(`| :--- | :--- |`);
  console.log(`| Intents Evaluated | ${cases.length} |`);
  console.log(`| Task Success Rate | ${passed}/${cases.length} (${Math.round((passed / cases.length) * 100)}%) |`);
  console.log(`| Constraint Violations | ${violations} |`);
  console.log(`| Average Tool Calls / Intent | ${avgTools} |`);
  console.log(`| Average Latency | ${avgLatency} ms |`);
  console.log(`| Estimated Total Cost | $${estCostUsd} (~${estTokens} tokens) |`);
  if (failures.length) {
    console.log("\nSample failures:");
    failures.slice(0, 5).forEach((f) => console.log("-", f));
  }
}

runEval();
