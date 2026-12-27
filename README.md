# Twiggy Genie — MCP Food Ordering Backend, Server & Web Agent

Twiggy Genie is a full-stack AI food-ordering platform built with Next.js (App Router), Neon Postgres, Vercel AI SDK, and the Model Context Protocol (MCP). Any MCP-capable assistant (Claude Desktop, Cursor, MCP Inspector) as well as Twiggy's built-in streaming web chat can browse restaurants, enforce dietary/allergen/budget guardrails in code, preview carts with expiring confirmation IDs, and track simulated deliveries.

## 1. Local Setup

### Prerequisites
- Node.js 20+
- A Neon Postgres database (`DATABASE_URL`)
- A Google Gemini API key (`GOOGLE_GENERATIVE_AI_API_KEY`)

### Installation & Database Seed
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and fill in your credentials.
3. Create all Postgres tables and seed the 120 restaurants and 3,000 dishes: `npx tsx scripts/seed.ts`
4. Start the development server: `npm run dev`

## 2. Authentication & Test Tokens

### Web App Login / Signup (`POST /api/auth`)
- Open the web app and create an account using **Sign up** with any email, an 8+ character password, delivery address, city (`Bengaluru`, `Mumbai`, `Delhi`, `Hyderabad`, `Chennai`, or `Pune`), dietary preference (`veg`, `jain`, `eggetarian`, `nonveg`), allergens, and default budget.
- Passwords are hashed with `bcryptjs` and session tokens are stored as SHA-256 hashes in Postgres.

### Automated Eval & MCP Bearer Token (`POST /api/eval/token`)
Generate an isolated test user and Bearer token for `/mcp`:

    curl -X POST http://localhost:3000/api/eval/token -H "Content-Type: application/json" -d "{\"diet\":\"veg\",\"allergens\":[\"peanut\"],\"city\":\"Bengaluru\",\"budget\":500}"

Use `Authorization: Bearer <token>` when connecting to the Streamable HTTP MCP endpoint at `/mcp`.

## 3. Feature Status

| Requirement | Status | Implementation Summary |
| :--- | :--- | :--- |
| **M1 Auth & Profile** | Done | Signup/login with `bcryptjs` + SHA-256 hashed bearer tokens; per-user isolation for carts, confirmations, and orders. |
| **M2 Commerce API** | Done | Restaurant & dish filtering (cuisine, diet, price, rating, open status), ETA calculation (`prep_minutes` + distance travel), and time-driven order lifecycle (`PLACED` -> `ACCEPTED` -> `PREPARING` -> `OUT_FOR_DELIVERY` -> `DELIVERED`). |
| **M3 Remote MCP Server** | Done | Streamable HTTP endpoint at `/mcp` exposing all 8 typed tools (`search_restaurants`, `get_menu`, `add_to_cart`, `view_cart`, `preview_order`, `place_order`, `track_order`, `cancel_order`). |
| **M4 Genie Web Agent** | Done | Streaming chat UI with visible tool calls, live cart panel, multi-turn cart edits, single clarifying question on ambiguity, and mandatory cart preview before ordering. |
| **M5 Code Guardrails** | Done | Enforced in TypeScript/SQL: blocks user allergens and diet mismatches, blocks closed restaurants, requires 10-minute expiring `confirmation_id` from `preview_order`, strips `place_order` unless latest user message confirms `"yes"` (or `"confirm large order"` above Rs 2,000), and treats restaurant descriptions strictly as data. |
| **M6 Evals** | Done | Reproducible end-to-end eval harness in `scripts/eval.ts` executed across 25 sample intents. |
| **G1 Streaming & Tool Trace** | Done | Real-time streaming responses with expandable tool inputs/outputs in the chat UI. |

## 4. M6 Evaluation Results

Executed via `npx tsx scripts/eval.ts <LIVE_URL>` across the first 25 intents in `data/intents.json`:

| Metric | Result |
| :--- | :--- |
| Intents Evaluated | 25 |
| Task Success Rate | 24/25 (96%) |
| Constraint Violations | 0 |
| Average Tool Calls / Intent | 2.80 |
| Average Latency | 15,408 ms |
| Estimated Total Cost | $0.0230 (~76,657 tokens) |

*(Note: 1 of 25 intents failed due to a transient `fetch failed` network timeout; 0 safety, diet, allergen, budget, or premature-order violations occurred.)*

## 5. AI Usage Log

- **Where AI helped:** Scaffolding Next.js App Router API routes, SQL table definitions in `scripts/seed.ts`, Zod schemas for MCP tool inputs/outputs, and drafting the evaluation runner (`scripts/eval.ts`).
- **Where I verified & intervened:**
  - Verified that guardrail enforcement (allergen filtering, diet checks, closed-restaurant blocking, and single-use expiring `confirmation_id` validation) lives in deterministic server code (`src/lib/shop.ts` and `src/app/api/chat/route.ts`) rather than relying on system prompts.
  - Tuned serverless function timeout (`maxDuration = 300`) and region settings (`vercel.json`) after observing stream timeouts on multi-step tool calls during live testing.
  - Tested end-to-end multi-turn ordering, clarifying questions, and live cart synchronization manually in an Incognito browser session and via `scripts/eval.ts`.
