"use client";
import { useEffect, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

const field = "w-full rounded-xl border border-[#e2dad0] bg-[#faf8f5] px-4 py-2.5 text-sm text-[#1c1917] placeholder:text-[#9c9288] focus:border-[#c85a32] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c85a32]/15 transition";
const primaryBtn = "rounded-xl bg-[#1c1917] px-5 py-2.5 text-sm font-semibold text-[#faf8f5] shadow-sm hover:bg-[#c85a32] active:scale-[0.99] transition cursor-pointer";

function BoutiqueLogo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0">
      <rect x="3" y="3" width="58" height="58" rx="16" fill="#1c1917" />
      <rect x="6" y="6" width="52" height="52" rx="13" stroke="#d4a373" strokeOpacity="0.45" strokeWidth="1.2" />
      <path d="M18 39C18 31.3 24.3 25 32 25C39.7 25 46 31.3 46 39H18Z" stroke="#f6f2ec" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="32" cy="21" r="2.5" fill="#d4a373" />
      <line x1="15" y1="43" x2="49" y2="43" stroke="#c85a32" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M47 15L48.1 17.9L51 19L48.1 20.1L47 23L45.9 20.1L43 19L45.9 17.9L47 15Z" fill="#d4a373" />
    </svg>
  );
}

function GenieHostess({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 128" fill="none" aria-hidden="true" className="shrink-0 genie-float">
      <defs>
        <linearGradient id="halo" x1="15" y1="10" x2="105" y2="115" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#efe7dc" />
          <stop offset="100%" stopColor="#e4d8c8" />
        </linearGradient>
        <linearGradient id="skinSoft" x1="45" y1="30" x2="75" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde4d2" />
          <stop offset="100%" stopColor="#eab998" />
        </linearGradient>
        <linearGradient id="silkDress" x1="35" y1="84" x2="85" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c85a32" />
          <stop offset="100%" stopColor="#9a3b1b" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="64" r="54" fill="url(#halo)" stroke="#d4a373" strokeWidth="1.5" />
      {/* Flowing dark wavy hair */}
      <path d="M34 52C31 70 35 88 43 96C41 82 41 68 43 56Z" fill="#231c1a" />
      <path d="M86 52C89 70 85 88 77 96C79 82 79 68 77 56Z" fill="#231c1a" />
      <path d="M76 28C92 26 101 40 96 58C93 67 87 70 82 66C86 55 83 41 74 34Z" fill="#231c1a" />
      <circle cx="75" cy="30" r="4" fill="#d4a373" />
      {/* Elegant terracotta attire */}
      <path d="M32 114C35 94 46 84 60 84C74 84 85 94 88 114" fill="url(#silkDress)" />
      <path d="M47 85L60 97L73 85" stroke="#f3d5b5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Neck & face */}
      <rect x="54" y="73" width="12" height="14" rx="6" fill="url(#skinSoft)" />
      <path d="M39 51C39 36 48 27 60 27C72 27 81 36 81 51C81 65 72 75 60 75C48 75 39 65 39 51Z" fill="url(#skinSoft)" />
      {/* Soft bangs & golden crescent headpiece */}
      <path d="M38 50C38 33 47 24 60 24C73 24 82 33 82 50C77 40 69 36 60 36C51 36 43 40 38 50Z" fill="#231c1a" />
      <path d="M44 35Q60 29 76 35" stroke="#d4a373" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="60" cy="31.5" r="2.3" fill="#c85a32" />
      {/* Gold drop earrings */}
      <circle cx="38.5" cy="59" r="2.5" fill="#d4a373" />
      <circle cx="81.5" cy="59" r="2.5" fill="#d4a373" />
      {/* Gentle eyes, brows & serene smile */}
      <path d="M47 46Q51 44 55 46" stroke="#231c1a" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M65 46Q69 44 73 46" stroke="#231c1a" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="51" cy="51.5" r="2.7" fill="#1c1917" />
      <circle cx="69" cy="51.5" r="2.7" fill="#1c1917" />
      <circle cx="51.9" cy="50.6" r="0.9" fill="#ffffff" />
      <circle cx="69.9" cy="50.6" r="0.9" fill="#ffffff" />
      <ellipse cx="45.5" cy="57.5" rx="3.5" ry="1.8" fill="#dfa08a" opacity="0.55" />
      <ellipse cx="74.5" cy="57.5" rx="3.5" ry="1.8" fill="#dfa08a" opacity="0.55" />
      <path d="M54.5 61.5C57 64.5 63 64.5 65.5 61.5" stroke="#9a3b1b" strokeWidth="2.1" strokeLinecap="round" />
      {/* Graceful waving hand */}
      <circle cx="28" cy="77" r="6" fill="url(#skinSoft)" />
      <path d="M19 69L22 72M17 75L21 76" stroke="#d4a373" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

type DishItem = {
  name: string;
  subtitle: string;
  category: string;
  veg: boolean;
  rating: string;
  eta: string;
  price: string;
  prompt: string;
  img: string;
};

const MENU_SHOWCASE: DishItem[] = [
  {
    name: "Paneer Dum Biryani",
    subtitle: "Saffron basmati, roasted cashews & mint",
    category: "Biryani",
    veg: true,
    rating: "4.8",
    eta: "22 mins",
    price: "₹280",
    prompt: "Find me paneer dum biryani under Rs 300",
    img: "/food/paneer-biryani.jpg",
  },
  {
    name: "Chargrilled Paneer Tikka",
    subtitle: "Tandoori cottage cheese & mint chutney",
    category: "Starters",
    veg: true,
    rating: "4.7",
    eta: "20 mins",
    price: "₹240",
    prompt: "Order smoky paneer tikka",
    img: "/food/paneer-tikka.jpg",
  },
  {
    name: "Hyderabadi Chicken Biryani",
    subtitle: "Slow-cooked aromatic rice with raita",
    category: "Biryani",
    veg: false,
    rating: "4.9",
    eta: "28 mins",
    price: "₹290",
    prompt: "Find me spicy chicken biryani",
    img: "/food/chicken-biryani.jpg",
  },
  {
    name: "Royal Handi Dum Biryani",
    subtitle: "Caramelized onions, whole spices & lemon",
    category: "Biryani",
    veg: false,
    rating: "4.8",
    eta: "30 mins",
    price: "₹320",
    prompt: "Order royal chicken dum biryani",
    img: "/food/dum-biryani.jpg",
  },
  {
    name: "Nalli Mutton Biryani",
    subtitle: "Tender spiced mutton in copper handi",
    category: "Biryani",
    veg: false,
    rating: "4.9",
    eta: "32 mins",
    price: "₹380",
    prompt: "Search for mutton biryani",
    img: "/food/mutton-biryani.jpg",
  },
  {
    name: "Creamy Shawarma Roll",
    subtitle: "Charred chicken, garlic toum & warm wrap",
    category: "Rolls",
    veg: false,
    rating: "4.6",
    eta: "18 mins",
    price: "₹180",
    prompt: "Get me a chicken shawarma roll",
    img: "/food/shawarma-roll.jpg",
  },
  {
    name: "Warm Gulab Jamun",
    subtitle: "Cardamom-rose syrup khoya dumplings",
    category: "Desserts",
    veg: true,
    rating: "4.9",
    eta: "15 mins",
    price: "₹140",
    prompt: "I want warm gulab jamun for dessert",
    img: "/food/gulab-jamun.jpg",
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
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f6f2ec]">
      <div className="w-full max-w-5xl grid md:grid-cols-[1.08fr_1fr] rounded-[28px] bg-white border border-[#e5ddd2] shadow-xl shadow-stone-900/5 overflow-hidden">
        <div className="hidden md:flex flex-col justify-between p-8 bg-[#1c1917] text-[#f6f2ec]">
          <div className="flex items-center gap-3">
            <BoutiqueLogo size={42} />
            <div>
              <h2 className="text-lg font-bold tracking-tight">Twiggy Genie</h2>
              <p className="text-xs text-[#d4a373]">Curated AI Culinary Concierge</p>
            </div>
          </div>

          <div className="my-5 space-y-4">
            <div className="flex items-center gap-3.5 rounded-2xl bg-white/5 border border-white/10 p-4">
              <GenieHostess size={82} />
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#d4a373]">Hello from Genie</p>
                <p className="text-sm leading-relaxed text-[#ede6dc]">"Discover authentic dishes tailored safely to your diet, allergies, and budget."</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {MENU_SHOWCASE.slice(0, 3).map((d) => (
                <div key={d.name} className="rounded-xl overflow-hidden bg-white/5 border border-white/10">
                  <img src={d.img} alt={d.name} className="h-24 w-full object-cover" />
                  <div className="p-2">
                    <p className="text-[11px] font-semibold truncate">{d.name}</p>
                    <p className="text-[10px] text-[#d4a373]">★ {d.rating} • {d.eta}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#a89f94]">
            <span>Code-Enforced Diet & Allergy Protection</span>
            <span className="text-emerald-400 font-medium">● MCP Server Ready</span>
          </div>
        </div>

        <form onSubmit={submit} className="p-7 md:p-9 space-y-4 bg-white">
          <div className="flex items-center gap-3 md:hidden">
            <BoutiqueLogo size={38} />
            <h1 className="text-xl font-bold text-[#1c1917]">Twiggy Genie</h1>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1c1917]">{mode === "signup" ? "Delicious food, delivered thoughtfully" : "Welcome back"}</h1>
            <p className="text-xs text-[#78716c] mt-1">Your preferences stay protected on every order.</p>
          </div>
          <div className="grid grid-cols-2 rounded-xl bg-[#f6f2ec] p-1 text-xs font-semibold">
            <button type="button" onClick={() => setMode("signup")} className={`py-2 rounded-lg transition cursor-pointer ${mode === "signup" ? "bg-[#1c1917] text-white" : "text-[#57534e]"}`}>Create Account</button>
            <button type="button" onClick={() => setMode("login")} className={`py-2 rounded-lg transition cursor-pointer ${mode === "login" ? "bg-[#1c1917] text-white" : "text-[#57534e]"}`}>Log In</button>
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
                <label className="block text-xs font-medium text-[#78716c] mb-1">Default Budget (₹)</label>
                <input name="budget" type="number" defaultValue={500} min={1} className={field} />
              </div>
            </>)}
          </div>
          {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}
          <button className={`${primaryBtn} w-full`}>{mode === "signup" ? "Start Ordering" : "Log In"}</button>
        </form>
      </div>
    </div>
  );
}

type Cart = { items: { dish_id: string; name: string; qty: number; price: number }[]; total: number };

function Chat({ token, logout }: { token: string; logout: () => void }) {
  const headers = { authorization: `Bearer ${token}` };
  const [input, setInput] = useState("");
  const [activeCat, setActiveCat] = useState("All");
  const [cart, setCart] = useState<Cart>({ items: [], total: 0 });
  const [transport] = useState(() => new DefaultChatTransport({ api: "/api/chat", headers }));
  const { messages, sendMessage, status, error } = useChat({ transport });

  const toolSteps = messages.flatMap((m) => m.parts).filter((p) => "state" in p && p.state === "output-available").length;
  useEffect(() => {
    fetch("/api/cart", { headers }).then((r) => (r.ok ? r.json() : null)).then((c) => c && setCart(c));
  }, [toolSteps, status]);

  const busy = status !== "ready" && status !== "error";
  const visibleDishes = activeCat === "All" ? MENU_SHOWCASE : MENU_SHOWCASE.filter((d) => d.category === activeCat);

  return (
    <div className="min-h-screen bg-[#f6f2ec]">
      <header className="sticky top-0 z-20 bg-[#faf8f5]/95 backdrop-blur-md border-b border-[#e5ddd2]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BoutiqueLogo size={38} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-[#1c1917]">Twiggy <span className="text-[#c85a32]">Genie</span></h1>
                <span className="rounded-full bg-[#166534]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#166534]">● Guardrails Active</span>
              </div>
              <p className="text-[11px] text-[#78716c]">Thoughtful AI Food Concierge</p>
            </div>
          </div>
          <button onClick={logout} className="rounded-xl border border-[#dfd6ca] bg-white px-3.5 py-1.5 text-xs font-medium text-[#44403c] hover:bg-[#efe9e0] transition cursor-pointer">Log out</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
        {/* Refined Welcome Banner with Genie Hostess */}
        <section className="rounded-[24px] bg-white border border-[#e5ddd2] p-5 md:p-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <GenieHostess size={88} />
              <div className="space-y-1">
                <span className="inline-block rounded-full bg-[#f6f2ec] border border-[#e2d8cb] px-3 py-0.5 text-[11px] font-semibold text-[#c85a32]">Hello! Welcome to Twiggy Genie</span>
                <h2 className="text-lg md:text-xl font-bold text-[#1c1917]">What would you love to eat today?</h2>
                <p className="text-xs text-[#78716c] max-w-xl">Select any signature dish below or tell me your craving, spice level, and budget—I will verify allergies and preview your order before checkout.</p>
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => sendMessage({ text: "Order something spicy under Rs 300 that arrives in 30 minutes" })}
              className="shrink-0 rounded-xl bg-[#c85a32] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#b04b26] transition cursor-pointer"
            >
              Curate a Meal Under ₹300
            </button>
          </div>
        </section>

        {/* Signature Dishes with Your 7 Real Photos */}
        <section className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#57534e]">Signature Dishes</h3>
            <div className="flex flex-wrap gap-2">
              {["All", "Biryani", "Starters", "Rolls", "Desserts"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${activeCat === cat ? "bg-[#1c1917] text-white" : "bg-white text-[#57534e] border border-[#e2dad0] hover:border-[#c85a32]"}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleDishes.map((dish) => (
              <div
                key={dish.name}
                onClick={() => !busy && sendMessage({ text: dish.prompt })}
                className="group rounded-2xl bg-white border border-[#e5ddd2] overflow-hidden shadow-xs hover:shadow-md hover:border-[#c85a32]/60 transition cursor-pointer flex flex-col justify-between"
              >
                <div className="relative h-44 w-full bg-[#e8e0d5] overflow-hidden">
                  <img src={dish.img} alt={dish.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1c1917] shadow-xs">{dish.price}</span>
                  <span className="absolute top-3 right-3 h-5 w-5 rounded bg-white/95 flex items-center justify-center shadow-xs" title={dish.veg ? "Vegetarian" : "Non-Vegetarian"}>
                    <span className={`h-2.5 w-2.5 rounded-full ${dish.veg ? "bg-[#166534]" : "bg-[#b91c1c]"}`} />
                  </span>
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-semibold text-white">
                    <span className="rounded bg-[#166534] px-1.5 py-0.5 text-[10px]">★ {dish.rating}</span>
                    <span>{dish.eta}</span>
                  </div>
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1c1917] truncate group-hover:text-[#c85a32] transition">{dish.name}</p>
                    <p className="text-[11px] text-[#78716c] truncate mt-0.5">{dish.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    className="h-8 w-8 rounded-full border border-[#dfd6ca] bg-[#faf8f5] text-[#1c1917] font-bold text-sm flex items-center justify-center shrink-0 group-hover:bg-[#c85a32] group-hover:text-white group-hover:border-[#c85a32] transition cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Chat + Live Cart */}
        <div className="grid gap-6 lg:grid-cols-[1fr_340px] items-start">
          <section className="rounded-[24px] bg-white border border-[#e5ddd2] p-4 md:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#efe9e0] pb-3">
              <div className="flex items-center gap-2.5">
                <GenieHostess size={42} />
                <div>
                  <h3 className="text-sm font-bold text-[#1c1917]">Genie Concierge Chat</h3>
                  <p className="text-[11px] text-[#78716c]">Real-time MCP tools, allergy checks & cart preview</p>
                </div>
              </div>
            </div>

            <div className="space-y-3.5">
              {messages.length === 0 && (
                <div className="rounded-2xl bg-[#faf8f5] border border-[#eae2d7] p-4 text-xs text-[#57534e] space-y-1">
                  <p className="font-semibold text-[#1c1917]">Hello! How can I help with your meal today?</p>
                  <p>Tap any dish photo above or type a request like <span className="font-semibold text-[#c85a32]">"2 paneer tikka and 1 gulab jamun"</span>.</p>
                </div>
              )}

              {messages.map((m) => (
                <div key={m.id} className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  {m.role !== "user" && <GenieHostess size={38} />}
                  <div className={`max-w-[84%] rounded-2xl p-3.5 text-sm ${m.role === "user" ? "bg-[#1c1917] text-[#faf8f5]" : "bg-[#faf8f5] border border-[#e5ddd2] text-[#1c1917]"}`}>
                    <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${m.role === "user" ? "text-[#d4a373]" : "text-[#c85a32]"}`}>
                      {m.role === "user" ? "You" : "Genie"}
                    </div>
                    <div className="space-y-2">
                      {m.parts.map((p, i) => {
                        if (p.type === "text") return <p key={i} className="whitespace-pre-wrap leading-relaxed">{p.text}</p>;
                        if (p.type === "dynamic-tool" || p.type.startsWith("tool-")) {
                          const t = p as { toolName?: string; input?: unknown; output?: unknown; state: string };
                          return (
                            <details key={i} className="rounded-xl border border-[#dfd6ca] bg-white px-3 py-1.5 text-xs text-[#44403c]">
                              <summary className="cursor-pointer font-semibold select-none">Tool: {t.toolName ?? p.type.slice(5)} <span className="font-normal text-[#166534]">({t.state})</span></summary>
                              <pre className="mt-1.5 overflow-x-auto rounded-lg bg-[#faf8f5] p-2 text-[11px] text-[#44403c] border border-[#efe9e0]">{JSON.stringify({ input: t.input, output: t.output }, null, 2)}</pre>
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
                  <GenieHostess size={34} />
                  <p className="text-xs font-medium text-[#c85a32] animate-pulse">Genie is checking restaurants & guardrails...</p>
                </div>
              )}
            </div>

            {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">{error.message}</p>}

            <form className="flex gap-2 pt-3 border-t border-[#efe9e0]" onSubmit={(e) => {
              e.preventDefault();
              if (!input.trim() || busy) return;
              sendMessage({ text: input });
              setInput("");
            }}>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Genie for dishes, edits, or reply yes to place order..." className={field} />
              <button disabled={busy} className={`${primaryBtn} disabled:opacity-50`}>Send</button>
            </form>
          </section>

          <aside className="rounded-[24px] bg-white border border-[#e5ddd2] p-5 shadow-xs sticky top-20 space-y-4">
            <div className="flex items-center justify-between border-b border-[#efe9e0] pb-3">
              <h2 className="font-bold text-[#1c1917]">Your Plate</h2>
              <span className="rounded-full bg-[#f6f2ec] px-2.5 py-0.5 text-xs font-semibold text-[#c85a32]">{cart.items.reduce((n, i) => n + i.qty, 0)} items</span>
            </div>
            {cart.items.length === 0 ? (
              <div className="py-7 text-center space-y-1">
                <p className="text-xs font-semibold text-[#57534e]">Your plate is empty</p>
                <p className="text-[11px] text-[#9c9288]">Click + on any dish card to add it.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {cart.items.map((i) => (
                  <div key={i.dish_id} className="flex justify-between items-center text-xs gap-2 rounded-xl bg-[#faf8f5] border border-[#efe9e0] px-3 py-2.5">
                    <span className="font-medium text-[#1c1917]"><span className="font-bold text-[#c85a32]">{i.qty}×</span> {i.name}</span>
                    <span className="font-bold text-[#1c1917] shrink-0">₹{i.price * i.qty}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="rounded-xl bg-[#166534] p-3.5 text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-emerald-100">Total</p>
                <p className="text-lg font-bold">₹{cart.total}</p>
              </div>
              <button
                type="button"
                disabled={busy || cart.items.length === 0}
                onClick={() => sendMessage({ text: "yes" })}
                className="rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#166534] hover:bg-emerald-50 disabled:opacity-50 transition cursor-pointer"
              >
                Confirm Order →
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
