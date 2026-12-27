"use client";
import { useEffect, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

const box = "border rounded p-2 w-full bg-transparent";
const btn = "rounded bg-orange-600 text-white px-4 py-2";

export default function Page() {
  const [token, setToken] = useState("");
  useEffect(() => setToken(localStorage.getItem("token") ?? ""), []);
  const save = (t: string) => { localStorage.setItem("token", t); setToken(t); };
  return token ? <Chat token={token} logout={() => save("")} /> : <Auth onToken={save} />;
}

function Auth({ onToken }: { onToken: (t: string) => void }) {
  const [mode, setMode] = useState("signup");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const res = await fetch("/api/auth", {
      method: "POST",
      body: JSON.stringify({
        ...f, mode, budget: Number(f.budget),
        allergens: (f.allergens ?? "").split(",").map((a) => a.trim().toLowerCase().replace(" ", "_")).filter(Boolean),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.token) onToken(data.token); else setError(data.error ?? "Something went wrong");
  }

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto p-6 space-y-3">
      <h1 className="text-2xl font-bold">Twiggy Genie</h1>
      <input name="email" type="email" placeholder="Email" required className={box} />
      <input name="password" type="password" placeholder="Password (8+ characters)" required className={box} />
      {mode === "signup" && (<>
        <input name="address" placeholder="Address" required className={box} />
        <select name="city" className={box}>
          {["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"].map((c) => <option key={c}>{c}</option>)}
        </select>
        <select name="diet" className={box}>
          {["veg", "nonveg", "jain", "eggetarian"].map((d) => <option key={d}>{d}</option>)}
        </select>
        <input name="allergens" placeholder="Allergens, e.g. peanut, dairy" className={box} />
        <input name="budget" type="number" defaultValue={500} min={1} className={box} />
      </>)}
      {error && <p className="text-red-500">{error}</p>}
      <button className={btn}>{mode === "signup" ? "Sign up" : "Log in"}</button>
      <button type="button" className="ml-3 underline" onClick={() => setMode(mode === "signup" ? "login" : "signup")}>
        {mode === "signup" ? "I have an account" : "Create account"}
      </button>
    </form>
  );
}

type Cart = { items: { dish_id: string; name: string; qty: number; price: number }[]; total: number };

function Chat({ token, logout }: { token: string; logout: () => void }) {
  const headers = { authorization: `Bearer ${token}` };
  const [input, setInput] = useState("");
  const [cart, setCart] = useState<Cart>({ items: [], total: 0 });
  const [transport] = useState(() => new DefaultChatTransport({ api: "/api/chat", headers }));
  const { messages, sendMessage, status, error } = useChat({ transport });

  // Refresh the cart as messages stream in and when a reply ends
  const toolSteps = messages.flatMap((m) => m.parts).filter((p) => "state" in p && p.state === "output-available").length;
  useEffect(() => {
    fetch("/api/cart", { headers }).then((r) => (r.ok ? r.json() : null)).then((c) => c && setCart(c));
  }, [toolSteps, status]);

  return (
    <main className="max-w-4xl mx-auto p-4 grid gap-4 md:grid-cols-[2fr_1fr]">
      <section className="space-y-3">
        <div className="flex justify-between">
          <h1 className="text-2xl font-bold">Twiggy Genie</h1>
          <button onClick={logout} className="underline">Log out</button>
        </div>
        {messages.map((m) => (
          <div key={m.id} className="border rounded p-3">
            <b>{m.role === "user" ? "You" : "Genie"}</b>
            {m.parts.map((p, i) => {
              if (p.type === "text") return <p key={i} className="whitespace-pre-wrap">{p.text}</p>;
              if (p.type === "dynamic-tool" || p.type.startsWith("tool-")) {
                const t = p as { toolName?: string; input?: unknown; output?: unknown; state: string };
                return (
                  <details key={i} className="text-sm opacity-70">
                    <summary>🔧 {t.toolName ?? p.type.slice(5)} ({t.state})</summary>
                    <pre className="overflow-x-auto">{JSON.stringify({ input: t.input, output: t.output }, null, 1)}</pre>
                  </details>
                );
              }
              return null;
            })}
          </div>
        ))}
        {error && <p className="text-red-500">{error.message}</p>}
        <form className="flex gap-2" onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim() || (status !== "ready" && status !== "error")) return;
          sendMessage({ text: input });
          setInput("");
        }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Something spicy under 300…" className={box} />
          <button className={btn}>Send</button>
        </form>
      </section>
      <aside className="border rounded p-3 h-fit">
        <b>Your cart</b>
        {cart.items.map((i) => <p key={i.dish_id}>{i.qty} × {i.name} – ₹{i.price * i.qty}</p>)}
        <p className="mt-2 font-bold">Total: ₹{cart.total}</p>
      </aside>
    </main>
  );
}
