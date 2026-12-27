import { createHash, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";

const CITIES: Record<string, [number, number]> = {
  Bengaluru: [12.9716, 77.5946], Mumbai: [19.076, 72.8777], Delhi: [28.6139, 77.209],
  Hyderabad: [17.385, 78.4867], Chennai: [13.0827, 80.2707], Pune: [18.5204, 73.8567],
};
const Login = z.object({ email: z.string().email(), password: z.string().min(8) });
const Signup = Login.extend({
  address: z.string().min(3),
  city: z.enum(["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"]),
  diet: z.enum(["veg", "jain", "eggetarian", "nonveg"]),
  allergens: z.array(z.string()),
  budget: z.number().int().positive(),
});
const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const sql = db();
  let userId: number;

  if (body?.mode === "signup") {
    const p = Signup.safeParse(body);
    if (!p.success) return fail("Check all fields (password: 8+ characters)");
    const d = p.data;
    const [lat, lng] = CITIES[d.city];
    const hash = await bcrypt.hash(d.password, 10);
    const [u] = await sql`insert into users
      (email, password_hash, diet, allergens, city, address, lat, lng, budget)
      values (${d.email.toLowerCase()}, ${hash}, ${d.diet}, ${d.allergens},
              ${d.city}, ${d.address}, ${lat}, ${lng}, ${d.budget})
      on conflict (email) do nothing returning id`;
    if (!u) return fail("Email already registered");
    userId = u.id;
  } else {
    const p = Login.safeParse(body);
    if (!p.success) return fail("Wrong email or password", 401);
    const [u] = await sql`select id, password_hash from users where email = ${p.data.email.toLowerCase()}`;
    if (!u?.password_hash || !(await bcrypt.compare(p.data.password, u.password_hash)))
      return fail("Wrong email or password", 401);
    userId = u.id;
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await sql`insert into tokens (token_hash, user_id) values (${tokenHash}, ${userId})`;
  return Response.json({ token });
}