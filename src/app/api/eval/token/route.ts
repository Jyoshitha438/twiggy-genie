import { createHash, randomBytes, randomUUID } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";

// City centres, used as the user's location for delivery ETA
const CITIES: Record<string, [number, number]> = {
  Bengaluru: [12.9716, 77.5946],
  Mumbai: [19.076, 72.8777],
  Delhi: [28.6139, 77.209],
  Hyderabad: [17.385, 78.4867],
  Chennai: [13.0827, 80.2707],
  Pune: [18.5204, 73.8567],
};

const Profile = z.object({
  diet: z.enum(["veg", "jain", "eggetarian", "nonveg"]),
  allergens: z.array(z.string().trim().toLowerCase()).default([]),
  city: z.enum(["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"]),
  budget: z.number().int().positive().default(500),
});

export async function POST(req: Request) {
  const parsed = Profile.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid profile" }, { status: 400 });
  }

  const { diet, allergens, city, budget } = parsed.data;
  const [lat, lng] = CITIES[city];
  const sql = db();

  const [user] = await sql`
    insert into users (email, diet, allergens, city, lat, lng, budget)
    values (${`eval-${randomUUID()}@test.local`}, ${diet}, ${allergens},
            ${city}, ${lat}, ${lng}, ${budget})
    returning id`;

  // Only the hash is stored, so a database leak does not expose tokens
  const token = randomBytes(32).toString("hex");
  const hash = createHash("sha256").update(token).digest("hex");
  await sql`insert into tokens (token_hash, user_id) values (${hash}, ${user.id})`;

  return Response.json({ token });
}