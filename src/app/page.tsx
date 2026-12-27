"use client";
import { useEffect, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

const field = "w-full rounded-2xl border border-stone-200 bg-[#faf6f2] px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#ff5200] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff5200]/20 transition";
const primaryBtn = "rounded-2xl bg-gradient-to-r from-[#ff5200] to-[#ff2e54] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#ff5200]/25 hover:brightness-105 active:scale-[0.99] transition cursor-pointer";

function TwiggyLogo({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id="lampBg" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff5200" />
          <stop offset="100%" stopColor="#ff1e56" />
        </linearGradient>
        <linearGradient id="goldGlow" x1="16" y1="14" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#lampBg)" />
      {/* Magic Genie Lamp */}
      <path d="M18 39C18 33 24 29 33 29C40 29 45 32 48 27C50 24 52 24 52 26C52 31 46 39 38 41H22C19.5 41 18 40 18 39Z" fill="url(#goldGlow)" />
      <path d="M18 36C13 36 12 31 16 30C18 29.5 19.5 31 19 33" stroke="#fde047" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="31" cy="44.5" rx="9" ry="2.5" fill="#ffffff" />
      {/* Magic Sparkle */}
      <path d="M47 13L48.5 17L52.5 18.5L48.5 20L47 24L45.5 20L41.5 18.5L45.5 17L47 13Z" fill="#fef08a" />
      <circle cx="35" cy="18" r="2" fill="#fed7aa" />
    </svg>
  );
}

function Genie3DGirl({ size = 116 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 140 150" fill="none" aria-hidden="true" className="shrink-0 genie-float drop-shadow-xl">
      <defs>
        <radialGradient id="skin3d" cx="42%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#ffe2cc" />
          <stop offset="65%" stopColor="#f6b992" />
          <stop offset="100%" stopColor="#df9368" />
        </radialGradient>
        <radialGradient id="hair3d" cx="35%" cy="25%" r="70%">
          <stop offset="0%" stopColor="#4c1d95" />
          <stop offset="55%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#0f0c29" />
        </radialGradient>
        <linearGradient id="vest3d" x1="35" y1="88" x2="105" y2="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff5200" />
          <stop offset="100%" stopColor="#e11d48" />
        </linearGradient>
        <linearGradient id="gold3d" x1="40" y1="20" x2="100" y2="95" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      {/* Soft glow aura */}
      <ellipse cx="70" cy="142" rx="34" ry="6" fill="#000000" opacity="0.22" />
      {/* Flowing Genie Ponytail */}
      <path d="M90 34C112 28 124 46 116 68C111 81 101 86 93 80C99 66 96 48 86 40Z" fill="url(#hair3d)" />
      <circle cx="89" cy="36" r="6" fill="url(#gold3d)" />
      {/* 3D Torso & Gold-trimmed Genie Jacket */}
      <path d="M36 138C39 112 51 98 70 98C89 98 101 112 104 138Z" fill="url(#vest3d)" />
      <path d="M54 99L70 116L86 99" stroke="url(#gold3d)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Neck */}
      <rect x="62" y="84" width="16" height="18" rx="8" fill="url(#skin3d)" />
      {/* Golden Hoop Earrings */}
      <circle cx="43" cy="68" r="5.5" stroke="url(#gold3d)" strokeWidth="2.5" />
      <circle cx="97" cy="68" r="5.5" stroke="url(#gold3d)" strokeWidth="2.5" />
      {/* 3D Stylized Head */}
      <path d="M43 58C43 38 54 27 70 27C86 27 97 38 97 58C97 76 86 88 70 88C54 88 43 76 43 58Z" fill="url(#skin3d)" />
      {/* Voluminous Front Hair & Golden Tiara */}
      <path d="M41 56C41 34 53 23 70 23C87 23 99 34 99 56C93 44 83 39 70 39C57 39 47 44 41 56Z" fill="url(#hair3d)" />
      <path d="M48 37Q70 29 92 37" stroke="url(#gold3d)" strokeWidth="3.5" strokeLinecap="round" />
      <polygon points="70,27 74,34 70,38 66,34" fill="#ff2e54" stroke="#fef08a" strokeWidth="1.2" />
      {/* Large Expressive 3D Eyes */}
      <ellipse cx="58" cy="59" rx="5.5" ry="6.2" fill="#ffffff" />
      <ellipse cx="82" cy="59" rx="5.5" ry="6.2" fill="#ffffff" />
      <circle cx="58.5" cy="59.5" r="3.8" fill="#1e1b4b" />
      <circle cx="82.5" cy="59.5" r="3.8" fill="#1e1b4b" />
      <circle cx="59.8" cy="57.8" r="1.4" fill="#ffffff" />
      <circle cx="83.8" cy="57.8" r="1.4" fill="#ffffff" />
      {/* Eyebrows & Rosy Cheeks */}
      <path d="M52 50Q58 47 64 50" stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M76 50Q82 47 88 50" stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="51" cy="67" rx="5" ry="2.8" fill="#fb7185" opacity="0.55" />
      <ellipse cx="89" cy="67" rx="5" ry="2.8" fill="#fb7185" opacity="0.55" />
      {/* Friendly Smile */}
      <path d="M62 71C65 76 75 76 78 71" stroke="#be123c" strokeWidth="2.8" strokeLinecap="round" />
      {/* Waving Hand + Magic Sparkles */}
      <path d="M40 112C29 108 24 98 27 89" stroke="url(#vest3d)" strokeWidth="10" strokeLinecap="round" />
      <circle cx="27" cy="86" r="7.5" fill="url(#skin3d)" />
      <path d="M16 76L19 80M12 84L17 85M22 72L23 76" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

type DishCard = {
  name: string;
  category: string;
  veg: boolean;
  rating: string;
  time: string;
  priceHint: string;
  prompt: string;
  img: string;
};

const DISHES: DishCard[] = [
  {
    name: "Paneer Dum Biryani",
    category: "Biryani",
    veg: true,
    rating: "4.8",
    time: "22 mins",
    priceHint: "Under ₹300",
    prompt: "Find me paneer dum biryani under Rs 300",
    img: "/food/paneer-biryani.jpg",
  },
  {
    name: "Chargrilled Paneer Tikka",
    category: "Paneer",
    veg: true,
    rating: "4.7",
    time: "20 mins",
    priceHint: "₹240",
    prompt: "Order smoky paneer tikka",
    img: "/food/paneer-tikka.jpg",
  },
  {
    name: "Hyderabadi Chicken Biryani",
    category: "Biryani",
    veg: false,
    rating: "4.9",
    time: "28 mins",
    priceHint: "₹290",
    prompt: "Find me spicy chicken biryani",
    img: "/food/chicken-biryani.jpg",
  },
  {
    name: "Royal Handi Dum Biryani",
    category: "Biryani",
    veg: false,
    rating: "4.8",
    time: "30 mins",
    priceHint: "₹320",
    prompt: "Order royal chicken dum biryani",
    img: "/food/dum-biryani.jpg",
  },
  {
    name: "Nalli Mutton Biryani",
    category: "Biryani",
    veg: false,
    rating: "4.9",
    time: "32 mins",
    priceHint: "₹380",
    prompt: "Search for mutton biryani",
    img: "/food/mutton-biryani.jpg",
  },
  {
    name: "Creamy Shawarma Roll",
    category: "Rolls",
    veg: false,
    rating: "4.6",
    time: "18 mins",
    priceHint: "₹180",
    prompt: "Get me a chicken shawarma roll",
    img: "/food/shawarma-roll.jpg",
  },
  {
    name: "Warm Gulab Jamun",
    category: "Desserts",
    veg: true,
    rating: "4.9",
    time: "15 mins",
    priceHint: "₹140",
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
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#faf5f0]">
      <div className="w-full max-w-5xl grid md:grid-cols-[1.08fr_1fr] rounded-[32px] bg-white shadow-2xl shadow-stone-900/10 overflow-hidden border border-stone-200/70">
        {/* Dark Editorial Showcase Left Panel (inspired by reference #1) */}
        <div className="hidden md:flex flex-col justify-between p-8 bg-[#161210] text-white relative overflow-hidden">
          <div className="flex items-center gap-3 z-10">
            <TwiggyLogo size={44} />
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">Twiggy Genie</h2>
              <p className="text-xs text-orange-300">AI Food Delivery • MCP Powered</p>
            </div>
          </div>

          <div className="my-5 space-y-4 z-10">
            <div className="flex items-center gap-3 rounded-3xl bg-white/10 border border-white/10 p-4 backdrop-blur-xs">
              <Genie3DGirl size={92} />
              <div className="space-y-1">
                <span className="inline-block rounded-full bg-[#ff5200] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">Hello! I am Genie</span>
                <p className="text-sm font-semibold leading-snug text-orange-50">"Discover deliciousness anytime, anywhere — filtered safely for your diet & allergies!"</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {DISHES.slice(0, 3).map((d) => (
                <div key={d.name} className="rounded-2xl overflow-hidden bg-white/5 border border-white/10">
                  <img src={d.img} alt={d.name} className="h-24 w-full object-cover" />
                  <div className="p-2">
                    <p className="text-[11px] font-bold truncate">{d.name}</p>
                    <p className="text-[10px] text-amber-300">★ {d.rating} • {d.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-stone-400 z-10">
            <span>Code-Enforced Allergy & Diet Guardrails</span>
            <span className="text-emerald-400 font-semibold">● Live MCP</span>
          </div>
        </div>

        {/* Clean Warm Peach Form Right Panel */}
        <form onSubmit={submit} className="p-7 md:p-9 space-y-4 bg-white">
          <div className="flex items-center gap-3 md:hidden">
            <TwiggyLogo size={40} />
            <h1 className="text-xl font-extrabold text-stone-900">Twiggy Genie</h1>
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">{mode === "signup" ? "Delicious food, delivered smart" : "Welcome back!"}</h1>
            <p className="text-xs text-stone-500 mt-0.5">Set your diet, allergies & budget once — Genie protects every order.</p>
          </div>
          <div className="grid grid-cols-2 rounded-2xl bg-[#faf5f0] p-1 text-xs font-bold">
            <button type="button" onClick={() => setMode("signup")} className={`py-2.5 rounded-xl transition cursor-pointer ${mode === "signup" ? "bg-[#ff5200] text-white shadow-xs" : "text-stone-600"}`}>Create Account</button>
            <button type="button" onClick={() => setMode("login")} className={`py-2.5 rounded-xl transition cursor-pointer ${mode === "login" ? "bg-[#ff5200] text-white shadow-xs" : "text-stone-600"}`}>Log In</button>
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
                <label className="block text-xs font-semibold text-stone-500 mb-1">Default Budget (₹)</label>
                <input name="budget" type="number" defaultValue={500} min={1} className={field} />
              </div>
            </>)}
          </div>
          {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-600">{error}</p>}
          <button className={`${primaryBtn} w-full`}>{mode === "signup" ? "Continue to Genie →" : "Log In →"}</button>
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
  const filteredDishes = activeCat === "All" ? DISHES : DISHES.filter((d) => d.category === activeCat);

  return (
    <div className="min-h-screen bg-[#faf5f0]">
      {/* Top Swiggy/Zomato Style Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-stone-200/70">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TwiggyLogo size={40} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-tight text-stone-900">Twiggy <span className="text-[#ff5200]">Genie</span></h1>
                <span className="rounded-full bg-[#1ba672]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#1ba672]">● MCP Guardrails ON</span>
              </div>
              <p className="text-[11px] text-stone-500">Express AI Delivery • Diet & Allergy Safe</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center rounded-full bg-[#ff5200] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs">Delivery</span>
            <button onClick={logout} className="rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition cursor-pointer">Log out</button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
        {/* Hero Promo Banner with 3D Genie Girl Saying Hello (Reference #1 + #2) */}
        <section className="relative rounded-[28px] bg-gradient-to-r from-[#181311] via-[#261914] to-[#ff5200] p-5 md:p-7 text-white shadow-xl shadow-stone-900/10 overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4 md:gap-5">
              <div className="relative">
                <Genie3DGirl size={114} />
                <span className="absolute -top-1 -right-2 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#ff5200] shadow-md">Hello! 👋</span>
              </div>
              <div className="space-y-1.5">
                <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">Genie AI Concierge</span>
                <h2 className="text-xl md:text-2xl font-extrabold leading-tight">Delicious food, delivered fast!</h2>
                <p className="text-xs md:text-sm text-orange-100/90 max-w-xl">Hi! I am Genie. Tap any dish photo below or tell me your craving, spice level & budget—I will verify allergies and preview your cart safely.</p>
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => sendMessage({ text: "Order something spicy under Rs 300 that arrives in 30 minutes" })}
              className="shrink-0 rounded-2xl bg-white px-5 py-3 text-xs font-extrabold text-[#ff5200] shadow-md hover:bg-orange-50 transition cursor-pointer"
            >
              ✨ Surprise Me Under ₹300
            </button>
          </div>
        </section>

        {/* Categories + 7 Realistic Food Cards */}
        <section className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-extrabold text-stone-900">What is on your mind?</h3>
            <div className="flex flex-wrap gap-2">
              {["All", "Biryani", "Paneer", "Rolls", "Desserts"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${activeCat === cat ? "bg-[#ff5200] text-white shadow-xs" : "bg-white text-stone-600 border border-stone-200/80 hover:border-[#ff5200]/50"}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredDishes.map((dish) => (
              <div
                key={dish.name}
                onClick={() => !busy && sendMessage({ text: dish.prompt })}
                className="group rounded-[24px] bg-white border border-stone-200/70 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-0.5 transition duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div className="relative h-36 w-full bg-stone-900 overflow-hidden">
                  <img src={dish.img} alt={dish.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute top-2.5 left-2.5 rounded-lg bg-white/95 px-2 py-0.5 text-[10px] font-extrabold text-stone-900 shadow-xs">{dish.priceHint}</span>
                  <span className="absolute top-2.5 right-2.5 h-5 w-5 rounded-md bg-white/95 flex items-center justify-center shadow-xs" title={dish.veg ? "Pure Veg" : "Non-Veg"}>
                    <span className={`h-2.5 w-2.5 rounded-full ${dish.veg ? "bg-[#1ba672]" : "bg-red-600"}`} />
                  </span>
                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-bold text-white">
                    <span className="rounded-md bg-[#1ba672] px-1.5 py-0.5 text-[10px]">★ {dish.rating}</span>
                    <span>{dish.time}</span>
                  </div>
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-stone-900 truncate group-hover:text-[#ff5200] transition">{dish.name}</p>
                    <p className="text-[11px] text-stone-400">{dish.category} • Ask Genie</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    className="h-8 w-8 rounded-full bg-[#ff5200] text-white font-bold text-base flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Genie Chat + Green View Cart Panel (Reference #2) */}
        <div className="grid gap-6 lg:grid-cols-[1fr_340px] items-start">
          <section className="rounded-[28px] bg-white border border-stone-200/70 p-4 md:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2.5">
                <Genie3DGirl size={44} />
                <div>
                  <h3 className="text-sm font-extrabold text-stone-900">Chat with Genie</h3>
                  <p className="text-[11px] text-stone-500">Multi-turn edits, allergy checks & 1-tap order confirmation</p>
                </div>
              </div>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-[#ff5200]">Live Stream</span>
            </div>

            <div className="space-y-3.5">
              {messages.length === 0 && (
                <div className="rounded-2xl bg-[#faf5f0] border border-orange-100 p-4 text-xs text-stone-700 space-y-1.5">
                  <p className="font-extrabold text-[#ff5200]">👋 Hello! I am ready to take your order.</p>
                  <p>Click any dish photo above or type something like <span className="font-bold text-stone-900">"2 paneer tikka and 1 gulab jamun"</span>.</p>
                </div>
              )}

              {messages.map((m) => (
                <div key={m.id} className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  {m.role !== "user" && <Genie3DGirl size={40} />}
                  <div className={`max-w-[84%] rounded-2xl p-3.5 text-sm ${m.role === "user" ? "bg-[#ff5200] text-white shadow-sm" : "bg-[#faf5f0] border border-stone-200/80 text-stone-800"}`}>
                    <div className={`text-[10px] font-extrabold uppercase tracking-wider mb-1 ${m.role === "user" ? "text-orange-100" : "text-[#ff5200]"}`}>
                      {m.role === "user" ? "You" : "Genie"}
                    </div>
                    <div className="space-y-2">
                      {m.parts.map((p, i) => {
                        if (p.type === "text") return <p key={i} className="whitespace-pre-wrap leading-relaxed">{p.text}</p>;
                        if (p.type === "dynamic-tool" || p.type.startsWith("tool-")) {
                          const t = p as { toolName?: string; input?: unknown; output?: unknown; state: string };
                          return (
                            <details key={i} className="rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs text-emerald-950">
                              <summary className="cursor-pointer font-bold select-none">MCP Tool: {t.toolName ?? p.type.slice(5)} <span className="font-normal text-[#1ba672]">({t.state})</span></summary>
                              <pre className="mt-1.5 overflow-x-auto rounded-lg bg-stone-50 p-2 text-[11px] text-stone-700 border border-stone-200">{JSON.stringify({ input: t.input, output: t.output }, null, 2)}</pre>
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
                  <Genie3DGirl size={36} />
                  <p className="text-xs font-bold text-[#ff5200] animate-pulse">Genie is checking live restaurants & guardrails...</p>
                </div>
              )}
            </div>

            {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-600">{error.message}</p>}

            <form className="flex gap-2 pt-3 border-t border-stone-100" onSubmit={(e) => {
              e.preventDefault();
              if (!input.trim() || busy) return;
              sendMessage({ text: input });
              setInput("");
            }}>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search food, edit quantity, or reply yes to place order..." className={field} />
              <button disabled={busy} className={`${primaryBtn} disabled:opacity-50`}>Send</button>
            </form>
          </section>

          {/* Live Cart Card with Swiggy-Green Checkout Bar (Reference #2) */}
          <aside className="rounded-[28px] bg-white border border-stone-200/70 p-5 shadow-sm sticky top-20 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="font-extrabold text-stone-900">Your Plate</h2>
              <span className="rounded-full bg-[#ff5200]/10 px-2.5 py-0.5 text-xs font-extrabold text-[#ff5200]">{cart.items.reduce((n, i) => n + i.qty, 0)} items</span>
            </div>
            {cart.items.length === 0 ? (
              <div className="py-7 text-center space-y-1.5">
                <p className="text-xs font-bold text-stone-600">No dishes added yet</p>
                <p className="text-[11px] text-stone-400">Tap + on any food card to start ordering!</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {cart.items.map((i) => (
                  <div key={i.dish_id} className="flex justify-between items-center text-xs gap-2 rounded-2xl bg-[#faf5f0] px-3.5 py-2.5">
                    <span className="font-semibold text-stone-800"><span className="font-extrabold text-[#ff5200]">{i.qty}×</span> {i.name}</span>
                    <span className="font-extrabold text-stone-900 shrink-0">₹{i.price * i.qty}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="rounded-2xl bg-[#1ba672] p-3.5 text-white flex items-center justify-between shadow-md shadow-[#1ba672]/20">
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold text-emerald-100">Cart Total</p>
                <p className="text-lg font-black">₹{cart.total}</p>
              </div>
              <button
                type="button"
                disabled={busy || cart.items.length === 0}
                onClick={() => sendMessage({ text: "yes" })}
                className="rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#1ba672] hover:bg-emerald-50 disabled:opacity-50 transition cursor-pointer"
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
