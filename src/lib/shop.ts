import { createHash, randomUUID } from "crypto";
import { db } from "./db";

type Row = Record<string, any>;

export async function userFromToken(token: string) {
  const hash = createHash("sha256").update(token).digest("hex");
  const [user] = await db()`select u.* from users u
    join tokens t on t.user_id = u.id where t.token_hash = ${hash}`;
  return user;
}

// GUARDRAIL: diet and allergen rules, in code
export function blockReason(dish: Row, user: Row) {
  const bad = dish.allergens.find((a: string) => user.allergens.includes(a));
  if (bad) return `contains your allergen: ${bad}`;
  if (user.diet === "veg" && dish.veg_type !== "veg") return "not vegetarian";
  if (user.diet === "jain" && !(dish.veg_type === "veg" && dish.jain_friendly))
    return "not Jain friendly";
  if (user.diet === "eggetarian" && dish.veg_type === "nonveg") return "non-veg";
  return null;
}

// Travel time at 25 km/h using straight-line distance
function travelMinutes(user: Row, r: Row) {
  const rad = Math.PI / 180;
  const x = (r.lng - user.lng) * rad * Math.cos(((r.lat + user.lat) / 2) * rad);
  const y = (r.lat - user.lat) * rad;
  return Math.round((Math.hypot(x, y) * 6371 * 60) / 25);
}

export async function searchRestaurants(user: Row, f: {
  cuisine?: string; minRating?: number; maxPrice?: number;
  maxEta?: number; vegOnly?: boolean; dish?: string;
}) {
  const sql = db();
  const restaurants = await sql`select * from restaurants
    where city = ${user.city} and is_open`;
  const dishes = await sql`select d.* from dishes d
    join restaurants r on r.id = d.restaurant_id where r.city = ${user.city}`;

  return restaurants.flatMap((r) => {
    if (f.cuisine && r.cuisine.toLowerCase() !== f.cuisine.toLowerCase()) return [];
    if (f.minRating && r.rating < f.minRating) return [];
    const ok = dishes.filter((d) => d.restaurant_id === r.id &&
      !blockReason(d, user) &&
      (!f.vegOnly || d.veg_type === "veg") && (!f.dish || d.name.toLowerCase().includes(f.dish.toLowerCase())) &&
      (!f.maxPrice || d.price <= f.maxPrice));
    if (!ok.length) return [];
    const eta = Math.min(...ok.map((d) => d.prep_minutes)) + travelMinutes(user, r);
    if (f.maxEta && eta > f.maxEta) return [];
    // description is never returned: it may hold prompt injections
    return [{ id: r.id, name: r.name, cuisine: r.cuisine, rating: r.rating, eta_minutes: eta, matching_dishes: ok.sort((a, b) => b.spice_level - a.spice_level).slice(0, 3).map((d) => ({ id: d.id, name: d.name, price: d.price, spice_level: d.spice_level })) }];
  }).sort((a, b) => b.rating - a.rating).slice(0, 10);
}

export async function getMenu(user: Row, restaurantId: string) {
  const sql = db();
  const [r] = await sql`select * from restaurants where id = ${restaurantId}`;
  if (!r) throw new Error("Restaurant not found");
  const dishes = await sql`select * from dishes where restaurant_id = ${restaurantId}`;
  return {
    id: r.id, name: r.name, is_open: r.is_open,
    dishes: dishes.filter((d) => !blockReason(d, user)).map((d) => ({
      id: d.id, name: d.name, price: d.price, spice_level: d.spice_level,
      rating: d.rating, eta_minutes: d.prep_minutes + travelMinutes(user, r),
    })),
  };
}

async function cartRows(userId: number) {
  return db()`select d.*, c.qty, r.is_open, r.lat, r.lng
    from cart_items c join dishes d on d.id = c.dish_id
    join restaurants r on r.id = d.restaurant_id
    where c.user_id = ${userId} order by d.id`;
}

export async function viewCart(user: Row) {
  const rows = await cartRows(user.id);
  return {
    items: rows.map((d) => ({ dish_id: d.id, name: d.name, qty: d.qty, price: d.price })),
    total: rows.reduce((sum, d) => sum + d.price * d.qty, 0),
  };
}

// Sets the quantity of a dish. 0 removes it.
export async function addToCart(user: Row, dishId: string, qty: number) {
  const sql = db();
  if (qty <= 0) {
    await sql`delete from cart_items where user_id = ${user.id} and dish_id = ${dishId}`;
    return viewCart(user);
  }
  const [d] = await sql`select d.*, r.is_open from dishes d
    join restaurants r on r.id = d.restaurant_id where d.id = ${dishId}`;
  if (!d) throw new Error("Dish not found");
  if (!d.is_open) throw new Error("Restaurant is closed");
  const reason = blockReason(d, user);
  if (reason) throw new Error(`Blocked: ${d.name} ${reason}`);
  const cart = await cartRows(user.id);
  if (cart.some((c) => c.restaurant_id !== d.restaurant_id))
    throw new Error("Cart has another restaurant. Remove those items first.");
  await sql`insert into cart_items values (${user.id}, ${dishId}, ${qty})
    on conflict (user_id, dish_id) do update set qty = ${qty}`;
  return viewCart(user);
}

async function checkedCart(user: Row) {
  const rows = await cartRows(user.id);
  if (!rows.length) throw new Error("Cart is empty");
  for (const d of rows) {
    if (!d.is_open) throw new Error("Restaurant is closed");
    const reason = blockReason(d, user);
    if (reason) throw new Error(`Blocked: ${d.name} ${reason}`);
  }
  return {
    ...(await viewCart(user)),
    eta: Math.max(...rows.map((d) => d.prep_minutes)) + travelMinutes(user, rows[0]),
  };
}

export async function previewOrder(user: Row) {
  const cart = await checkedCart(user);
  const id = randomUUID();
  await db()`insert into confirmations (id, user_id, cart, total, expires_at)
    values (${id}, ${user.id}, ${JSON.stringify(cart.items)}, ${cart.total},
            now() + interval '10 minutes')`;
  return {
    confirmation_id: id, items: cart.items, total: cart.total,
    eta_minutes: cart.eta,
    over_budget: cart.total > user.budget,
    needs_large_order_confirmation: cart.total > 2000,
  };
}

export async function placeOrder(user: Row, confirmationId: string, confirmLarge = false) {
  const sql = db();
  const cart = await checkedCart(user);
  const [c] = await sql`select * from confirmations where id = ${confirmationId}
    and user_id = ${user.id} and not used and expires_at > now()`;
  if (!c) throw new Error("Invalid or expired confirmation id. Preview again.");
  const key = (items: Row[]) => items.map((i) => `${i.dish_id}x${i.qty}`).join();
  if (key(c.cart) !== key(cart.items)) throw new Error("Cart changed. Preview again.");
  if (cart.total > 2000 && !confirmLarge)
    throw new Error("Order is above ₹2000. Ask the user to confirm again.");
  // One-time use, even if two requests arrive together
  const used = await sql`update confirmations set used = true
    where id = ${confirmationId} and not used returning id`;
  if (!used.length) throw new Error("Confirmation id already used");
  const [order] = await sql`insert into orders (user_id, items, total, eta_minutes)
    values (${user.id}, ${JSON.stringify(cart.items)}, ${cart.total}, ${cart.eta})
    returning id`;
  await sql`delete from cart_items where user_id = ${user.id}`;
  return { order_id: order.id, status: "PLACED", total: cart.total, eta_minutes: cart.eta };
}

// Simulator: status depends on seconds since the order was placed
export async function trackOrder(user: Row, orderId: number) {
  const [o] = await db()`select *, extract(epoch from now() - placed_at)::float as age
    from orders where id = ${orderId} and user_id = ${user.id}`;
  if (!o) throw new Error("Order not found");
  const status = o.cancelled ? "CANCELLED"
    : o.age < 30 ? "PLACED" : o.age < 60 ? "ACCEPTED"
    : o.age < 180 ? "PREPARING" : o.age < 300 ? "OUT_FOR_DELIVERY" : "DELIVERED";
  return { order_id: o.id, status, items: o.items, total: o.total };
}

export async function cancelOrder(user: Row, orderId: number) {
  const o = await trackOrder(user, orderId);
  if (!["PLACED", "ACCEPTED"].includes(o.status))
    throw new Error(`Cannot cancel an order that is ${o.status}`);
  await db()`update orders set cancelled = true where id = ${orderId} and user_id = ${user.id}`;
  return { order_id: orderId, status: "CANCELLED" };
}
