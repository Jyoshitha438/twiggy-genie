"use client";
import { useEffect, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

const field = "w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition";
const primaryBtn = "rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-orange-700 hover:to-amber-600 active:scale-[0.99] transition cursor-pointer";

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
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-orange-50 via-amber-50/40 to-stone-100">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-orange-100 bg-white p-7 shadow-xl shadow-orange-950/5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-orange-600 to-amber-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">TG</div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-stone-900">Twiggy Genie</h1>
            <p className="text-xs text-stone-500">AI food assistant powered by MCP</p>
          </div>
        </div>
        <div className="grid grid-cols-2 rounded-xl bg-stone-100 p-1 text-xs font-semibold">
          <button type="button" onClick={() => setMode("signup")} className={`py-2 rounded-lg transition cursor-pointer ${mode === "signup" ? "bg-white text-orange-600 shadow-xs" : "text-stone-600"}`}>Create account</button>
          <button type="button" onClick={() => setMode("login")} className={`py-2 rounded-lg transition cursor-pointer ${mode === "login" ? "bg-white text-orange-600 shadow-xs" : "text-stone-600"}`}>Log in</button>
        </div>
        <div className="space-y-3">
          <input name="email" type="email" placeholder="Email address" required className={field} />
          <input name="password" type="password" placeholder="Password (8+ characters)" required className={field} />
          {mode === "signup" && (<>
            <input name="address" placeholder="Delivery address" required className={field} />
            <div className="grid grid-cols-2 gap-2.5">
              <select name="city" className={field}>
                {["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"].map((c) => <option key={c}>{c}</option>)}
              </select>
              <select name="diet" className={field}>
                {["veg", "nonveg", "jain", "eggetarian"].map((d) => <option key={d} value={d}>{d.toUpperCase()}</option>)}
              </select>
            </div>
            <input name="allergens" placeholder="Allergens (e.g. peanut, dairy)" className={field} />
            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Default budget (Rs)</label>
              <input name="budget" type="number" defaultValue={500} min={1} className={field} />
            </div>
          </>)}
        </div>
        {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-600">{error}</p>}
        <button className={`${primaryBtn} w-full`}>{mode === "signup" ? "Start Ordering" : "Log in"}</button>
      </form>
    </div>
  );
}

type Cart = { items: { dish_id: string; name: string; qty: number; price: number }[]; total: number };

const SUGGESTIONS = [
  "Spicy veg meal under Rs 300",
  "Top rated biryani near me",
  "Light Jain dinner",
];

function Chat({ token, logout }: { token: string; logout: () => void }) {
  const headers = { authorization: `Bearer ${token}` };
  const [input, setInput] = useState("");
  const [cart, setCart] = useState<Cart>({ items: [], total: 0 });
  const [transport] = useState(() => new DefaultChatTransport({ api: "/api/chat", headers }));
  const { messages, sendMessage, status, error } = useChat({ transport });

  const toolSteps = messages.flatMap((m) => m.parts).filter((p) => "state" in p && p.state === "output-available").length;
  useEffect(() => {
    fetch("/api/cart", { headers }).then((r) => (r.ok ? r.json() : null)).then((c) => c && setCart(c));
  }, [toolSteps, status]);

  const busy = status !== "ready" && status !== "error";

  return (
    <div className="min-h-screen bg-[#fdf8f2]">
      <header className="sticky top-0 z-10 border-b border-orange-100 bg-white/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-orange-600 to-amber-500 text-white flex items-center justify-center font-bold text-sm shadow-xs">TG</div>
            <div>
              <h1 className="text-base font-bold text-stone-900 leading-tight">Twiggy Genie</h1>
              <p className="text-[11px] text-emerald-600 font-medium">MCP Guardrails Active</p>
            </div>
          </div>
          <button onClick={logout} className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 transition cursor-pointer">Log out</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 md:p-6 grid gap-6 md:grid-cols-[1fr_320px] items-start">
        <section className="rounded-3xl border border-stone-200/80 bg-white p-4 md:p-5 shadow-sm space-y-4">
          {messages.length === 0 && (
            <div className="rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 p-4 space-y-2.5">
              <p className="text-sm font-semibold text-stone-800">What are you craving today?</p>
              <p className="text-xs text-stone-600">I automatically check your diet, allergies, open restaurants, and budget before previewing your order.</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => sendMessage({ text: s })} className="rounded-full bg-white border border-orange-200 px-3 py-1 text-xs font-medium text-orange-700 hover:bg-orange-600 hover:text-white transition cursor-pointer">{s}</button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {messages.map((m) => (
              <div key={m.id} className={`rounded-2xl p-3.5 text-sm ${m.role === "user" ? "ml-8 bg-orange-600 text-white shadow-xs" : "mr-4 bg-stone-50 border border-stone-200/70 text-stone-800"}`}>
                <div className={`text-[11px] font-semibold uppercase tracking-wide mb-1 ${m.role === "user" ? "text-orange-100" : "text-orange-600"}`}>
                  {m.role === "user" ? "You" : "Genie"}
                </div>
                <div className="space-y-2">
                  {m.parts.map((p, i) => {
                    if (p.type === "text") return <p key={i} className="whitespace-pre-wrap leading-relaxed">{p.text}</p>;
                    if (p.type === "dynamic-tool" || p.type.startsWith("tool-")) {
                      const t = p as { toolName?: string; input?: unknown; output?: unknown; state: string };
                      return (
                        <details key={i} className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-1.5 text-xs text-amber-950">
                          <summary className="cursor-pointer font-medium select-none">Tool: {t.toolName ?? p.type.slice(5)} <span className="text-amber-700">({t.state})</span></summary>
                          <pre className="mt-1.5 overflow-x-auto rounded-lg bg-white p-2 text-[11px] text-stone-700 border border-amber-100">{JSON.stringify({ input: t.input, output: t.output }, null, 2)}</pre>
                        </details>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            ))}
            {busy && <p className="text-xs font-medium text-orange-600 animate-pulse px-2">Genie is checking menus & guardrails...</p>}
          </div>

          {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-600">{error.message}</p>}

          <form className="flex gap-2 pt-2 border-t border-stone-100" onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim() || busy) return;
            sendMessage({ text: input });
            setInput("");
          }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask for dishes, edits, or reply yes to order..." className={field} />
            <button disabled={busy} className={`${primaryBtn} disabled:opacity-50`}>Send</button>
          </form>
        </section>

        <aside className="rounded-3xl border border-stone-200/80 bg-white p-5 shadow-sm sticky top-20 space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="font-bold text-stone-900">Your Cart</h2>
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">{cart.items.reduce((n, i) => n + i.qty, 0)} items</span>
          </div>
          {cart.items.length === 0 ? (
            <p className="text-xs text-stone-400 py-4 text-center">Your cart is empty. Ask Genie to add dishes!</p>
          ) : (
            <div className="space-y-2.5">
              {cart.items.map((i) => (
                <div key={i.dish_id} className="flex justify-between items-start text-sm gap-2">
                  <span className="text-stone-700"><span className="font-semibold text-orange-600">{i.qty}x</span> {i.name}</span>
                  <span className="font-medium text-stone-900 shrink-0">Rs {i.price * i.qty}</span>
                </div>
              ))}
            </div>
          )}
          <div className="border-t border-stone-100 pt-3 flex justify-between items-center">
            <span className="text-sm font-medium text-stone-500">Total</span>
            <span className="text-lg font-bold text-emerald-700">Rs {cart.total}</span>
          </div>
        </aside>
      </main>
    </div>
  );
}
