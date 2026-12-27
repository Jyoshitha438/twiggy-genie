import { userFromToken, viewCart } from "@/lib/shop";

export async function GET(req: Request) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "") ?? "";
  const user = await userFromToken(token);
  if (!user) return Response.json({ error: "Log in again" }, { status: 401 });
  return Response.json(await viewCart(user));
}