// Security helpers: escape untrusted strings before innerHTML & validate image URLs
function escapeHtml(val) {
  return String(val == null ? "" : val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeMediaUrl(url) {
  if (!url) return "";
  const s = String(url).trim();
  if (/^https?:\/\//i.test(s) || /^posters\/[a-z0-9._-]+$/i.test(s)) return s;
  return "";
}

// Replace with your real WhatsApp number (country code + number, no + or spaces)
const WHATSAPP_NUMBER = "919048445509";

function buildOrderRef() {
  return "#CK-" + String(Date.now()).slice(-5);
}

function buildWhatsAppMessage(orderEntries) {
  let subtotal = 0;
  let totalMrp = 0;
  let eligibleCount = 0;

  const itemLines = orderEntries.map(({ p, qty, planLabel, unitPrice }, idx) => {
    const lineTotal = unitPrice * qty;
    const itemMrp = (p.mrp && p.mrp > unitPrice ? p.mrp : unitPrice) * qty;
    subtotal += lineTotal;
    totalMrp += itemMrp;
    const isB3G1 = typeof p.b3g1 === "boolean" ? p.b3g1 : (p.group === "games" || p.group === "bundles");
    if (isB3G1) eligibleCount += qty;

    const pct = p.mrp && p.mrp > unitPrice ? Math.round(((p.mrp - unitPrice) / p.mrp) * 100) : 0;
    const parts = [
      `*${idx + 1}. ${p.title}*${planLabel ? ` (${planLabel})` : ""}`,
      `   Platform: ${p.platformLabel} • Region: ${p.region || "Global"}`,
      `   Qty: ${qty} × ${formatINR(unitPrice)} = *${formatINR(lineTotal)}*${pct > 0 ? ` (${pct}% OFF, MRP ${formatINR(p.mrp)})` : ""}`
    ];
    if (p.note) parts.push(`   Note: ${p.note}`);
    return parts.join("\n");
  });

  const savings = totalMrp - subtotal;
  const promoLine =
    eligibleCount >= 4
      ? "🎁 *PROMO:* Eligible for *Buy 3, Get 1 Free*! (Please confirm lowest item free)"
      : eligibleCount === 3
        ? "💡 *TIP:* Add 1 more game/bundle to unlock *Buy 3, Get 1 Free*!"
        : "🎁 *Store Offer:* Buy 3, Get 1 Free on PC Games & Bundles";

  return [
    "━━━━━━━━━━━━━━━━━━━━",
    "🎮 *CHEAPKEYS — NEW ORDER*",
    `🧾 Ref: *${buildOrderRef()}*`,
    "━━━━━━━━━━━━━━━━━━━━",
    "",
    ...itemLines,
    "",
    "━━━━━━━━━━━━━━━━━━━━",
    `💰 *Total Payable:* ${formatINR(subtotal)}`,
    savings > 0 ? `💸 *You Save:* ${formatINR(savings)}` : null,
    promoLine,
    "━━━━━━━━━━━━━━━━━━━━",
    "⚡ Delivery: Email within 24 hours",
    "💳 Payment: UPI (GPay / PhonePe / Paytm)",
    "",
    "📧 *My Delivery Email:* (type here)",
    "Please share your UPI ID / QR to complete payment. Thanks!"
  ]
    .filter((line) => line !== null)
    .join("\n");
}

function openWhatsAppOrder(message) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
  showToast("Opening WhatsApp with your order details...");
}

// Apply local admin overrides saved from admin.html (preview sync)
(function applyAdminOverrides() {
  try {
    const raw = localStorage.getItem("reeshkeys_admin_overrides");
    if (!raw || typeof PRODUCTS === "undefined") return;
    const ov = JSON.parse(raw);
    const deleted = new Set(ov.deleted || []);
    const filtered = PRODUCTS.filter((p) => !deleted.has(p.id)).map((p) => {
      const edit = ov.edits && ov.edits[p.id];
      return edit ? { ...p, ...edit } : p;
    });
    const added = (ov.added || []).filter((p) => !deleted.has(p.id));
    PRODUCTS.length = 0;
    PRODUCTS.push(...added, ...filtered);
  } catch (err) {
    // Ignore malformed localStorage
  }
})();

const state = {
  group: "all",
  sub: "all",
  groupsSelected: [],
  subsSelected: [],
  minPrice: null,
  maxPrice: null,
  availability: "all",
  sort: "featured",
  search: "",
  cart: JSON.parse(localStorage.getItem("reeshkeys_cart") || "[]")
};

const GROUP_TITLES = {
  all: "All Items",
  games: "PC Games",
  bundles: "Bundles & Offers",
  console: "Console (PS5 & Xbox)",
  entertainment: "Entertainment",
  editing: "Editing & Design",
  software: "AI & Software"
};

const SUB_LABELS = {
  all: "All",
  bundles: "Bundles & Combos",
  steam: "Steam Keys",
  epic: "Epic Games",
  valorant: "Valorant Accounts",
  ps5: "PS5 / PS Plus",
  xbox: "Xbox Game Pass",
  streaming: "Streaming",
  music: "Music & Audio",
  design: "Design & Video",
  ai: "AI & Dev Tools",
  vpn: "VPN",
  career: "Career",
  education: "Education & Fitness"
};

const GROUP_SUBS = {
  games: ["all", "steam", "xbox"],
  console: ["all", "ps5", "xbox"],
  entertainment: ["all", "streaming", "music"],
  software: ["all", "ai", "vpn", "career", "education"]
};

const els = {
  productGrid: document.getElementById("productGrid"),
  emptyState: document.getElementById("emptyState"),
  catalogTitle: document.getElementById("catalogTitle"),
  catalogSubtitle: document.getElementById("catalogSubtitle"),
  totalCountStat: document.getElementById("totalCountStat"),
  subPills: document.getElementById("subPills"),
  searchInput: document.getElementById("searchInput"),
  availabilityFilter: document.getElementById("availabilityFilter"),
  sortSelect: document.getElementById("sortSelect"),
  categoryNav: document.getElementById("categoryNav"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),
  productModal: document.getElementById("productModal"),
  modalContent: document.getElementById("modalContent"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cartDrawer: document.getElementById("cartDrawer"),
  openCartBtn: document.getElementById("openCartBtn"),
  closeCartBtn: document.getElementById("closeCartBtn"),
  cartItems: document.getElementById("cartItems"),
  cartCount: document.getElementById("cartCount"),
  cartSubtotal: document.getElementById("cartSubtotal"),
  checkoutBtn: document.getElementById("checkoutBtn"),
  heroQuickAdd: document.getElementById("heroQuickAdd"),
  toast: document.getElementById("toast")
};

function formatINR(value) {
  return "₹" + Number(value).toLocaleString("en-IN");
}

// Brand-matched gradients & emblems for every product card
const BRAND_STYLES = [
  { match: /netflix/i, bg: "linear-gradient(135deg,#2d0508,#b80e1c 55%,#140305)", glow: "#ff2d3e", g2: "#ff7a45", mark: "N", color: "#ff3344" },
  { match: /prime video|amazon/i, bg: "linear-gradient(135deg,#071f33,#00a8e1 55%,#061321)", glow: "#00c6ff", g2: "#3b82f6", mark: "PV", color: "#4de1ff" },
  { match: /hotstar/i, bg: "linear-gradient(135deg,#0c1545,#1c4ed8 55%,#1d1042)", glow: "#38bdf8", g2: "#a855f7", mark: "JH", color: "#7dd3fc" },
  { match: /sonyliv/i, bg: "linear-gradient(135deg,#1d1240,#5b21b6 55%,#120a26)", glow: "#f59e0b", g2: "#a855f7", mark: "LIV", color: "#fcd34d" },
  { match: /zee5/i, bg: "linear-gradient(135deg,#2e0b38,#86198f 55%,#15071b)", glow: "#e879f9", g2: "#fb7185", mark: "Z5", color: "#f5d0fe" },
  { match: /crunchyroll/i, bg: "linear-gradient(135deg,#3b1506,#f47521 55%,#1c0c04)", glow: "#fb923c", g2: "#facc15", mark: "CR", color: "#fed7aa" },
  { match: /youtube/i, bg: "linear-gradient(135deg,#360606,#dc2626 55%,#170404)", glow: "#ef4444", g2: "#fb7185", mark: "YT", color: "#fff" },
  { match: /apple tv|apple music/i, bg: "linear-gradient(135deg,#380a1c,#e11d48 55%,#160912)", glow: "#fb7185", g2: "#c084fc", mark: "", color: "#fff" },
  { match: /fancode/i, bg: "linear-gradient(135deg,#3b1606,#ea580c 55%,#160b05)", glow: "#fb923c", g2: "#f43f5e", mark: "FC", color: "#ffedd5" },
  { match: /manorama|sun nxt/i, bg: "linear-gradient(135deg,#381d06,#d97706 55%,#1a0e05)", glow: "#fbbf24", g2: "#fb7185", mark: null, color: "#fef3c7" },
  { match: /gaana|jiosaavn|pocket fm|brain\.fm/i, bg: "linear-gradient(135deg,#280c42,#9333ea 55%,#0e071c)", glow: "#c084fc", g2: "#38bdf8", mark: null, color: "#f3e8ff" },
  { match: /capcut/i, bg: "linear-gradient(135deg,#121826,#334155 55%,#06080f)", glow: "#22d3ee", g2: "#e2e8f0", mark: "CC", color: "#67e8f9" },
  { match: /canva/i, bg: "linear-gradient(135deg,#0c2e4a,#00c4cc 50%,#6b21a8)", glow: "#2dd4bf", g2: "#c084fc", mark: "C", color: "#fff" },
  { match: /adobe/i, bg: "linear-gradient(135deg,#380a12,#e11d48 55%,#17050a)", glow: "#fb7185", g2: "#f97316", mark: "Ae", color: "#ffe4e6" },
  { match: /figma/i, bg: "linear-gradient(135deg,#1c162e,#7c3aed 50%,#0e3830)", glow: "#a78bfa", g2: "#34d399", mark: "Fg", color: "#fff" },
  { match: /chatgpt|openai|codex/i, bg: "linear-gradient(135deg,#082b24,#10a37f 55%,#071815)", glow: "#34d399", g2: "#2dd4bf", mark: "AI", color: "#d1fae5" },
  { match: /claude/i, bg: "linear-gradient(135deg,#361c10,#c26a40 55%,#1a0d08)", glow: "#fdba74", g2: "#fb923c", mark: "Cl", color: "#ffedd5" },
  { match: /gemini|google/i, bg: "linear-gradient(135deg,#12244d,#4f46e5 50%,#0ea5e9)", glow: "#60a5fa", g2: "#c084fc", mark: "G", color: "#e0f2fe" },
  { match: /cursor|warp|replit|lovable|bolt|n8n|railway|supabase/i, bg: "linear-gradient(135deg,#0f1c36,#3b82f6 55%,#091221)", glow: "#38bdf8", g2: "#818cf8", mark: null, color: "#dbeafe" },
  { match: /microsoft|office|windows|visio|project/i, bg: "linear-gradient(135deg,#0d2b45,#0078d4 55%,#081829)", glow: "#38bdf8", g2: "#22d3ee", mark: "MS", color: "#e0f2fe" },
  { match: /linkedin/i, bg: "linear-gradient(135deg,#0a223d,#0a66c2 55%,#061326)", glow: "#60a5fa", g2: "#38bdf8", mark: "in", color: "#fff" },
  { match: /surfshark|nordvpn/i, bg: "linear-gradient(135deg,#062c2b,#0d9488 55%,#041717)", glow: "#2dd4bf", g2: "#38bdf8", mark: "VPN", color: "#ccfbf1" },
  { match: /xbox/i, bg: "linear-gradient(135deg,#072e11,#107c10 55%,#051709)", glow: "#4ade80", g2: "#00e5a0", mark: "XB", color: "#dcfce7" },
  { match: /playstation|ps5/i, bg: "linear-gradient(135deg,#071c47,#00439c 55%,#051129)", glow: "#60a5fa", g2: "#38bdf8", mark: "PS5", color: "#dbeafe" },
  { match: /steam|elden|cyberpunk|red dead/i, bg: "linear-gradient(135deg,#0b1d33,#1b5f9e 55%,#071221)", glow: "#38bdf8", g2: "#60a5fa", mark: "ST", color: "#e0f2fe" },
  { match: /epic|gta|alan wake/i, bg: "linear-gradient(135deg,#181c29,#3f4763 55%,#0b0e16)", glow: "#94a3b8", g2: "#cbd5e1", mark: "EP", color: "#f8fafc" },
  { match: /valorant/i, bg: "linear-gradient(135deg,#380a12,#ff4655 55%,#17060a)", glow: "#ff4655", g2: "#fb923c", mark: "VL", color: "#fff" }
];

function getInitials(title) {
  const words = title.replace(/[^a-zA-Z0-9\s]/g, " ").trim().split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return title.slice(0, 2).toUpperCase();
}

function getBrandStyle(p) {
  const hit = BRAND_STYLES.find((b) => b.match.test(p.title));
  if (hit) {
    return { ...hit, mark: hit.mark || getInitials(p.title) };
  }
  const fallbackMap = {
    streaming: { bg: "linear-gradient(135deg,#3b0d14,#b91c1c 55%,#19070b)", glow: "#fb7185", g2: "#f97316" },
    music: { bg: "linear-gradient(135deg,#2a0f40,#9333ea 55%,#12081c)", glow: "#c084fc", g2: "#f472b6" },
    design: { bg: "linear-gradient(135deg,#3a190a,#ea580c 55%,#180d07)", glow: "#fb923c", g2: "#facc15" },
    ai: { bg: "linear-gradient(135deg,#0f273b,#2563eb 55%,#091524)", glow: "#38bdf8", g2: "#a78bfa" },
    vpn: { bg: "linear-gradient(135deg,#072e2b,#0d9488 55%,#051717)", glow: "#2dd4bf", g2: "#34d399" },
    career: { bg: "linear-gradient(135deg,#0a2442,#0a66c2 55%,#061324)", glow: "#60a5fa", g2: "#38bdf8" },
    education: { bg: "linear-gradient(135deg,#182e0b,#4d7c0f 55%,#0b1706)", glow: "#a3e635", g2: "#2dd4bf" }
  };
  const fb = fallbackMap[p.sub] || { bg: "linear-gradient(135deg,#151c2e,#334155 55%,#0a0e1a)", glow: "#00e5a0", g2: "#7c5cff" };
  return { ...fb, mark: getInitials(p.title), color: "#ffffff" };
}

// Guaranteed crisp inline SVG brand logos (never blocked by CDN/trademark removals)
const INLINE_LOGOS = [
  [/netflix/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#B1060F" d="M5.5 2h3.4l6.2 14.3V2h3.4v20h-3.2L8.9 7.5V22H5.5z"/><path fill="#E50914" d="M5.5 2h3.4l6.2 14.3v5.7L5.5 2z"/></svg>`],
  [/xbox|game pass/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#107C10"/><path fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" d="M6.2 6.8c2.6 1.8 4.4 4.1 5.8 6.4 1.4-2.3 3.2-4.6 5.8-6.4M7.2 18.2c1.1-2.5 2.7-4.5 4.8-6.2 2.1 1.7 3.7 3.7 4.8 6.2"/></svg>`],
  [/playstation|ps5/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M9.6 4.2v15.4l3.5 1.1V8.4c0-.8.3-1.3.9-1.1.7.2.9.8.9 1.6v4.6c2.5 1.1 4.4 0 4.4-3.1 0-3.2-1.2-4.6-4.6-5.7-1.6-.5-3.6-1-5.1-.5z"/><path fill="#7DB6FF" d="M13.6 18.4l-4 1.4c-1.8.6-3.7.4-4.7-.2-.8-.5-.7-1.3.2-1.8l3.5-1.3v-2.1l-4.7 1.7C2 16.8 1.5 18 2.4 19.1c1.3 1.5 4.7 1.8 7.6.9l3.6-1.3v-.3zm2.6-2.5c-1.2-.3-2.5-.3-3.7-.1v1.9l2.6-.7c1.4-.4 2.8-.4 3.6.1.6.4.4 1-.4 1.3l-2.1.8v1.9l4.2-1.5c1.9-.7 2.4-1.9 1.5-3-1-.9-3.1-1.3-5.7-.7z"/></svg>`],
  [/steam|elden|cyberpunk|red dead/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#171A21" stroke="#66C0F4" stroke-width="1.3"/><circle cx="15.3" cy="8.7" r="2.7" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="15.3" cy="8.7" r="1.2" fill="#fff"/><circle cx="8.8" cy="15.2" r="2.1" fill="none" stroke="#fff" stroke-width="1.6"/><path stroke="#fff" stroke-width="2" stroke-linecap="round" d="M13.4 10.6l-2.8 2.8M2.5 12.6l5.1 2.1"/></svg>`],
  [/epic|gta|alan wake/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M4.5 3h15v13.2L12 21l-7.5-4.8V3zm3.2 3.2v8.2l4.3 2.5 4.3-2.5V6.2H7.7z"/></svg>`],
  [/valorant/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF4655" d="M3 5l8.8 11.2V19L3 9.2V5zm18 0v4.2l-5.6 7H12L21 5z"/></svg>`],
  [/prime video|amazon/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#00A8E1" d="M4.5 14.5c4.5 3.4 10.5 3.4 15 0-.8 2.3-4.1 4.1-7.5 4.1s-6.7-1.8-7.5-4.1z"/><path fill="#fff" d="M5.5 7.5h3.2c1.6 0 2.5.8 2.5 2.1 0 1.3-.9 2.1-2.5 2.1H7.2v2.1H5.5V7.5zm1.7 1.3v1.6h1.3c.7 0 1-.3 1-.8s-.3-.8-1-.8H7.2zm6.4-1.3h1.8l1.6 4.1 1.6-4.1h1.7l-2.6 6.3h-1.5l-2.6-6.3z"/></svg>`],
  [/hotstar/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#38BDF8" d="M12 2.5l2.6 6.2 6.7.5-5.1 4.4 1.6 6.6L12 16.7 6.2 20.2l1.6-6.6-5.1-4.4 6.7-.5z"/></svg>`],
  [/youtube/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="3.5" fill="#FF0000"/><path fill="#fff" d="M10 9.2l5.6 2.8L10 14.8z"/></svg>`],
  [/apple tv|apple music/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M16.4 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.7-2.7-.7-1.4 0-2.7.8-3.4 2-1.4 2.5-.4 6.2 1 8.2.7 1 1.5 2.1 2.5 2 1 0 1.4-.6 2.6-.6 1.2 0 1.6.6 2.6.6 1.1 0 1.8-1 2.4-2 .8-1.1 1.1-2.2 1.1-2.2-.1 0-1.8-.7-1.8-3.3zM14.3 6.3c.6-.7 1-1.7.9-2.8-.9 0-1.9.6-2.5 1.3-.6.6-1 1.7-.9 2.7 1 .1 2-.5 2.5-1.2z"/></svg>`],
  [/canva/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#00C4CC"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="11">C</text></svg>`],
  [/capcut/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" d="M4.5 7.5l15 9m0-9l-15 9M4.5 7.5h4.2M15.3 16.5h4.2"/></svg>`],
  [/adobe/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" fill="#ED2224"/><path fill="#fff" d="M13.8 6H18v12l-4.2-12zM10.2 6H6v12L10.2 6zM12 10.7L14.9 18h-2l-.9-2.4h-2L12 10.7z"/></svg>`],
  [/microsoft|office|windows|visio|project/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8.3" height="8.3" fill="#F25022"/><rect x="12.7" y="3" width="8.3" height="8.3" fill="#7FBA00"/><rect x="3" y="12.7" width="8.3" height="8.3" fill="#00A4EF"/><rect x="12.7" y="12.7" width="8.3" height="8.3" fill="#FFB900"/></svg>`],
  [/linkedin/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" fill="#0A66C2"/><path fill="#fff" d="M7.2 9.5h2.2v7.3H7.2V9.5zm1.1-3.5a1.3 1.3 0 110 2.6 1.3 1.3 0 010-2.6zm2.9 3.5h2.1v1c.3-.6 1.1-1.2 2.2-1.2 2.3 0 2.8 1.5 2.8 3.5v4h-2.2v-3.5c0-.8 0-1.9-1.2-1.9s-1.4.9-1.4 1.8v3.6h-2.3V9.5z"/></svg>`],
  [/chatgpt|openai|codex/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="#10A37F" stroke-width="1.8"/><path fill="none" stroke="#fff" stroke-width="1.6" d="M12 5.5v13M6.4 8.7l11.2 6.6M17.6 8.7L6.4 15.3"/></svg>`],
  [/gemini/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#8AB4F8" d="M12 2c.7 5.3 4.7 9.3 10 10-5.3.7-9.3 4.7-10 10-.7-5.3-4.7-9.3-10-10 5.3-.7 9.3-4.7 10-10z"/></svg>`],
  [/claude/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#D97757" d="M12 3l1.8 6.2L20 7.4l-4.4 4.6L20 16.6l-6.2-1.8L12 21l-1.8-6.2L4 16.6l4.4-4.6L4 7.4l6.2 1.8z"/></svg>`],
  [/google one/i, `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21 12.2c0-.7-.1-1.3-.2-2H12v3.8h5.1c-.2 1.2-.9 2.2-1.9 2.8v2.4h3.1c1.8-1.6 2.7-4.1 2.7-7z"/><path fill="#34A853" d="M12 21.5c2.5 0 4.6-.8 6.2-2.3l-3.1-2.4c-.8.6-1.9.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H3.7v2.4c1.5 3.1 4.7 5.2 8.3 5.2z"/><path fill="#FBBC05" d="M6.9 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.7H3.7C3 9 2.6 10.5 2.6 12s.4 3 1.1 4.3l3.2-2.4z"/><path fill="#EA4335" d="M12 6.3c1.4 0 2.6.5 3.5 1.4l2.7-2.7C16.6 3.5 14.5 2.5 12 2.5 8.4 2.5 5.2 4.6 3.7 7.7l3.2 2.4c.7-2.2 2.7-3.8 5.1-3.8z"/></svg>`]
];

function getInlineLogoSvg(title) {
  const hit = INLINE_LOGOS.find(([rx]) => rx.test(title));
  return hit ? hit[1] : null;
}

// Official Simple Icons slugs for additional brands (falls back gracefully to monogram)
const BRAND_LOGO_SLUGS = [
  [/crunchyroll/i, "crunchyroll", "F47521"],
  [/figma/i, "figma", "FFFFFF"],
  [/freepik/i, "freepik", "FFFFFF"],
  [/framer/i, "framer", "FFFFFF"],
  [/envato/i, "envato", "81B441"],
  [/autodesk/i, "autodesk", "FFFFFF"],
  [/elevenlabs/i, "elevenlabs", "FFFFFF"],
  [/perplexity/i, "perplexity", "FFFFFF"],
  [/1password/i, "1password", "FFFFFF"],
  [/kaspersky/i, "kaspersky", "00A88E"],
  [/ilovepdf/i, "ilovepdf", "FFFFFF"],
  [/notion/i, "notion", "FFFFFF"],
  [/linear/i, "linear", "FFFFFF"],
  [/linktree/i, "linktree", "43E55E"],
  [/apify/i, "apify", "FFFFFF"],
  [/mongodb/i, "mongodb", "47A248"],
  [/retool/i, "retool", "FFFFFF"],
  [/render/i, "render", "FFFFFF"],
  [/posthog/i, "posthog", "FFFFFF"],
  [/asana/i, "asana", "F06A6A"],
  [/sentry/i, "sentry", "FFFFFF"],
  [/railway/i, "railway", "FFFFFF"],
  [/supabase/i, "supabase", "3ECF8E"],
  [/n8n/i, "n8n", "EA4B71"],
  [/replit/i, "replit", "F26207"],
  [/warp/i, "warp", "FFFFFF"],
  [/cursor/i, "cursor", "FFFFFF"],
  [/grammarly/i, "grammarly", "15C39A"],
  [/nordvpn/i, "nordvpn", "FFFFFF"],
  [/surfshark/i, "surfshark", "FFFFFF"],
  [/duolingo/i, "duolingo", "58CC02"],
  [/coursera/i, "coursera", "FFFFFF"],
  [/edx/i, "edx", "FFFFFF"],
  [/resend/i, "resend", "FFFFFF"],
  [/customer\.io/i, "customerdotio", "FFFFFF"]
];

function getBrandLogoUrl(title) {
  const hit = BRAND_LOGO_SLUGS.find(([rx]) => rx.test(title));
  if (!hit) return null;
  return `https://cdn.simpleicons.org/${hit[1]}/${hit[2]}`;
}

function renderArtworkInner(p, delayIndex = 0) {
  const b = getBrandStyle(p);
  if (p.image) {
    const cleanImg = safeMediaUrl(p.image);
    if (cleanImg) {
      return {
        extraClass: p.group === "bundles" ? "has-poster is-bundle" : "has-poster",
        styleAttr: `style="background:${b.bg};"`,
        inner: `
          <img class="poster-bg-blur" src="${escapeHtml(cleanImg)}" alt="" aria-hidden="true" loading="lazy" decoding="async" />
          <img class="poster-img" src="${escapeHtml(cleanImg)}" alt="${escapeHtml(p.title)} poster" loading="lazy" decoding="async" onerror="this.closest('.card-art').classList.remove('has-poster','is-bundle'); this.previousElementSibling.remove(); this.nextElementSibling.remove(); this.remove();" />
          <span class="poster-scrim"></span>
        `
      };
    }
  }
  const inlineSvg = getInlineLogoSvg(p.title);
  const logoUrl = inlineSvg ? null : getBrandLogoUrl(p.title);
  const delay = ((delayIndex % 8) * -0.55).toFixed(2);
  const emblemHtml = inlineSvg
    ? inlineSvg
    : logoUrl
      ? `<img class="brand-logo-img" src="${logoUrl}" alt="${p.title} logo" loading="lazy" onerror="this.outerHTML='<span class=&quot;art-monogram&quot; style=&quot;color:${b.color};&quot;>${b.mark}</span>'" />`
      : `<span class="art-monogram" style="color:${b.color};">${b.mark}</span>`;
  return {
    extraClass: "",
    styleAttr: `style="background:${b.bg}; --tile-glow:${b.glow}; --tile-glow-2:${b.g2};"`,
    inner: `
      <span class="art-orb one"></span>
      <span class="art-orb two"></span>
      <div class="art-icon-stage">
        <div class="art-icon-tile" style="animation-delay:${delay}s;">
          ${emblemHtml}
        </div>
      </div>
    `
  };
}

function getDiscountPct(p) {
  if (!p.mrp || p.mrp <= p.price) return 0;
  return Math.round(((p.mrp - p.price) / p.mrp) * 100);
}

function getFilteredProducts() {
  const q = state.search.trim().toLowerCase();
  let list = PRODUCTS.filter((p) => {
    if (state.groupsSelected.length > 0 && !state.groupsSelected.includes(p.group)) return false;
    else if (state.groupsSelected.length === 0 && state.group !== "all" && p.group !== state.group) return false;

    if (state.subsSelected.length > 0 && !state.subsSelected.includes(p.sub)) return false;
    else if (state.subsSelected.length === 0 && state.sub !== "all" && p.sub !== state.sub) return false;

    if (state.minPrice != null && p.price < state.minPrice) return false;
    if (state.maxPrice != null && p.price > state.maxPrice) return false;

    if (state.availability === "instock" && p.outOfStock) return false;
    if (state.availability === "instant" && (!p.badge || !p.badge.includes("INSTANT"))) return false;
    if (state.availability === "trending" && (!p.badge || !p.badge.includes("TRENDING"))) return false;
    if (q) {
      const hay = `${p.title} ${p.platformLabel} ${p.group} ${p.sub} ${p.note || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sort === "price-asc") {
    list = [...list].sort((a, b) => a.price - b.price);
  } else if (state.sort === "price-desc") {
    list = [...list].sort((a, b) => b.price - a.price);
  } else if (state.sort === "discount") {
    list = [...list].sort((a, b) => getDiscountPct(b) - getDiscountPct(a));
  }
  return list;
}

function renderSubPills() {
  const subs = GROUP_SUBS[state.group];
  if (!subs) {
    els.subPills.hidden = true;
    els.subPills.innerHTML = "";
    return;
  }
  els.subPills.hidden = false;
  els.subPills.innerHTML = subs
    .map(
      (s) =>
        `<button class="sub-pill ${state.sub === s ? "active" : ""}" data-sub-pill="${s}">${SUB_LABELS[s]}</button>`
    )
    .join("");
}

function renderProducts() {
  const items = getFilteredProducts();
  const baseTitle = GROUP_TITLES[state.group] || "All Items";
  els.catalogTitle.textContent =
    state.sub !== "all" ? `${baseTitle} — ${SUB_LABELS[state.sub]}` : baseTitle;
  els.catalogSubtitle.textContent = `Showing ${items.length} of ${PRODUCTS.length} items in INR`;
  if (els.totalCountStat) els.totalCountStat.textContent = PRODUCTS.length;

  renderSubPills();

  if (items.length === 0) {
    els.productGrid.innerHTML = "";
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;
  els.productGrid.innerHTML = items
    .map((p, idx) => {
      const discount = getDiscountPct(p);
      const art = renderArtworkInner(p, idx);
      const chipClass = ["xbox", "ps5", "steam", "valorant"].includes(p.sub)
        ? `chip-${p.sub}`
        : "";
      const isInstant = p.badge && p.badge.includes("INSTANT");
      const isTrending = p.badge && p.badge.includes("TRENDING");
      return `
        <article class="product-card ${p.outOfStock ? "is-oos" : ""}" data-id="${p.id}">
          <div class="card-art ${art.extraClass || ""}" ${art.styleAttr} data-open-modal="${p.id}">
            ${art.inner}
            <div class="card-art-top">
              <span class="platform-chip ${chipClass}">${p.platformLabel}</span>
              ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ""}
            </div>
            <div class="card-art-meta">
              <span class="meta-tag">${p.artTag}</span>
            </div>
          </div>
          <div class="card-body">
            <h3 class="card-title" data-open-modal="${p.id}">${p.title}</h3>
            <div class="card-platform-sub">${p.platformLabel}${p.region ? " • " + p.region : ""}</div>
            ${p.note ? `<div class="card-note">${p.note}</div>` : ""}
            <div class="card-badges">
              ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ""}
              ${isTrending ? `<span class="mini-pill pill-trending">TRENDING</span>` : ""}
              ${isInstant ? `<span class="mini-pill pill-instant">⚡ INSTANT</span>` : ""}
              ${p.outOfStock ? `<span class="mini-pill pill-oos">SOLD OUT</span>` : ""}
            </div>
            <div class="card-footer">
              <div class="price-block">
                <span class="price-now">${formatINR(p.price)}</span>
                ${p.mrp ? `<span class="price-old">${formatINR(p.mrp)}</span>` : ""}
              </div>
              <button class="btn btn-primary card-buy-btn" data-add-cart="${p.id}" ${p.outOfStock ? "disabled" : ""}>
                ${p.outOfStock ? "Sold Out" : "Buy"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

const homeView = document.getElementById("homeView");
const storeView = document.getElementById("storeView");

function showHomeView() {
  if (homeView) homeView.hidden = false;
  if (storeView) storeView.hidden = true;
  els.categoryNav.querySelectorAll(".cat-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === "home");
  });
  els.categoryNav.querySelectorAll(".nav-dropdown").forEach((dd) => dd.classList.remove("open"));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showStoreView() {
  if (homeView) homeView.hidden = true;
  if (storeView) storeView.hidden = false;
}

function setFilter(group, sub = "all", closeDropdowns = true) {
  if (group === "home") {
    showHomeView();
    return;
  }
  showStoreView();
  state.group = group;
  state.sub = sub;
  els.categoryNav.querySelectorAll(".cat-tab").forEach((btn) => {
    const isActive = btn.dataset.group === group;
    btn.classList.toggle("active", isActive);
  });
  if (closeDropdowns) {
    els.categoryNav.querySelectorAll(".nav-dropdown").forEach((dd) => {
      dd.classList.remove("open");
      const trig = dd.querySelector(".dropdown-trigger");
      if (trig) trig.setAttribute("aria-expanded", "false");
    });
  }
  renderProducts();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function saveCart() {
  localStorage.setItem("reeshkeys_cart", JSON.stringify(state.cart));
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    els.toast.hidden = true;
  }, 2400);
}

function addToCart(productId, planId = null) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  const plan =
    planId && product.plans
      ? product.plans.find((pl) => pl.id === planId)
      : product.plans
        ? product.plans.find((pl) => !pl.outOfStock) || product.plans[0]
        : null;

  const isOos = plan ? plan.outOfStock : product.outOfStock;
  if (isOos) return;

  const cartKey = plan ? `${productId}::${plan.id}` : productId;
  const existing = state.cart.find((item) => (item.key || item.id) === cartKey);
  if (existing) existing.qty += 1;
  else {
    state.cart.push({
      key: cartKey,
      id: productId,
      planId: plan ? plan.id : null,
      planLabel: plan ? plan.label : null,
      unitPrice: plan ? plan.price : product.price,
      qty: 1
    });
  }
  saveCart();
  renderCart();
  const label = plan ? `${product.title} (${plan.label})` : product.title;
  showToast(`Added "${label}" to cart`);
}

function updateQty(cartKey, delta) {
  const item = state.cart.find((i) => (i.key || i.id) === cartKey);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((i) => (i.key || i.id) !== cartKey);
  saveCart();
  renderCart();
}

function renderCart() {
  // Prune any orphaned cart entries (e.g. removed demo products) so badge always matches visible cart items
  const validCart = state.cart.filter((i) => PRODUCTS.some((p) => p.id === i.id));
  if (validCart.length !== state.cart.length) {
    state.cart = validCart;
    saveCart();
  }

  const totalItems = state.cart.reduce((sum, i) => sum + i.qty, 0);
  els.cartCount.textContent = totalItems;

  if (state.cart.length === 0) {
    els.cartItems.innerHTML = `<p style="color: var(--text-muted); text-align:center; padding: 32px 0;">Your cart is empty. Pick a game, console pass, or subscription to get started.</p>`;
    els.cartSubtotal.textContent = formatINR(0);
    return;
  }

  let subtotal = 0;
  els.cartItems.innerHTML = state.cart
    .map((entry) => {
      const p = PRODUCTS.find((x) => x.id === entry.id);
      if (!p) return "";
      const key = entry.key || entry.id;
      const unitPrice = entry.unitPrice != null ? entry.unitPrice : p.price;
      const lineTotal = unitPrice * entry.qty;
      subtotal += lineTotal;
      return `
        <div class="cart-item">
          <div>
            <h4>${p.title}</h4>
            <span>${entry.planLabel ? entry.planLabel + " • " : ""}${p.platformLabel} • ${p.region}</span>
          </div>
          <div class="cart-item-actions">
            <strong>${formatINR(lineTotal)}</strong>
            <div class="qty-row">
              <button class="qty-btn" data-qty-minus="${key}" aria-label="Decrease quantity">-</button>
              <span>${entry.qty}</span>
              <button class="qty-btn" data-qty-plus="${key}" aria-label="Increase quantity">+</button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  els.cartSubtotal.textContent = formatINR(subtotal);
}

let activeModalProductId = null;
let activeModalPlanId = null;

function openProductModal(productId, selectedPlanId = null) {
  const p = PRODUCTS.find((x) => x.id === productId);
  if (!p) return;

  activeModalProductId = productId;
  const plan =
    p.plans && p.plans.length
      ? p.plans.find((pl) => pl.id === selectedPlanId) || p.plans[0]
      : null;
  activeModalPlanId = plan ? plan.id : null;

  const displayPrice = plan ? plan.price : p.price;
  const displayMrp = plan ? plan.mrp : p.mrp;
  const isOos = plan ? plan.outOfStock : p.outOfStock;
  const discount =
    displayMrp && displayMrp > displayPrice
      ? Math.round(((displayMrp - displayPrice) / displayMrp) * 100)
      : 0;

  const plansHtml = plan
    ? `
      <div class="plan-section">
        <span class="plan-section-label">Choose a plan</span>
        <div class="plan-grid">
          ${p.plans
            .map(
              (pl) => `
                <button
                  type="button"
                  class="plan-tile ${pl.id === plan.id ? "active" : ""} ${pl.outOfStock ? "is-oos" : ""}"
                  data-select-plan="${pl.id}"
                >
                  ${pl.badge ? `<span class="plan-badge ${pl.outOfStock ? "oos" : ""}">${pl.badge}</span>` : ""}
                  <div class="plan-tile-top">
                    <span class="plan-duration">${pl.duration}</span>
                    <span class="plan-price">${formatINR(pl.price)}</span>
                  </div>
                  <div class="plan-sub">
                    <span>${pl.devices}</span>
                    <span>${pl.perMonth || ""}</span>
                  </div>
                  ${pl.note ? `<span class="plan-note">${pl.note}</span>` : ""}
                </button>
              `
            )
            .join("")}
        </div>
        ${plan.giftBanner ? `<div class="gift-banner">🎁 ${plan.giftBanner}</div>` : ""}
      </div>
    `
    : "";

  const detailsHtml = p.details
    ? `<ul class="details-list">${p.details.map((d) => `<li>${d}</li>`).join("")}</ul>`
    : "";

  const modalArt = renderArtworkInner(p, 0);
  els.modalContent.innerHTML = `
    <div class="card-art modal-art ${modalArt.extraClass || ""}" ${modalArt.styleAttr}>
      ${modalArt.inner}
      <div class="card-art-top">
        <span class="platform-chip">${p.platformLabel}</span>
        ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ""}
      </div>
      <div class="card-art-meta">
        <span class="meta-tag">${p.artTag}</span>
      </div>
    </div>
    <h2 id="modalTitle" style="font-size:1.3rem; margin-bottom:6px;">${p.title}</h2>
    <div class="price-block" style="margin-bottom:8px;">
      <span class="price-now">${formatINR(displayPrice)}</span>
      ${displayMrp ? `<span class="price-old">Official price ${formatINR(displayMrp)}</span>` : ""}
      ${discount > 0 ? `<span class="discount-badge">${discount}% OFF</span>` : ""}
    </div>
    ${plansHtml}
    ${!plan && p.note ? `<p class="card-note" style="font-size:0.84rem; margin:0 0 8px;">${p.note}</p>` : ""}
    <div class="modal-meta-list">
      <div class="meta-box"><span>Region</span><strong>${p.region}</strong></div>
      <div class="meta-box"><span>Delivery</span><strong>${p.delivery}</strong></div>
      <div class="meta-box"><span>Type</span><strong>${p.type}</strong></div>
      <div class="meta-box"><span>Availability</span><strong>${isOos ? "Sold Out" : "In Stock"}</strong></div>
    </div>
    <div class="redeem-box">
      <strong>How to Redeem / Receive:</strong><br/>
      ${p.redeem}
    </div>
    ${detailsHtml}
    <div class="modal-cta-row">
      <button class="btn btn-primary" data-modal-add="${p.id}" ${isOos ? "disabled" : ""}>
        ${isOos ? "Sold Out" : `Add to Cart — ${formatINR(displayPrice)}`}
      </button>
      <button class="btn btn-whatsapp" data-modal-wa="${p.id}" ${isOos ? "disabled" : ""}>
        ${isOos ? "Unavailable" : "Order on WhatsApp"}
      </button>
    </div>
  `;
  els.productModal.hidden = false;
}

// Nav & Dropdown events
els.categoryNav.addEventListener("click", (e) => {
  const menuItem = e.target.closest(".dropdown-menu button");
  if (menuItem) {
    setFilter(menuItem.dataset.group, menuItem.dataset.sub);
    return;
  }

  const trigger = e.target.closest(".dropdown-trigger");
  if (trigger) {
    e.stopPropagation();
    const parent = trigger.closest(".nav-dropdown");
    const wasOpen = parent.classList.contains("open");
    els.categoryNav.querySelectorAll(".nav-dropdown").forEach((dd) => {
      dd.classList.remove("open");
      const t = dd.querySelector(".dropdown-trigger");
      if (t) t.setAttribute("aria-expanded", "false");
    });
    if (!wasOpen) {
      parent.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
    }
    setFilter(trigger.dataset.group, trigger.dataset.sub, false);
    return;
  }

  const tab = e.target.closest(".cat-tab");
  if (tab) {
    setFilter(tab.dataset.group, tab.dataset.sub || "all");
  }
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".nav-dropdown")) {
    els.categoryNav.querySelectorAll(".nav-dropdown").forEach((dd) => dd.classList.remove("open"));
  }

  const subPill = e.target.closest("[data-sub-pill]");
  if (subPill) {
    state.sub = subPill.dataset.subPill;
    renderProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const jump = e.target.closest("[data-jump-group]");
  if (jump) {
    setFilter(jump.dataset.jumpGroup, jump.dataset.jumpSub || "all");
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const addBtn = e.target.closest("[data-add-cart]");
  if (addBtn) {
    addToCart(addBtn.dataset.addCart);
    return;
  }

  const selectPlan = e.target.closest("[data-select-plan]");
  if (selectPlan && activeModalProductId) {
    openProductModal(activeModalProductId, selectPlan.dataset.selectPlan);
    return;
  }

  const modalWa = e.target.closest("[data-modal-wa]");
  if (modalWa) {
    const p = PRODUCTS.find((x) => x.id === modalWa.dataset.modalWa);
    if (!p) return;
    const pl = p.plans && activeModalPlanId ? p.plans.find((x) => x.id === activeModalPlanId) : null;
    const price = pl ? pl.price : p.price;
    openWhatsAppOrder(
      buildWhatsAppMessage([
        { p, qty: 1, planLabel: pl ? pl.label : null, unitPrice: price }
      ])
    );
    return;
  }

  const modalAdd = e.target.closest("[data-modal-add]");
  if (modalAdd) {
    addToCart(modalAdd.dataset.modalAdd, activeModalPlanId);
    els.productModal.hidden = true;
    els.cartDrawer.hidden = false;
    return;
  }

  const openModal = e.target.closest("[data-open-modal]");
  if (openModal) {
    openProductModal(openModal.dataset.openModal);
    return;
  }

  const minus = e.target.closest("[data-qty-minus]");
  if (minus) { updateQty(minus.dataset.qtyMinus, -1); return; }

  const plus = e.target.closest("[data-qty-plus]");
  if (plus) { updateQty(plus.dataset.qtyPlus, 1); }
});

els.searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  if (state.search.trim().length > 0) showStoreView();
  renderProducts();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

els.availabilityFilter.addEventListener("change", (e) => {
  state.availability = e.target.value;
  renderProducts();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

els.sortSelect.addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderProducts();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const applyFiltersBtn = document.getElementById("applyFiltersBtn");
const sidebarResetBtn = document.getElementById("sidebarResetBtn");
const minPriceInput = document.getElementById("minPriceInput");
const maxPriceInput = document.getElementById("maxPriceInput");
const sidebarCategories = document.getElementById("sidebarCategories");
const sidebarPlatforms = document.getElementById("sidebarPlatforms");

function clearAllFilters() {
  state.search = "";
  state.availability = "all";
  state.sort = "featured";
  state.groupsSelected = [];
  state.subsSelected = [];
  state.minPrice = null;
  state.maxPrice = null;
  els.searchInput.value = "";
  els.availabilityFilter.value = "all";
  els.sortSelect.value = "featured";
  if (minPriceInput) minPriceInput.value = "";
  if (maxPriceInput) maxPriceInput.value = "";
  document.querySelectorAll(".filter-sidebar input[type='checkbox']").forEach((cb) => {
    cb.checked = false;
  });
  setFilter("all", "all");
}

const openFilterDrawerBtn = document.getElementById("openFilterDrawerBtn");
const closeFilterDrawerBtn = document.getElementById("closeFilterDrawerBtn");
const filterSidebar = document.getElementById("filterSidebar");
const filterBackdrop = document.getElementById("filterBackdrop");

function openFilterDrawer() {
  if (filterSidebar) filterSidebar.classList.add("drawer-open");
  if (filterBackdrop) filterBackdrop.hidden = false;
}
function closeFilterDrawer() {
  if (filterSidebar) filterSidebar.classList.remove("drawer-open");
  if (filterBackdrop) filterBackdrop.hidden = true;
}

if (openFilterDrawerBtn) openFilterDrawerBtn.addEventListener("click", openFilterDrawer);
if (closeFilterDrawerBtn) closeFilterDrawerBtn.addEventListener("click", closeFilterDrawer);
if (filterBackdrop) filterBackdrop.addEventListener("click", closeFilterDrawer);

if (applyFiltersBtn) {
  applyFiltersBtn.addEventListener("click", () => {
    state.groupsSelected = sidebarCategories
      ? [...sidebarCategories.querySelectorAll("input:checked")].map((i) => i.value)
      : [];
    state.subsSelected = sidebarPlatforms
      ? [...sidebarPlatforms.querySelectorAll("input:checked")].map((i) => i.value)
      : [];
    const minVal = minPriceInput && minPriceInput.value !== "" ? Number(minPriceInput.value) : null;
    const maxVal = maxPriceInput && maxPriceInput.value !== "" ? Number(maxPriceInput.value) : null;
    state.minPrice = Number.isFinite(minVal) ? minVal : null;
    state.maxPrice = Number.isFinite(maxVal) ? maxVal : null;
    state.group = state.groupsSelected.length === 1 ? state.groupsSelected[0] : "all";
    state.sub = "all";
    renderProducts();
    closeFilterDrawer();
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
    showToast("Filters applied");
  });
}

if (sidebarResetBtn) {
  sidebarResetBtn.addEventListener("click", () => {
    clearAllFilters();
    closeFilterDrawer();
  });
}

els.resetFiltersBtn.addEventListener("click", clearAllFilters);

if (els.heroQuickAdd) {
  els.heroQuickAdd.addEventListener("click", () => {
    setFilter("bundles", "all");
  });
}

els.closeModalBtn.addEventListener("click", () => { els.productModal.hidden = true; });
els.productModal.addEventListener("click", (e) => { if (e.target === els.productModal) els.productModal.hidden = true; });
els.openCartBtn.addEventListener("click", () => { els.cartDrawer.hidden = false; });
els.closeCartBtn.addEventListener("click", () => { els.cartDrawer.hidden = true; });
els.cartDrawer.addEventListener("click", (e) => { if (e.target === els.cartDrawer) els.cartDrawer.hidden = true; });

els.checkoutBtn.addEventListener("click", () => {
  if (state.cart.length === 0) {
    showToast("Add at least one item before ordering.");
    return;
  }
  const entries = state.cart
    .map((entry) => {
      const p = PRODUCTS.find((x) => x.id === entry.id);
      if (!p) return null;
      return {
        p,
        qty: entry.qty,
        planLabel: entry.planLabel || null,
        unitPrice: entry.unitPrice != null ? entry.unitPrice : p.price
      };
    })
    .filter(Boolean);
  openWhatsAppOrder(buildWhatsAppMessage(entries));
});

const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const inputs = contactForm.querySelectorAll("input, textarea");
    const entry = {
      id: "enq-" + Date.now(),
      name: (inputs[0]?.value || "Customer").trim(),
      orderId: (inputs[1]?.value || "").trim(),
      email: (inputs[2]?.value || "").trim(),
      message: (inputs[3]?.value || "").trim(),
      status: "open",
      createdAt: new Date().toLocaleString("en-IN")
    };
    try {
      const existing = JSON.parse(localStorage.getItem("reeshkeys_enquiries") || "[]");
      existing.unshift(entry);
      localStorage.setItem("reeshkeys_enquiries", JSON.stringify(existing));
    } catch {}
    // Also persist to live Supabase enquiries table
    const sb = window.initReeshKeysSupabase && window.initReeshKeysSupabase();
    if (sb) {
      try {
        await sb.from("enquiries").insert({
          name: entry.name,
          email: entry.email,
          order_id: entry.orderId || null,
          message: entry.message,
          status: "open"
        });
      } catch {}
    }
    contactForm.reset();
    showToast("Message sent! Our team will reply within 24 hours.");
  });
}

// 4-Slide Featured Spotlight Carousel (Full-bleed ultra-wide dedicated hero art from Gamepixx)
const FEATURED_SLIDES = [
  {
    eyebrow: "STORE OFFER • PC & BUNDLES",
    title: "Buy 3, Get 1 Free",
    meta: "Choose any 4 eligible games or bundles • lowest priced item is free",
    price: null,
    mrp: null,
    sub: "221 verified digital items • email delivery within 24 hours.",
    hero: "posters/hero-b3g1.jpg",
    primaryLabel: "View 26 Bundles",
    primaryAction: () => setFilter("bundles", "all"),
    secondaryLabel: "Browse All Games",
    secondaryAction: () => setFilter("games", "all")
  },
  {
    eyebrow: "FEATURED GAME",
    title: "Phantom Blade Zero",
    meta: "Steam - Single Player • Deluxe Edition",
    price: 299,
    mrp: 599,
    sub: "Action RPG • Eligible for Buy 3, Get 1 Free",
    hero: "posters/hero-pbz.jpg",
    primaryLabel: "Add to Cart — ₹299",
    primaryAction: () => addToCart("rk-gp-phantom-blade-zero"),
    secondaryLabel: "View Details",
    secondaryAction: () => openProductModal("rk-gp-phantom-blade-zero")
  },
  {
    eyebrow: "FEATURED GAME",
    title: "Call of Duty: MW4",
    meta: "Steam - Single Player • Campaign Only",
    price: 299,
    mrp: 599,
    sub: "Standard Edition • Email delivery within 24 hours",
    hero: "posters/hero-mw4.jpg",
    primaryLabel: "Add to Cart — ₹299",
    primaryAction: () => addToCart("rk-gp-call-of-duty-modern-warfare-4"),
    secondaryLabel: "View Details",
    secondaryAction: () => openProductModal("rk-gp-call-of-duty-modern-warfare-4")
  },
  {
    eyebrow: "SPECIAL OFFER OF THE DAY",
    title: "Cricket 26",
    meta: "Steam - Single Player • Online Edition",
    price: 249,
    mrp: 499,
    sub: "Today's featured sports pick • Eligible for Buy 3, Get 1 Free",
    hero: "posters/hero-cricket26.jpg",
    primaryLabel: "Add to Cart — ₹249",
    primaryAction: () => addToCart("rk-gp-cricket-26"),
    secondaryLabel: "View Details",
    secondaryAction: () => openProductModal("rk-gp-cricket-26")
  }
];

let fcIndex = 0;
let fcTimer = null;

function renderFeaturedSlide(idx) {
  const s = FEATURED_SLIDES[idx];
  const stage = document.getElementById("fcStage");
  if (!stage || !s) return;
  fcIndex = idx;
  stage.style.backgroundImage = `url('${s.hero}')`;
  stage.style.backgroundPosition = "right center";
  stage.style.backgroundSize = "cover";
  document.getElementById("fcEyebrow").textContent = s.eyebrow;
  document.getElementById("fcTitle").textContent = s.title;
  document.getElementById("fcMeta").textContent = s.meta;
  document.getElementById("fcSub").textContent = s.sub;
  document.getElementById("fcCounter").textContent = `0${idx + 1} / 0${FEATURED_SLIDES.length}`;
  document.getElementById("fcProgressBar").style.width = `${((idx + 1) / FEATURED_SLIDES.length) * 100}%`;

  const priceRow = document.getElementById("fcPriceRow");
  if (s.price != null) {
    priceRow.hidden = false;
    document.getElementById("fcMrp").textContent = formatINR(s.mrp);
    document.getElementById("fcPrice").textContent = formatINR(s.price);
  } else {
    priceRow.hidden = true;
  }

  const pBtn = document.getElementById("fcPrimaryBtn");
  const sBtn = document.getElementById("fcSecondaryBtn");
  pBtn.textContent = s.primaryLabel;
  sBtn.textContent = s.secondaryLabel;
  pBtn.onclick = s.primaryAction;
  sBtn.onclick = s.secondaryAction;

  document.querySelectorAll("#fcTabs .fc-tab").forEach((t, i) => {
    const active = i === idx;
    t.classList.toggle("active", active);
    t.setAttribute("aria-selected", String(active));
  });
}

function startCarousel() {
  clearInterval(fcTimer);
  fcTimer = setInterval(() => {
    renderFeaturedSlide((fcIndex + 1) % FEATURED_SLIDES.length);
  }, 5500);
}

const fcEl = document.getElementById("featuredCarousel");
if (fcEl) {
  renderFeaturedSlide(0);
  startCarousel();
  document.getElementById("fcPrevBtn").addEventListener("click", () => {
    renderFeaturedSlide((fcIndex - 1 + FEATURED_SLIDES.length) % FEATURED_SLIDES.length);
    startCarousel();
  });
  document.getElementById("fcNextBtn").addEventListener("click", () => {
    renderFeaturedSlide((fcIndex + 1) % FEATURED_SLIDES.length);
    startCarousel();
  });
  document.getElementById("fcTabs").addEventListener("click", (e) => {
    const tab = e.target.closest(".fc-tab");
    if (!tab) return;
    renderFeaturedSlide(Number(tab.dataset.slide));
    startCarousel();
  });
  fcEl.addEventListener("mouseenter", () => clearInterval(fcTimer));
  fcEl.addEventListener("mouseleave", startCarousel);
}

// Theme switcher: Charcoal-Gold (default) <-> Gamepixx Royal Purple & Yellow
const themeToggleBtn = document.getElementById("themeToggleBtn");
function applySavedTheme(isPurple) {
  document.body.classList.toggle("theme-gamepixx", isPurple);
  if (themeToggleBtn) {
    const label = themeToggleBtn.querySelector("span");
    if (label) label.textContent = isPurple ? "Gold Theme" : "Purple Theme";
  }
  localStorage.setItem("reeshkeys_theme", isPurple ? "gamepixx" : "gold");
}
if (themeToggleBtn) {
  const savedPurple = localStorage.getItem("reeshkeys_theme") === "gamepixx";
  applySavedTheme(savedPurple);
  themeToggleBtn.addEventListener("click", () => {
    applySavedTheme(!document.body.classList.contains("theme-gamepixx"));
  });
}

// Clicking brand logo always returns to Home circular orbit view
document.addEventListener("click", (e) => {
  const brandLink = e.target.closest("a.brand");
  if (brandLink && brandLink.getAttribute("href") === "#top") {
    e.preventDefault();
    showHomeView();
  }
});

// Interactive 3D hover tilt on product posters & modal poster
document.addEventListener("mousemove", (e) => {
  const art = e.target.closest(".card-art.has-poster");
  if (!art) return;
  const rect = art.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  art.classList.add("tilt-active");
  art.style.transform = `perspective(900px) rotateY(${(x * 12).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg) scale(1.02)`;
});
document.addEventListener("mouseout", (e) => {
  const art = e.target.closest(".card-art.has-poster");
  if (art && !art.contains(e.relatedTarget)) {
    art.style.transform = "";
    art.classList.remove("tilt-active");
  }
});

// Sync live product pricing/stock/posters from Supabase if configured
async function syncLiveProductsFromSupabase() {
  const sb = window.initReeshKeysSupabase && window.initReeshKeysSupabase();
  if (!sb) return;
  try {
    const { data, error } = await sb.from("products").select("*");
    if (error || !Array.isArray(data) || data.length === 0) return;
    const mapped = data.map((row) => ({
      id: row.id,
      title: row.title,
      group: row.group_name,
      sub: row.sub,
      platformLabel: row.platform_label || row.sub,
      artTag: (row.platform_label || row.sub || "ITEM").toUpperCase(),
      artName: row.title.length > 18 ? row.title.slice(0, 17) + "…" : row.title,
      region: row.region || "Global",
      delivery: row.delivery || "Email Delivery (Within 24 Hours)",
      type: row.type || "Digital Key",
      price: row.price,
      mrp: row.mrp,
      badge: row.badge,
      note: row.note,
      image: row.image || undefined,
      outOfStock: Boolean(row.out_of_stock),
      b3g1: Boolean(row.b3g1),
      redeem: row.redeem || "Delivered to your email within 24 hours of payment confirmation.",
      details: row.details || undefined,
      plans: row.plans || undefined
    }));
    PRODUCTS.length = 0;
    PRODUCTS.push(...mapped);
    renderProducts();
    renderCart();
  } catch {}
}

// Init: start on clean Home view (circular logo orbit + services)
renderProducts();
renderCart();
showHomeView();
syncLiveProductsFromSupabase();
