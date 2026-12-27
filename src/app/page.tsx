"use client";
import { useEffect, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

const field = "w-full rounded-2xl border border-rose-200/80 bg-white/90 px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition";
const primaryBtn = "rounded-2xl bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-500/20 hover:brightness-105 active:scale-[0.99] transition cursor-pointer";

function BrandLogo({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0 drop-shadow-sm">
      <defs>
        <linearGradient id="tgGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e11d48" />
          <stop offset="55%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#tgGrad)" />
      <path d="M16 40C16 30.6 23.2 23 32 23C40.8 23 48 30.6 48 40H16Z" fill="#fff7ed" />
      <circle cx="32" cy="19" r="3.5" fill="#fde68a" />
      <rect x="13" y="42" width="38" height="4.5" rx="2.25" fill="#ffffff" />
      <path d="M49 14L50.4 17.6L54 19L50.4 20.4L49 24L47.6 20.4L44 19L47.6 17.6L49 14Z" fill="#fef08a" />
    </svg>
  );
}

function GenieGirlAvatar({ size = 68 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true" className="shrink-0 animate-float drop-shadow-sm">
      <defs>
        <linearGradient id="genieBg" x1="10" y1="8" x2="86" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffe4e6" />
          <stop offset="50%" stopColor="#ffedd5" />
          <stop offset="100%" stopColor="#d1fae5" />
        </linearGradient>
        <linearGradient id="hairGrad" x1="24" y1="16" x2="72" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#31102f" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="45" fill="url(#genieBg)" stroke="#fecdd3" strokeWidth="2.5" />
      {/* High ponytail */}
      <path d="M62 22C74 20 82 31 78 45C75 53 69 56 64 53C67 44 65 32 59 26Z" fill="url(#hairGrad)" />
      <circle cx="60" cy="24" r="4" fill="#f59e0b" />
      {/* Shoulders / outfit */}
      <path d="M25 84C27 71 36 65 48 65C60 65 69 71 71 84" fill="#e11d48" />
      <path d="M38 66L48 74L58 66" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" />
      {/* Neck & Face */}
      <rect x="43" y="56" width="10" height="11" rx="5" fill="#f8c8a8" />
      <path d="M29 42C29 29 37 21 48 21C59 21 67 29 67 42C67 54 59 61 48 61C37 61 29 54 29 42Z" fill="#fbd2b6" />
      {/* Front hair & gold tiara */}
      <path d="M28 41C28 26 37 19 48 19C59 19 68 26 68 41C64 33 57 29 48 29C39 29 32 33 28 41Z" fill="url(#hairGrad)" />
      <path d="M33 28Q48 23 63 28" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="48" cy="25.5" r="2.5" fill="#e11d48" />
      {/* Eyes, blush & warm smile */}
      <circle cx="40.5" cy="42" r="2.6" fill="#1c1917" />
      <circle cx="55.5" cy="42" r="2.6" fill="#1c1917" />
      <circle cx="41.3" cy="41.2" r="0.9" fill="#ffffff" />
      <circle cx="56.3" cy="41.2" r="0.9" fill="#ffffff" />
      <ellipse cx="36" cy="47.5" rx="3.5" ry="2" fill="#fda4af" opacity="0.65" />
      <ellipse cx="60" cy="47.5" rx="3.5" ry="2" fill="#fda4af" opacity="0.65" />
      <path d="M42.5 49.5C44.5 52.5 51.5 52.5 53.5 49.5" stroke="#be123c" strokeWidth="2.3" strokeLinecap="round" />
      {/* Waving hand */}
      <circle cx="23" cy="63" r="5.5" fill="#fbd2b6" />
      <path d="M15 55L17 58M12 61L15 62" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const DISH_CARDS = [
  {
    name: "Hyderabadi Paneer Biryani",
    tag: "Bestseller • 25 mins",
    prompt: "Find me paneer biryani under Rs 300",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/%22Hyderabadi_Dum_Biryani%22.jpg/640px-%22Hyderabadi_Dum_Biryani%22.jpg",
    fallback: "from-amber-500 to-orange-600",
  },
  {
    name: "Smoky Paneer Tikka",
    tag: "Spicy • High Protein",
    prompt: "Order smoky paneer tikka",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Paneer_tikka_at_Hyderabad.jpg/640px-Paneer_tikka_at_Hyderabad.jpg",
    fallback: "from-rose-500 to-red-600",
  },
  {
    name: "Crispy Masala Dosa",
    tag: "Light & South Indian",
    prompt: "Get me a crispy masala dosa",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Rava_Masala_Dosa.jpg/640px-Rava_Masala_Dosa.jpg",
    fallback: "from-yellow-500 to-amber-600",
  },
  {
    name: "Warm Gulab Jamun",
    tag: "Sweet Dessert",
    prompt: "I want warm gulab jamun for dessert",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Gulab_jamun_%281%29.jpg/640px-Gulab_jamun_%281%29.jpg",
    fallback: "from-pink-500 to-rose-600",
  },
];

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
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-[1.05fr_1fr] rounded-3xl border border-rose-100 bg-white/95 shadow-2xl shadow-rose-950/10 overflow-hidden">
        <div className="hidden md:flex flex-col justify-between p-8 bg-gradient-to-br from-rose-600 via-orange-500 to-amber-500 text-white">
          <div className="flex items-center gap-3">
            <BrandLogo size={44} />
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">Twiggy Genie</h2>
              <p className="text-xs text-rose-100">Smart Culinary Concierge</p>
            </div>
          </div>
          <div className="space-y-4 my-6">
            <div className="flex items-center gap-3.5 bg-white/15 backdrop-blur-xs rounded-2xl p-3.5 border border-white/20">
              <GenieGirlAvatar size={62} />
              <p className="text-sm font-medium leading-snug">"Hello! Tell me what you are craving—I will check your allergies, diet, and budget automatically!"</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {DISH_CARDS.slice(0, 2).map((d) => (
                <div key={d.name} className="rounded-2xl overflow-hidden bg-black/20 border border-white/20">
                  <img src={d.img} alt={d.name} className="h-24 w-full object-cover" />
                  <p className="px-2.5 py-1.5 text-xs font-semibold truncate">{d.name}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-amber-100">Powered by Streamable MCP & Deterministic Code Guardrails</p>
        </div>

        <form onSubmit={submit} className="p-7 md:p-8 space-y-4">
          <div className="flex items-center gap-3 md:hidden">
            <BrandLogo size={40} />
            <h1 className="text-xl font-bold text-stone-900">Twiggy Genie</h1>
          </div>
          <div>
            <h1 className="text-xl font-bold text-stone-900">{mode === "signup" ? "Create your food profile" : "Welcome back"}</h1>
            <p className="text-xs text-stone-500">Personalized diet, allergen & budget protection</p>
          </div>
          <div className="grid grid-cols-2 rounded-2xl bg-rose-50/80 p-1 text-xs font-semibold">
            <button type="button" onClick={() => setMode("signup")} className={`py-2 rounded-xl transition cursor-pointer ${mode === "signup" ? "bg-white text-rose-600 shadow-xs" : "text-stone-600"}`}>Sign up</button>
            <button type="button" onClick={() => setMode("login")} className={`py-2 rounded-xl transition cursor-pointer ${mode === "login" ? "bg-white text-rose-600 shadow-xs" : "text-stone-600"}`}>Log in</button>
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
                <label className="block text-xs font-medium text-stone-500 mb-1">Default budget (₹)</label>
                <input name="budget" type="number" defaultValue={500} min={1} className={field} />
              </div>
            </>)}
          </div>
          {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-600">{error}</p>}
          <button className={`${primaryBtn} w-full`}>{mode === "signup" ? "Start Ordering with Genie" : "Log in"}</button>
        </form>
      </div>
    </div>
  );
}

type Cart = { items: { dish_id: string; name: string; qty: number; price: number }[]; total: number };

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
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-rose-100/80 bg-white/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo size={40} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-rose-600 to-orange-500 bg-clip-text text-transparent">Twiggy Genie</h1>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Safe MCP Live</span>
              </div>
              <p className="text-xs text-stone-500">Your personal AI food concierge</p>
            </div>
          </div>
          <button onClick={logout} className="rounded-xl border border-rose-200 bg-rose-50/50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer">Log out</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
        {/* Genie Girl Hostess Greeting + Realistic Food Showcase */}
        <section className="rounded-3xl border border-rose-100 bg-white/90 p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-rose-100/70">
            <div className="flex items-center gap-4">
              <GenieGirlAvatar size={72} />
              <div>
                <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 mb-1">Genie Hostess</span>
                <h2 className="text-base md:text-lg font-bold text-stone-900">Hello! I am Genie — what delicious dish can I get you today?</h2>
                <p className="text-xs text-stone-500">Tap any dish below to ask me, or type your own craving, budget & spice preference!</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {DISH_CARDS.map((dish) => (
              <button
                key={dish.name}
                type="button"
                disabled={busy}
                onClick={() => sendMessage({ text: dish.prompt })}
                className="group text-left rounded-2xl border border-stone-200/80 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-rose-300 transition cursor-pointer disabled:opacity-60"
              >
                <div className={`relative h-28 w-full bg-gradient-to-br ${dish.fallback} overflow-hidden`}>
                  <img
                    src={dish.img}
                    alt={dish.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                  />
                  <span className="absolute bottom-2 left-2 rounded-full bg-black/65 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-semibold text-white">{dish.tag}</span>
                </div>
                <div className="p-3">
                  <p className="text-xs font-bold text-stone-900 group-hover:text-rose-600 transition truncate">{dish.name}</p>
                  <p className="text-[11px] text-orange-600 font-medium mt-0.5">Tap to order →</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Chat + Live Cart */}
        <div className="grid gap-6 lg:grid-cols-[1fr_330px] items-start">
          <section className="rounded-3xl border border-rose-100 bg-white/95 p-4 md:p-5 shadow-sm space-y-4">
            <div className="space-y-3.5">
              {messages.length === 0 && (
                <div className="flex items-start gap-3 rounded-2xl bg-gradient-to-r from-rose-50/80 via-orange-50/70 to-amber-50/70 border border-rose-100 p-4">
                  <GenieGirlAvatar size={48} />
                  <div className="text-xs text-stone-700 space-y-1">
                    <p className="font-bold text-rose-700">Genie says Hello!</p>
                    <p>Try saying: <span className="font-semibold text-stone-900">"Something spicy under ₹300, no peanuts"</span> or tap one of the dishes above!</p>
                  </div>
                </div>
              )}

              {messages.map((m) => (
                <div key={m.id} className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  {m.role !== "user" && <GenieGirlAvatar size={38} />}
                  <div className={`max-w-[85%] rounded-2xl p-3.5 text-sm ${m.role === "user" ? "bg-gradient-to-r from-rose-600 to-orange-500 text-white shadow-sm" : "bg-stone-50 border border-stone-200/80 text-stone-800"}`}>
                    <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${m.role === "user" ? "text-rose-100" : "text-rose-600"}`}>
                      {m.role === "user" ? "You" : "Genie"}
                    </div>
                    <div className="space-y-2">
                      {m.parts.map((p, i) => {
                        if (p.type === "text") return <p key={i} className="whitespace-pre-wrap leading-relaxed">{p.text}</p>;
                        if (p.type === "dynamic-tool" || p.type.startsWith("tool-")) {
                          const t = p as { toolName?: string; input?: unknown; output?: unknown; state: string };
                          return (
                            <details key={i} className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3 py-1.5 text-xs text-emerald-950">
                              <summary className="cursor-pointer font-semibold select-none">MCP Tool: {t.toolName ?? p.type.slice(5)} <span className="font-normal text-emerald-700">({t.state})</span></summary>
                              <pre className="mt-1.5 overflow-x-auto rounded-lg bg-white p-2 text-[11px] text-stone-700 border border-emerald-100">{JSON.stringify({ input: t.input, output: t.output }, null, 2)}</pre>
                            </details>
                          );
                        }
                        return null;
                      })}
                    </div>
                  </div>
                </div>
              ))}
              {busy && (
                <div className="flex items-center gap-2.5 px-2">
                  <GenieGirlAvatar size={34} />
                  <p className="text-xs font-semibold text-rose-600 animate-pulse">Genie is checking restaurants, allergies & live prices...</p>
                </div>
              )}
            </div>

            {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-600">{error.message}</p>}

            <form className="flex gap-2 pt-3 border-t border-rose-100/80" onSubmit={(e) => {
              e.preventDefault();
              if (!input.trim() || busy) return;
              sendMessage({ text: input });
              setInput("");
            }}>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Genie for dishes, edits, or reply yes to order..." className={field} />
              <button disabled={busy} className={`${primaryBtn} disabled:opacity-50`}>Send</button>
            </form>
          </section>

          <aside className="rounded-3xl border border-rose-100 bg-white/95 p-5 shadow-sm sticky top-20 space-y-4">
            <div className="flex items-center justify-between border-b border-rose-100 pb-3">
              <div className="flex items-center gap-2">
                <BrandLogo size={26} />
                <h2 className="font-bold text-stone-900">Live Cart</h2>
              </div>
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">{cart.items.reduce((n, i) => n + i.qty, 0)} items</span>
            </div>
            {cart.items.length === 0 ? (
              <div className="py-6 text-center space-y-1">
                <p className="text-xs font-medium text-stone-500">Your plate is empty</p>
                <p className="text-[11px] text-stone-400">Pick a dish card or chat with Genie to add items!</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {cart.items.map((i) => (
                  <div key={i.dish_id} className="flex justify-between items-start text-sm gap-2 rounded-xl bg-rose-50/40 px-3 py-2">
                    <span className="text-stone-800"><span className="font-bold text-rose-600">{i.qty}×</span> {i.name}</span>
                    <span className="font-semibold text-stone-900 shrink-0">₹{i.price * i.qty}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="border-t border-rose-100 pt-3 flex justify-between items-center">
              <span className="text-sm font-medium text-stone-500">Total</span>
              <span className="text-xl font-extrabold text-emerald-700">₹{cart.total}</span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
