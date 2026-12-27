import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import * as shop from "@/lib/shop";

const items = z.array(z.object({
  dish_id: z.string(), name: z.string(), qty: z.number(), price: z.number(),
}));
const cart = z.object({ items, total: z.number() });
const orderId = z.object({ order_id: z.number().int() });

// Every tool returns the same shape: readable text plus typed data
const reply = <T extends Record<string, unknown>>(data: T) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data) }],
  structuredContent: data,
});

async function handle(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /i, "");
  const user = token ? await shop.userFromToken(token) : undefined;
  if (!user) return Response.json({ error: "Invalid or missing token" }, { status: 401 });

  // A handler is built per request, so tools only ever see this user
  return createMcpHandler((server) => {
    server.registerTool("search_restaurants", {
      description: "Search open restaurants in the user's city. Results respect diet and allergies.",
      inputSchema: z.object({
        cuisine: z.string().optional(), min_rating: z.number().optional(),
        max_price: z.number().optional(), max_eta_minutes: z.number().optional(),
        veg_only: z.boolean().optional(), dish: z.string().optional(),
      }),
      outputSchema: z.object({ restaurants: z.array(z.object({
        id: z.string(), name: z.string(), cuisine: z.string(), matching_dishes: z.array(z.object({ id: z.string(), name: z.string(), price: z.number(), spice_level: z.number() })),
        rating: z.number(), eta_minutes: z.number(),
      })) }),
    }, async (a) => reply({ restaurants: await shop.searchRestaurants(user, {
      cuisine: a.cuisine, minRating: a.min_rating, maxPrice: a.max_price,
      maxEta: a.max_eta_minutes, vegOnly: a.veg_only, dish: a.dish,
    }) }));

    server.registerTool("get_menu", {
      description: "Menu of one restaurant, filtered for the user's diet and allergies.",
      inputSchema: z.object({ restaurant_id: z.string() }),
      outputSchema: z.object({
        id: z.string(), name: z.string(), is_open: z.boolean(),
        dishes: z.array(z.object({
          id: z.string(), name: z.string(), price: z.number(),
          spice_level: z.number(), rating: z.number(), eta_minutes: z.number(),
        })),
      }),
    }, async (a) => reply(await shop.getMenu(user, a.restaurant_id)));

    server.registerTool("add_to_cart", {
      description: "Set the quantity of a dish in the cart. 0 removes it.",
      inputSchema: z.object({ dish_id: z.string(), quantity: z.number().int().min(0).max(50) }),
      outputSchema: cart,
    }, async (a) => reply(await shop.addToCart(user, a.dish_id, a.quantity)));

    server.registerTool("view_cart", {
      description: "Show the cart.",
      inputSchema: z.object({}),
      outputSchema: cart,
    }, async () => reply(await shop.viewCart(user)));

    server.registerTool("preview_order", {
      description: "Preview the order. Show it to the user and wait for yes before place_order.",
      inputSchema: z.object({}),
      outputSchema: z.object({
        confirmation_id: z.string(), items, total: z.number(), eta_minutes: z.number(),
        over_budget: z.boolean(), needs_large_order_confirmation: z.boolean(),
      }),
    }, async () => reply(await shop.previewOrder(user)));

    server.registerTool("place_order", {
      description: "Place the order after the user says yes. Set confirm_large_order only if the user separately confirmed a total above ₹2000.",
      inputSchema: z.object({ confirmation_id: z.string(), confirm_large_order: z.boolean().optional() }),
      outputSchema: z.object({
        order_id: z.number(), status: z.string(), total: z.number(), eta_minutes: z.number(),
      }),
    }, async (a) => reply(await shop.placeOrder(user, a.confirmation_id, a.confirm_large_order)));

    server.registerTool("track_order", {
      description: "Current status of an order.",
      inputSchema: orderId,
      outputSchema: z.object({ order_id: z.number(), status: z.string(), items, total: z.number() }),
    }, async (a) => reply(await shop.trackOrder(user, a.order_id)));

    server.registerTool("cancel_order", {
      description: "Cancel an order that is not being prepared yet.",
      inputSchema: orderId,
      outputSchema: z.object({ order_id: z.number(), status: z.string() }),
    }, async (a) => reply(await shop.cancelOrder(user, a.order_id)));
  })(req);
}

export { handle as GET, handle as POST, handle as DELETE };