# Architecture — Twiggy Genie

## 1. System Diagram

    [Genie Web App (Next.js)]         [External MCP Clients]
     - Streaming Chat UI               (Claude Desktop / Cursor / Eval)
     - Visible Tool Call Trace                   |
     - Live Cart Panel                           | POST /mcp (Bearer Token)
             | POST /api/chat                    |
             v                                   |
    [Genie Agent Route (/api/chat)]              |
     - Vercel AI SDK + Gemini                    |
     - Deterministic Tool Gating:                |
       * Strips place_order unless "yes"         |
       * Locks cart on "yes" turn                |
       * Sets confirm_large_order (> Rs 2,000)   |
             | MCP Client (HTTP)                 |
             +-----------------+-----------------+
                               |
                               v
                 [Remote MCP Server (/mcp)]
                  - SHA-256 Bearer Token Auth
                  - 8 Typed Tools (Zod Schemas)
                               |
                               v
              [Commerce & Guardrail Layer (shop.ts)]
               - Allergen & Diet Enforcement
               - Closed-Restaurant Blocking
               - Distance + Prep Time ETA Engine
               - 10-min Expiring confirmation_id
               - Time-Based Order Lifecycle Simulator
                               |
                               v
                 [Neon Serverless Postgres]
                  users | tokens | restaurants | dishes
                  cart_items | confirmations | orders

## 2. Data Model (Neon Postgres)

- **`users`**: `id` (serial PK), `email` (unique), `password_hash`, `diet` (`veg` | `jain` | `eggetarian` | `nonveg`), `allergens` (`text[]`), `city`, `address`, `lat`, `lng`, `budget` (default `500`).
- **`tokens`**: `token_hash` (SHA-256 PK), `user_id` (FK -> `users.id`). Raw bearer tokens are never persisted.
- **`restaurants`**: `id` (PK), `name`, `city`, `cuisine`, `description`, `lat`, `lng`, `rating`, `open_hours`, `is_open`, `price_band`.
- **`dishes`**: `id` (PK), `restaurant_id` (FK -> `restaurants.id`), `name`, `veg_type`, `jain_friendly`, `spice_level`, `allergens` (`text[]`), `price`, `prep_minutes`, `rating`.
- **`cart_items`**: `(user_id, dish_id)` composite PK, `qty` (`> 0`). Scoped strictly per authenticated user.
- **`confirmations`**: `id` (UUID PK), `user_id` (FK -> `users.id`), `cart` (`jsonb`), `total`, `expires_at` (`now() + 10 minutes`), `used` (`boolean`).
- **`orders`**: `id` (serial PK), `user_id` (FK -> `users.id`), `items` (`jsonb`), `total`, `eta_minutes`, `cancelled` (`boolean`), `placed_at` (`timestamptz`).

## 3. Key Engineering Trade-offs

1. **Code-Enforced Confirmation Flow vs. Prompt-Only Confirmation:** `preview_order` writes a single-use, 10-minute expiring `confirmation_id` to Postgres, and `place_order` rejects any request lacking a valid, unused, unexpired ID matching the current cart. Additionally, `/api/chat` strips `place_order` from the toolset unless the latest user message is an explicit `"yes"` (or `"confirm large order"` above Rs 2,000), and disables `add_to_cart` on that confirmation turn.
2. **Serverless-Safe Time-Driven Order Simulator vs. Background Cron Workers:** Order status (`PLACED` -> `ACCEPTED` -> `PREPARING` -> `OUT_FOR_DELIVERY` -> `DELIVERED`) is computed deterministically from elapsed time since `placed_at` relative to `eta_minutes`, working reliably on serverless deployments without background timers.
3. **Shared MCP Transport for Internal Agent and External Clients:** `/api/chat` connects to `/mcp` over HTTP using `@ai-sdk/mcp` with the user Bearer token instead of calling `shop.ts` directly, guaranteeing parity between the web chat and external MCP clients.
4. **Hashed Bearer Tokens in Postgres vs. Stateless JWTs:** Opaque 32-byte random tokens stored as SHA-256 hashes in `tokens` avoid JWT secret rotation complexity and protect stored tokens if database backups leak.
