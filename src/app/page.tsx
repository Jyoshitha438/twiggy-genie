"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

const field = "w-full rounded-xl border border-[#d9cfc1] bg-[#faf7f2] px-4 py-2.5 text-sm text-[#102a43] placeholder:text-[#829ab1] focus:border-[#0b66a3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0b66a3]/20 transition";
const blueBtn = "rounded-xl bg-[#0b66a3] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#084c7a] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer";

const DB_DISH_NAMES: string[] = [];

function queueGenieSpeech(text: string, interrupt = false) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const clean = text.replace(/[*#_`~>]/g, "").replace(/₹/g, "rupees ").replace(/\s+/g, " ").trim();
  if (!clean) return;
  if (interrupt) window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  const voices = window.speechSynthesis.getVoices();
  const femaleVoice =
    voices.find((v) => /neerja|heera|priya|aditi|raveena|zira|samantha|victoria|female|google uk english female|google हिन्दी/i.test(v.name)) ||
    voices.find((v) => /en-IN/i.test(v.lang)) ||
    voices.find((v) => /en/i.test(v.lang));
  if (femaleVoice) utter.voice = femaleVoice;
  utter.pitch = 1.16;
  utter.rate = 1.04;
  window.speechSynthesis.speak(utter);
}

function VoiceEqualizer({ active, light = false }: { active: boolean; light?: boolean }) {
  if (!active) return null;
  const barColor = light ? "bg-[#f5b942]" : "bg-[#0b66a3]";
  return (
    <span className="inline-flex items-end gap-0.5 h-4 px-1" aria-label="Genie speaking">
      <span className={`w-0.5 rounded-full ${barColor} eq-bar-1`} />
      <span className={`w-0.5 rounded-full ${barColor} eq-bar-2`} />
      <span className={`w-0.5 rounded-full ${barColor} eq-bar-3`} />
      <span className={`w-0.5 rounded-full ${barColor} eq-bar-4`} />
    </span>
  );
}

function BlueEmblem({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0 transition-transform duration-300 hover:rotate-6 hover:scale-105">
      <rect x="3" y="3" width="58" height="58" rx="16" fill="#084c7a" stroke="#f5b942" strokeWidth="1.8" />
      <path d="M17 36C17 44.5 23.7 50 32 50C40.3 50 47 44.5 47 36H17Z" fill="#f5f0e6" />
      <path d="M22 33C25 27 39 27 42 33" stroke="#f5b942" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="36" y1="16" x2="46" y2="31" stroke="#f5b942" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="42" y1="15" x2="49" y2="30" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M21 17L22.2 20L25.2 21.2L22.2 22.4L21 25.4L19.8 22.4L16.8 21.2L19.8 20L21 17Z" fill="#fde047" />
    </svg>
  );
}

function HostessPortrait({ size = 84, speaking = false }: { size?: number; speaking?: boolean }) {
  const [imgOk, setImgOk] = useState(true);
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 rounded-full overflow-hidden border-2 border-[#f5b942] bg-[#084c7a] shadow-md flex items-center justify-center transition-transform duration-300 ${speaking ? "genie-speaking" : "genie-float"}`}
    >
      {imgOk ? (
        <img
          src="/food/genie-hostess.jpg"
          alt="Genie Hostess"
          className="h-full w-full object-cover object-top"
          onError={() => setImgOk(false)}
        />
      ) : (
        <span className="text-lg font-extrabold text-[#f5f0e6]">TG</span>
      )}
    </div>
  );
}

type DishItem = {
  name: string;
  subtitle: string;
  category: string;
  veg: boolean;
  stars: number;
  eta: string;
  price: string;
  prompt: string;
  img: string;
  fallbackImg: string;
};

const CORE_MENU: DishItem[] = [
  // Starters (6)
  {
    name: "Chargrilled Paneer Tikka",
    subtitle: "Tandoori cottage cheese skewers & mint chutney",
    category: "Starters",
    veg: true,
    stars: 5,
    eta: "20 mins",
    price: "₹240",
    prompt: "Order smoky paneer tikka",
    img: "/food/paneer-tikka.png",
    fallbackImg: "/food/paneer-biriyani.png",
  },
  {
    name: "Crispy Tandoori Momos",
    subtitle: "Char-roasted dumplings tossed in spicy tikka marinade",
    category: "Starters",
    veg: true,
    stars: 5,
    eta: "18 mins",
    price: "₹170",
    prompt: "Order crispy tandoori momos",
    img: "/food/tandoori-momos.jpg",
    fallbackImg: "/food/paneer-tikka.png",
  },
  {
    name: "Crispy Gobi Manchurian",
    subtitle: "Wok-tossed cauliflower florets in garlic soy glaze",
    category: "Starters",
    veg: true,
    stars: 4,
    eta: "19 mins",
    price: "₹185",
    prompt: "Order crispy gobi manchurian starter",
    img: "/food/gobi-manchurian.jpg",
    fallbackImg: "/food/paneer-tikka.png",
  },
  {
    name: "Hara Bhara Kebab",
    subtitle: "Spinach, green peas & roasted cashew patties",
    category: "Starters",
    veg: true,
    stars: 5,
    eta: "20 mins",
    price: "₹210",
    prompt: "Get me hara bhara kebab starter",
    img: "/food/hara-bhara-kebab.jpg",
    fallbackImg: "/food/paneer-tikka.png",
  },
  {
    name: "Punjabi Samosa Platter",
    subtitle: "Crisp spiced potato pastry with tamarind & mint chutney",
    category: "Starters",
    veg: true,
    stars: 4,
    eta: "15 mins",
    price: "₹110",
    prompt: "Order hot samosa snacks",
    img: "/food/samosa.jpg",
    fallbackImg: "/food/shawarma.png",
  },
  {
    name: "Spicy Chicken 65",
    subtitle: "Curry-leaf tempered Hyderabadi crispy chicken bites",
    category: "Starters",
    veg: false,
    stars: 5,
    eta: "21 mins",
    price: "₹250",
    prompt: "Order spicy chicken 65 starter",
    img: "/food/chicken-65.jpg",
    fallbackImg: "/food/chicken-biriyani.png",
  },

  // Biryani (5)
  {
    name: "Paneer Dum Biryani",
    subtitle: "Saffron basmati, roasted cashews & fresh mint",
    category: "Biryani",
    veg: true,
    stars: 5,
    eta: "22 mins",
    price: "₹280",
    prompt: "Find me paneer dum biryani under Rs 300",
    img: "/food/paneer-biriyani.png",
    fallbackImg: "/food/biriyani.png",
  },
  {
    name: "Subz Hyderabadi Veg Biryani",
    subtitle: "Garden vegetables, saffron rice & mirchi ka salan",
    category: "Biryani",
    veg: true,
    stars: 4,
    eta: "24 mins",
    price: "₹240",
    prompt: "Order veg dum biryani",
    img: "/food/veg-biryani.jpg",
    fallbackImg: "/food/paneer-biriyani.png",
  },
  {
    name: "Hyderabadi Chicken Biryani",
    subtitle: "Aromatic dum rice served with cucumber raita",
    category: "Biryani",
    veg: false,
    stars: 5,
    eta: "28 mins",
    price: "₹290",
    prompt: "Find me spicy chicken biryani",
    img: "/food/chicken-biriyani.png",
    fallbackImg: "/food/biriyani.png",
  },
  {
    name: "Royal Handi Dum Biryani",
    subtitle: "Caramelized onions, whole spices & fresh lemon",
    category: "Biryani",
    veg: false,
    stars: 4,
    eta: "30 mins",
    price: "₹320",
    prompt: "Order royal chicken dum biryani",
    img: "/food/biriyani.png",
    fallbackImg: "/food/chicken-biriyani.png",
  },
  {
    name: "Nalli Mutton Biryani",
    subtitle: "Slow-braised spiced mutton in traditional handi",
    category: "Biryani",
    veg: false,
    stars: 5,
    eta: "32 mins",
    price: "₹380",
    prompt: "Search for mutton biryani",
    img: "/food/mutton-biriyani.png",
    fallbackImg: "/food/biriyani.png",
  },

  // Curries (4)
  {
    name: "Kadai Paneer",
    subtitle: "Cottage cheese & bell peppers in roasted spice gravy",
    category: "Curries",
    veg: true,
    stars: 5,
    eta: "24 mins",
    price: "₹260",
    prompt: "Find me kadai paneer",
    img: "/food/kadai-paneer.jpg",
    fallbackImg: "/food/paneer-tikka.png",
  },
  {
    name: "Creamy Palak Paneer",
    subtitle: "Velvety spiced spinach gravy with soft paneer cubes",
    category: "Curries",
    veg: true,
    stars: 4,
    eta: "22 mins",
    price: "₹250",
    prompt: "Order palak paneer",
    img: "/food/palak-paneer.jpg",
    fallbackImg: "/food/paneer-tikka.png",
  },
  {
    name: "24-Hour Dal Makhani",
    subtitle: "Slow-simmered black lentils finished with white butter",
    category: "Curries",
    veg: true,
    stars: 5,
    eta: "25 mins",
    price: "₹230",
    prompt: "Order dal makhani",
    img: "/food/dal-makhani.jpg",
    fallbackImg: "/food/paneer-biriyani.png",
  },
  {
    name: "Old Delhi Butter Chicken",
    subtitle: "Chargrilled tandoori chicken in silky tomato makhani sauce",
    category: "Curries",
    veg: false,
    stars: 5,
    eta: "26 mins",
    price: "₹310",
    prompt: "Order butter chicken",
    img: "/food/butter-chicken.jpg",
    fallbackImg: "/food/chicken-biriyani.png",
  },

  // South Indian (3)
  {
    name: "Crispy Masala Dosa",
    subtitle: "Golden rice crepe with spiced potato, sambar & chutney",
    category: "South Indian",
    veg: true,
    stars: 5,
    eta: "18 mins",
    price: "₹150",
    prompt: "Get me a crispy masala dosa",
    img: "/food/masala-dosa.jpg",
    fallbackImg: "/food/paneer-biriyani.png",
  },
  {
    name: "Steamed Idli & Sambar",
    subtitle: "Fluffy rice-lentil cakes with drumstick sambar & coconut chutney",
    category: "South Indian",
    veg: true,
    stars: 5,
    eta: "15 mins",
    price: "₹110",
    prompt: "Order idli sambar",
    img: "/food/idli-sambar.jpg",
    fallbackImg: "/food/paneer-biriyani.png",
  },
  {
    name: "Crispy Medu Vada",
    subtitle: "Golden urad dal lentil donuts with spicy chutney",
    category: "South Indian",
    veg: true,
    stars: 4,
    eta: "16 mins",
    price: "₹120",
    prompt: "Order medu vada",
    img: "/food/medu-vada.jpg",
    fallbackImg: "/food/paneer-tikka.png",
  },

  // Rolls & Breads (2)
  {
    name: "Creamy Shawarma Roll",
    subtitle: "Charred spiced chicken, garlic toum & warm wrap",
    category: "Rolls & Breads",
    veg: false,
    stars: 4,
    eta: "18 mins",
    price: "₹180",
    prompt: "Get me a chicken shawarma roll",
    img: "/food/shawarma.png",
    fallbackImg: "/food/chicken-biriyani.png",
  },
  {
    name: "Garlic Butter Naan Basket",
    subtitle: "Clay-oven leavened flatbread brushed with herb butter",
    category: "Rolls & Breads",
    veg: true,
    stars: 5,
    eta: "15 mins",
    price: "₹95",
    prompt: "Add butter naan to my order",
    img: "/food/butter-naan.jpg",
    fallbackImg: "/food/shawarma.png",
  },

  // Desserts & Drinks (5)
  {
    name: "Warm Gulab Jamun",
    subtitle: "Cardamom-rose syrup khoya dumplings",
    category: "Desserts & Drinks",
    veg: true,
    stars: 5,
    eta: "15 mins",
    price: "₹140",
    prompt: "I want warm gulab jamun for dessert",
    img: "/food/gulab-jamun.png",
    fallbackImg: "/food/paneer-biriyani.png",
  },
  {
    name: "Royal Saffron Rasmalai",
    subtitle: "Soft paneer discs soaked in pistachio saffron milk",
    category: "Desserts & Drinks",
    veg: true,
    stars: 5,
    eta: "16 mins",
    price: "₹170",
    prompt: "Order saffron rasmalai dessert",
    img: "/food/rasmalai.jpg",
    fallbackImg: "/food/gulab-jamun.png",
  },
  {
    name: "Matka Kesar Pista Kulfi",
    subtitle: "Slow-reduced clay-pot cardamom & pistachio ice cream",
    category: "Desserts & Drinks",
    veg: true,
    stars: 5,
    eta: "15 mins",
    price: "₹130",
    prompt: "Get me kesar pista kulfi for dessert",
    img: "/food/kulfi.jpg",
    fallbackImg: "/food/gulab-jamun.png",
  },
  {
    name: "Crisp Jalebi with Rabdi",
    subtitle: "Warm saffron spirals paired with chilled thickened rabdi",
    category: "Desserts & Drinks",
    veg: true,
    stars: 5,
    eta: "18 mins",
    price: "₹165",
    prompt: "Order hot jalebi with rabdi dessert",
    img: "/food/jalebi-rabri.jpg",
    fallbackImg: "/food/gulab-jamun.png",
  },
  {
    name: "Alphonso Mango Lassi",
    subtitle: "Chilled churned yogurt smoothie with saffron & mango pulp",
    category: "Desserts & Drinks",
    veg: true,
    stars: 5,
    eta: "12 mins",
    price: "₹125",
    prompt: "Order chilled mango lassi",
    img: "/food/mango-lassi.jpg",
    fallbackImg: "/food/gulab-jamun.png",
  },
];

// Merge every single dish from src/lib/shop.ts that isn't already listed above
function buildCompleteMenu(): DishItem[] {
  const existingLower = new Set(CORE_MENU.map((d) => d.name.toLowerCase()));
  const extras: DishItem[] = DB_DISH_NAMES.filter((n) => !existingLower.has(n.toLowerCase())).map((name) => {
    const low = name.toLowerCase();
    const isNonVeg = /chicken|mutton|fish|prawn|egg|lamb|keema/.test(low);
    const isDessert = /jamun|rasmalai|kulfi|jalebi|halwa|kheer|brownie|ice|lassi|sweet/.test(low);
    const isBiryani = /biryani|pulao|rice/.test(low);
    const isSouth = /dosa|idli|vada|uttapam/.test(low);
    const category = isDessert ? "Desserts & Drinks" : isBiryani ? "Biryani" : isSouth ? "South Indian" : "Curries";
    const img = isDessert ? "/food/gulab-jamun.png" : isBiryani ? "/food/biriyani.png" : isNonVeg ? "/food/chicken-biriyani.png" : "/food/paneer-tikka.png";
    return {
      name,
      subtitle: "Freshly prepared restaurant specialty • Allergy guarded",
      category,
      veg: !isNonVeg,
      stars: 5,
      eta: "22 mins",
      price: "Menu Price",
      prompt: `Order ${name}`,
      img,
      fallbackImg: "/food/paneer-biriyani.png",
    };
  });
  return [...CORE_MENU, ...extras];
}

const MENU_ITEMS: DishItem[] = buildCompleteMenu();

function StarRow({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-xs tracking-tight" aria-label={`${count} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= count ? "text-[#0b66a3]" : "text-[#cbd2d9]"}>★</span>
      ))}
    </span>
  );
}

export default function Page() {
  const [token, setToken] = useState("");
  useEffect(() => setToken(localStorage.getItem("token") ?? ""), []);
  const save = (t: string) => { localStorage.setItem("token", t); setToken(t); };
  return token ? <Chat token={token} logout={() => save("")} /> : <CoverAndAuth onToken={save} />;
}

function CoverAndAuth({ onToken }: { onToken: (t: string) => void }) {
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
    <div className="min-h-screen bg-[#f5f0e6] text-[#102a43]">
      <nav className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BlueEmblem size={42} />
          <div>
            <span className="text-lg font-extrabold tracking-tight text-[#084c7a]">TWIGGY GENIE</span>
            <p className="text-[11px] text-[#486581]">Authentic AI Culinary Concierge</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-6 text-xs font-semibold text-[#334e68]">
          <a href="#cover" className="border-b-2 border-[#0b66a3] pb-0.5 text-[#0b66a3]">Home</a>
          <a href="#menu-preview" className="hover:text-[#0b66a3] transition">Full Menu ({MENU_ITEMS.length})</a>
          <a href="#start-order" className="rounded-lg bg-[#0b66a3] px-4 py-2 text-white hover:bg-[#084c7a] hover:-translate-y-0.5 transition-all">Sign In</a>
        </div>
      </nav>

      <section id="cover" className="max-w-6xl mx-auto px-4 pt-2 pb-8">
        <div className="hero-shimmer rounded-[28px] bg-gradient-to-br from-[#0b66a3] via-[#084c7a] to-[#053557] text-white p-7 md:p-11 shadow-xl shadow-[#084c7a]/20 grid lg:grid-cols-[1.15fr_0.85fr] gap-8 items-center relative overflow-hidden">
          <span className="twinkle-1 absolute top-6 right-1/3 text-[#fde047] text-sm pointer-events-none select-none">✦</span>
          <span className="twinkle-2 absolute bottom-8 left-1/2 text-[#bae3ff] text-xs pointer-events-none select-none">✦</span>
          <span className="twinkle-3 absolute top-14 left-12 text-[#f5b942] text-xs pointer-events-none select-none">✦</span>

          <div className="space-y-5 z-10 card-reveal">
            <div className="inline-flex items-center gap-3 rounded-full bg-white/10 border border-white/20 pr-4 pl-1.5 py-1.5 backdrop-blur-xs">
              <HostessPortrait size={44} />
              <span className="text-xs font-semibold text-[#f5f0e6]">Hello! I am Genie — your voice & chat food assistant</span>
            </div>
            <div>
              <p className="font-serif italic text-xl md:text-2xl text-[#f5b942]">Authentic & Safe</p>
              <h1 className="text-3xl md:text-5xl font-black tracking-tight uppercase leading-[1.08] mt-1">HOMEMADE & ROYAL FEASTS</h1>
            </div>
            <p className="text-xs md:text-sm text-[#d9e2ec] max-w-lg leading-relaxed">
              Explore all {MENU_ITEMS.length} starters, biryanis, curries, South Indian classics, and royal desserts with live voice responses and code-enforced diet & allergy protection.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a href="#start-order" className="rounded-lg bg-[#f5f0e6] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#084c7a] hover:bg-white hover:-translate-y-0.5 transition-all">Start Ordering</a>
              <a href="#menu-preview" className="rounded-lg border border-white/60 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-white/10 transition">Explore All {MENU_ITEMS.length} Dishes</a>
            </div>
          </div>

          <div className="z-10 mx-auto w-full max-w-sm card-reveal" style={{ animationDelay: "140ms" }}>
            <div className="rounded-2xl border-4 border-[#f5b942]/80 bg-[#f5f0e6] p-2.5 shadow-2xl transition-transform duration-500 hover:scale-[1.02]">
              <div className="relative rounded-xl overflow-hidden aspect-[4/3] bg-[#084c7a]">
                <img src="/food/biriyani.png" alt="Signature Dum Biryani" className="h-full w-full object-cover transition-transform duration-700 hover:scale-110" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-lg bg-[#084c7a]/90 backdrop-blur-xs px-3 py-2 text-white flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold">Royal Handi Dum Biryani</p>
                    <p className="text-[10px] text-[#f5b942]">★★★★★ Chef Special</p>
                  </div>
                  <span className="text-xs font-extrabold text-[#f5f0e6]">₹320</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="menu-preview" className="max-w-6xl mx-auto px-4 pb-12 grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
        <div className="space-y-4">
          <div className="flex items-end justify-between border-b border-[#dfd7c8] pb-3">
            <div>
              <h2 className="text-2xl font-serif font-bold text-[#0b66a3]">signature <span className="font-sans font-light text-[#486581]">highlights</span></h2>
              <div className="h-0.5 w-12 bg-[#0b66a3] mt-1" />
            </div>
            <span className="text-xs font-semibold text-[#486581]">{MENU_ITEMS.length} Dishes Inside</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {[MENU_ITEMS[0], MENU_ITEMS[6], MENU_ITEMS[11], MENU_ITEMS[20]].filter(Boolean).map((item, idx) => (
              <div
                key={item.name}
                style={{ animationDelay: `${idx * 90}ms` }}
                className="card-reveal group rounded-2xl bg-[#faf7f2] border border-[#e3dcd0] overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="h-36 w-full bg-[#dce6f0] overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.name}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = item.fallbackImg; }}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <StarRow count={item.stars} />
                    <span className="text-xs font-extrabold text-[#0b66a3]">{item.price}</span>
                  </div>
                  <p className="text-sm font-bold text-[#102a43]">{item.name}</p>
                  <p className="text-[11px] text-[#627d98] line-clamp-1">{item.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form id="start-order" onSubmit={submit} className="card-reveal rounded-[24px] bg-white border border-[#dfd7c8] p-7 shadow-lg shadow-[#102a43]/5 space-y-4" style={{ animationDelay: "180ms" }}>
          <div className="flex items-center gap-3">
            <HostessPortrait size={54} />
            <div>
              <h2 className="text-lg font-extrabold text-[#102a43]">{mode === "signup" ? "Create Your Food Profile" : "Welcome Back"}</h2>
              <p className="text-xs text-[#627d98]">Sign in to browse all {MENU_ITEMS.length} dishes & talk with Genie</p>
            </div>
          </div>
          <div className="grid grid-cols-2 rounded-xl bg-[#f5f0e6] p-1 text-xs font-bold">
            <button type="button" onClick={() => setMode("signup")} className={`py-2 rounded-lg transition cursor-pointer ${mode === "signup" ? "bg-[#0b66a3] text-white" : "text-[#486581]"}`}>Create Account</button>
            <button type="button" onClick={() => setMode("login")} className={`py-2 rounded-lg transition cursor-pointer ${mode === "login" ? "bg-[#0b66a3] text-white" : "text-[#486581]"}`}>Log In</button>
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
                <label className="block text-xs font-semibold text-[#486581] mb-1">Default Budget (₹)</label>
                <input name="budget" type="number" defaultValue={500} min={1} className={field} />
              </div>
            </>)}
          </div>
          {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}
          <button className={`${blueBtn} w-full`}>{mode === "signup" ? "Enter Twiggy Genie →" : "Log In →"}</button>
        </form>
      </section>
    </div>
  );
}

type Cart = { items: { dish_id: string; name: string; qty: number; price: number }[]; total: number };

const CATEGORIES = ["All", "Starters", "Biryani", "Curries", "South Indian", "Rolls & Breads", "Desserts & Drinks"];

function Chat({ token, logout }: { token: string; logout: () => void }) {
  const headers = { authorization: `Bearer ${token}` };
  const [input, setInput] = useState("");
  const [menuSearch, setMenuSearch] = useState("");
  const [activeCat, setActiveCat] = useState("All");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [listening, setListening] = useState(false);
  const [platePulse, setPlatePulse] = useState(false);
  const [cart, setCart] = useState<Cart>({ items: [], total: 0 });
  const [transport] = useState(() => new DefaultChatTransport({ api: "/api/chat", headers }));
  const { messages, sendMessage, status, error } = useChat({ transport });

  const spokenMsgIdRef = useRef<string>("");
  const spokenIndexRef = useRef<number>(0);
  const prevCountRef = useRef<number>(0);

  const toolSteps = messages.flatMap((m) => m.parts).filter((p) => "state" in p && p.state === "output-available").length;
  useEffect(() => {
    fetch("/api/cart", { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((c: Cart | null) => {
        if (!c) return;
        const count = c.items.reduce((n, i) => n + i.qty, 0);
        if (count !== prevCountRef.current) {
          prevCountRef.current = count;
          setPlatePulse(true);
          setTimeout(() => setPlatePulse(false), 500);
        }
        setCart(c);
      });
  }, [toolSteps, status]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.getVoices();
    const timer = setInterval(() => {
      setIsSpeaking(window.speechSynthesis.speaking);
    }, 180);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const lastAssistant = [...messages].reverse().find((m) => m.role !== "user");
    if (!lastAssistant || muted) return;

    if (lastAssistant.id !== spokenMsgIdRef.current) {
      spokenMsgIdRef.current = lastAssistant.id;
      spokenIndexRef.current = 0;
    }

    const fullText = lastAssistant.parts
      .filter((p) => p.type === "text")
      .map((p) => (p as { text: string }).text)
      .join(" ");

    const unspoken = fullText.slice(spokenIndexRef.current);
    if (!unspoken.trim()) return;

    if (status === "streaming") {
      const match = unspoken.match(/^([\s\S]*?[.!?\n]+)\s*/);
      if (match && match[1].trim().length > 2) {
        spokenIndexRef.current += match[0].length;
        queueGenieSpeech(match[1], false);
      }
    } else if (status === "ready") {
      spokenIndexRef.current = fullText.length;
      queueGenieSpeech(unspoken, false);
    }
  }, [messages, status, muted]);

  const busy = status !== "ready" && status !== "error";

  const visibleItems = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return MENU_ITEMS.filter((d) => {
      const catMatch = activeCat === "All" || d.category === activeCat;
      const textMatch = !q || d.name.toLowerCase().includes(q) || d.subtitle.toLowerCase().includes(q) || d.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [activeCat, menuSearch]);

  const totalItemsCount = cart.items.reduce((n, i) => n + i.qty, 0);

  const toggleMic = () => {
    if (typeof window === "undefined" || busy) return;
    const w = window as unknown as Record<string, unknown>;
    const SR = (w.SpeechRecognition || w.webkitSpeechRecognition) as (new () => {
      lang: string;
      interimResults: boolean;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      start: () => void;
    }) | undefined;
    if (!SR) {
      alert("Voice input works best in Chrome or Edge — you can type your order below!");
      return;
    }
    const rec = new SR();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (e) => {
      const said = e.results?.[0]?.[0]?.transcript?.trim();
      if (said) startChat(said);
    };
    rec.start();
  };

  const startChat = (promptText: string) => {
    if (busy) return;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.getVoices();
    }
    sendMessage({ text: promptText });
  };

  return (
    <div className="min-h-screen bg-[#f5f0e6] text-[#102a43]">
      <header className="sticky top-0 z-20 bg-[#faf7f2]/95 backdrop-blur-md border-b border-[#dfd7c8]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BlueEmblem size={40} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-[#084c7a]">TWIGGY <span className="text-[#0b66a3]">GENIE</span></h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f2fa] border border-[#b6daf2] px-2.5 py-0.5 text-[10px] font-bold text-[#0b66a3]">
                  ● Live Voice & Guardrails
                  <VoiceEqualizer active={isSpeaking} />
                </span>
              </div>
              <p className="text-[11px] text-[#627d98]">Complete Menu ({MENU_ITEMS.length} Dishes) • Blue & Beige Edition</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !muted;
                setMuted(next);
                if (next && typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
              }}
              title={muted ? "Unmute Genie voice" : "Mute Genie voice"}
              className="rounded-xl border border-[#d9cfc1] bg-white px-3 py-1.5 text-xs font-semibold text-[#334e68] hover:bg-[#e6f2fa] hover:text-[#0b66a3] transition cursor-pointer"
            >
              {muted ? "🔇" : "🔊"}
            </button>
            <button
              onClick={() => {
                if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
                logout();
              }}
              className="rounded-xl border border-[#d9cfc1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#334e68] hover:bg-[#e6f2fa] hover:text-[#0b66a3] transition cursor-pointer"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
        {/* Genie Live Chat & Animated Plate */}
        <div className="grid gap-6 lg:grid-cols-[1fr_340px] items-start">
          <section className="rounded-[24px] bg-[#faf7f2] border border-[#dfd7c8] p-4 md:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#e3dcd0] pb-3">
              <div className="flex items-center gap-3">
                <HostessPortrait size={44} speaking={isSpeaking} />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-extrabold text-[#102a43]">Genie Concierge</h3>
                    <VoiceEqualizer active={isSpeaking} />
                  </div>
                  <p className="text-[11px] text-[#627d98]">Speak or type — replies in real-time voice & text</p>
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => startChat("Track my latest order")}
                className="rounded-full border border-[#b6daf2] bg-[#e6f2fa] px-3 py-1 text-[11px] font-bold text-[#084c7a] hover:bg-[#0b66a3] hover:text-white transition cursor-pointer"
              >
                Track Order
              </button>
            </div>

            <div className="space-y-3.5">
              <div className="msg-pop flex gap-2.5 justify-start">
                <HostessPortrait size={38} />
                <div className="max-w-[84%] rounded-2xl p-3.5 text-sm bg-white border border-[#dfd7c8] text-[#102a43] shadow-2xs">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider mb-1 text-[#0b66a3]">Genie</div>
                  <p className="leading-relaxed">
                    Hello! 👋 I&apos;m <span className="font-bold text-[#084c7a]">Genie</span>, your personal food concierge at <span className="font-bold text-[#0b66a3]">Twiggy Genie</span>! Tell me what you&apos;re craving, your budget, or tap any of our {MENU_ITEMS.length} dishes above.
                  </p>
                </div>
              </div>

              {messages.map((m, idx) => {
                const isLatestAssistant = m.role !== "user" && idx === messages.length - 1;
                return (
                  <div key={m.id} className={`msg-pop flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    {m.role !== "user" && <HostessPortrait size={38} speaking={isLatestAssistant && isSpeaking} />}
                    <div className={`max-w-[84%] rounded-2xl p-3.5 text-sm ${m.role === "user" ? "bg-[#0b66a3] text-white shadow-xs" : "bg-white border border-[#dfd7c8] text-[#102a43]"}`}>
                      <div className={`flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider mb-1 ${m.role === "user" ? "text-[#bae3ff]" : "text-[#0b66a3]"}`}>
                        <span>{m.role === "user" ? "You" : "Genie"}</span>
                        {isLatestAssistant && <VoiceEqualizer active={isSpeaking} />}
                      </div>
                      <div className="space-y-2">
                        {m.parts.map((p, i) => {
                          if (p.type === "text") return <p key={i} className="whitespace-pre-wrap leading-relaxed">{(p as { text: string }).text}</p>;
                          if (p.type === "dynamic-tool" || p.type.startsWith("tool-")) {
                            const t = p as { toolName?: string; input?: unknown; output?: unknown; state: string };
                            return (
                              <details key={i} className="rounded-lg border border-[#b6daf2] bg-[#f0f7fc] px-2.5 py-1 text-[11px] text-[#084c7a]">
                                <summary className="cursor-pointer font-semibold select-none">Tool: {t.toolName ?? p.type.slice(5)} <span className="font-normal text-[#0b66a3]">({t.state})</span></summary>
                                <pre className="mt-1 overflow-x-auto rounded bg-white p-2 text-[10px] text-[#334e68] border border-[#d9e2ec]">{JSON.stringify({ input: t.input, output: t.output }, null, 2)}</pre>
                              </details>
                            );
                          }
                          return null;
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}

              {busy && (
                <div className="msg-pop flex items-center gap-2.5 px-2">
                  <HostessPortrait size={34} speaking />
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-white border border-[#dfd7c8] px-3.5 py-2">
                    <span className="h-2 w-2 rounded-full bg-[#0b66a3] animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 rounded-full bg-[#0b66a3] animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 rounded-full bg-[#0b66a3] animate-bounce" />
                    <span className="text-xs font-bold text-[#0b66a3] ml-1">Genie is preparing your reply...</span>
                  </div>
                </div>
              )}
            </div>

            {error && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">{error.message}</p>}

            <form className="flex gap-2 pt-3 border-t border-[#e3dcd0]" onSubmit={(e) => {
              e.preventDefault();
              if (!input.trim() || busy) return;
              startChat(input);
              setInput("");
            }}>
              <button
                type="button"
                disabled={busy}
                onClick={toggleMic}
                title="Speak your food order"
                className={`rounded-xl border px-3.5 py-2.5 text-sm font-bold transition cursor-pointer shrink-0 ${listening ? "border-red-400 bg-red-50 text-red-600 animate-pulse" : "border-[#d9cfc1] bg-white text-[#0b66a3] hover:bg-[#e6f2fa]"}`}
              >
                {listening ? "🎙️ Listening..." : "🎤"}
              </button>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Speak or type dishes, edits, or reply yes to order..." className={field} />
              <button disabled={busy} className={`${blueBtn} disabled:opacity-50`}>Send</button>
            </form>
          </section>

          <aside className={`rounded-[24px] bg-[#faf7f2] border border-[#dfd7c8] p-5 shadow-xs sticky top-20 space-y-4 transition-transform ${platePulse ? "plate-pop" : ""}`}>
            <div className="flex items-center justify-between border-b border-[#e3dcd0] pb-3">
              <h2 className="font-extrabold text-[#102a43]">Your Plate</h2>
              <span className={`rounded-full bg-[#e6f2fa] px-2.5 py-0.5 text-xs font-bold text-[#0b66a3] transition-transform ${platePulse ? "scale-110" : ""}`}>
                {totalItemsCount} items
              </span>
            </div>
            {cart.items.length === 0 ? (
              <div className="py-7 text-center space-y-1">
                <p className="text-xs font-bold text-[#334e68]">Your plate is empty</p>
                <p className="text-[11px] text-[#829ab1]">Click + on any dish card to add it.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {cart.items.map((i) => (
                  <div key={i.dish_id} className="msg-pop flex justify-between items-center text-xs gap-2 rounded-xl bg-white border border-[#e3dcd0] px-3 py-2.5">
                    <span className="font-semibold text-[#102a43]"><span className="font-extrabold text-[#0b66a3]">{i.qty}×</span> {i.name}</span>
                    <span className="font-bold text-[#102a43] shrink-0">₹{i.price * i.qty}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="rounded-xl bg-[#084c7a] p-3.5 text-white flex items-center justify-between shadow-sm">
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold text-[#bae3ff]">Total</p>
                <p className="text-lg font-extrabold">₹{cart.total}</p>
              </div>
              <button
                type="button"
                disabled={busy || cart.items.length === 0}
                onClick={() => startChat("yes")}
                className="rounded-lg bg-[#f5f0e6] px-3.5 py-2 text-xs font-extrabold text-[#084c7a] hover:bg-white hover:-translate-y-0.5 disabled:opacity-50 transition-all cursor-pointer"
              >
                Confirm Order →
              </button>
            </div>
          </aside>
        </div>

        {/* Complete Menu Grid — Every Food Item Included */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-[#dfd7c8] pb-3">
            <div>
              <h3 className="text-xl font-serif font-bold text-[#0b66a3]">complete <span className="font-sans font-normal text-[#486581]">menu ({visibleItems.length} of {MENU_ITEMS.length})</span></h3>
              <div className="h-0.5 w-10 bg-[#0b66a3] mt-1" />
            </div>
            <div className="w-full md:w-72">
              <input
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Filter all dishes (e.g. paneer, dosa, kulfi)..."
                className="w-full rounded-xl border border-[#d9cfc1] bg-white px-3.5 py-2 text-xs text-[#102a43] placeholder:text-[#829ab1] focus:border-[#0b66a3] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const count = cat === "All" ? MENU_ITEMS.length : MENU_ITEMS.filter((d) => d.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 cursor-pointer ${activeCat === cat ? "bg-[#0b66a3] text-white shadow-sm scale-105" : "bg-[#faf7f2] text-[#334e68] border border-[#d9cfc1] hover:border-[#0b66a3] hover:-translate-y-0.5"}`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div key={`${activeCat}-${menuSearch}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleItems.map((dish, idx) => (
              <div
                key={dish.name}
                onClick={() => startChat(dish.prompt)}
                style={{ animationDelay: `${Math.min(idx, 12) * 50}ms` }}
                className="card-reveal group rounded-2xl bg-[#faf7f2] border border-[#dfd7c8] overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1.5 hover:border-[#0b66a3] transition-all duration-300 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="px-3.5 py-2 flex items-center justify-between bg-[#faf7f2]">
                    <StarRow count={dish.stars} />
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className={dish.veg ? "text-[#0b66a3] font-bold" : "text-[#486581] font-bold"}>{dish.veg ? "VEG" : "NON-VEG"}</span>
                      <span className="text-[#0b66a3] transition-transform duration-300 group-hover:scale-125">♥</span>
                    </div>
                  </div>
                  <div className="relative h-40 w-full bg-[#dce6f0] overflow-hidden">
                    <img
                      src={dish.img}
                      alt={dish.name}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = dish.fallbackImg; }}
                      className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                    />
                    <span className="absolute bottom-2 right-2 rounded-md bg-[#084c7a]/90 px-2 py-0.5 text-[10px] font-bold text-white">{dish.eta}</span>
                  </div>
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2 bg-white border-t border-[#ebe4d8]">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#102a43] truncate group-hover:text-[#0b66a3] transition-colors">{dish.name}</p>
                    <p className="text-[11px] font-bold text-[#0b66a3] mt-0.5">{dish.price} <span className="font-normal text-[#627d98]">• {dish.category}</span></p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    className="h-8 w-8 rounded-lg bg-[#0b66a3] text-white font-bold text-sm flex items-center justify-center shrink-0 group-hover:bg-[#084c7a] group-hover:rotate-90 group-hover:scale-110 transition-all duration-300 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}