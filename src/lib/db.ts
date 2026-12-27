import { neon } from "@neondatabase/serverless";

export const db = () => {
  const raw = process.env.DATABASE_URL ?? "";
  // Picks out the address even if quotes or "DATABASE_URL=" were pasted with it
  const url = raw.match(/postgres(ql)?:\/\/[^\s'"]+/)?.[0];
  // Logs only the length, never the secret
  if (!url) throw new Error(`No postgresql:// address in DATABASE_URL (length ${raw.length})`);
  return neon(url);
};