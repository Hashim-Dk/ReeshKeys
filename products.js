// ReeshKeys Complete Real Catalog
// - 102 Individual PC Games + 26 Bundles & Combos from gamepixx.store
// - 93 Subscriptions from getpremiumacc.com (+₹10 < ₹200 / +₹20 >= ₹200 markup)
// (Old placeholder demo items removed.)

const GAMING_PRODUCTS = [];

// Raw products imported from getpremiumacc.com: [title, srcCategory, basePrice, mrp, badge, note, outOfStock]
// Markup applied automatically: +₹10 if basePrice < 200, +₹20 if basePrice >= 200
const IMPORTED_RAW = [
  ["Netflix Premium", "Streaming", 120, 649, "TRENDING + INSTANT", "+ Free 1 Year Prime Video with 1 Year · 2 Devices", false],
  ["Jio Hotstar Plans", "Streaming", 99, 299, "TRENDING + INSTANT", null, false],
  ["SonyLIV", "Streaming", 59, 699, "TRENDING + INSTANT", null, false],
  ["ZEE5", "Streaming", 399, 1299, "TRENDING + INSTANT", null, false],
  ["Crunchyroll", "Streaming", 299, 475, "INSTANT", null, false],
  ["Amazon Prime Video", "Streaming", 99, 299, "TRENDING", null, false],
  ["ManoramaMAX", "Streaming", 120, 200, null, null, false],
  ["Apple TV+", "Streaming", 699, 1188, null, null, false],
  ["FanCode", "Streaming", 649, 1499, null, null, false],
  ["Sun NXT", "Streaming", 80, 99, null, null, true],
  ["YouTube Premium", "Streaming", 299, 447, null, null, true],
  ["Apple Music", "Music", 599, 1668, "TRENDING + INSTANT", null, false],
  ["Gaana Plus", "Music", 399, 999, null, null, false],
  ["Pocket FM", "Music", 149, 199, null, null, false],
  ["Brain.fm", "Music", 999, 9000, null, null, false],
  ["JioSaavn", "Music", 499, 749, null, null, true],
  ["CapCut Pro", "Design", 149, 199, "TRENDING + INSTANT", null, false],
  ["Canva Pro", "Design", 99, 499, "INSTANT", null, false],
  ["Adobe Express Premium", "Design", 499, 4799, "INSTANT", null, false],
  ["ElevenLabs Creator", "Design", 850, 3000, null, null, true],
  ["Envato", "Design", 599, 2770, null, null, false],
  ["Autodesk", "Design", 1499, 150000, null, null, false],
  ["Figma Education Plus", "Design", 999, 15000, null, null, false],
  ["Freepik", "Design", 399, 1340, null, null, false],
  ["Mobbin Pro", "Design", 799, 3780, null, null, false],
  ["Runway Pro", "Design", 6000, 28220, null, null, true],
  ["Beautiful.ai Pro", "Design", 549, 12960, null, null, true],
  ["Synthesia Starter", "Design", 2499, 18000, null, null, false],
  ["Magic Patterns", "Design", 1999, 17140, null, null, false],
  ["Supercut Pro", "Design", 2499, 15120, null, null, false],
  ["Framer Pro", "Design", 2999, 30240, null, null, false],
  ["Gamma Pro", "Design", 4500, 11400, null, null, false],
  ["Microsoft Office 365", "AI & Software", 799, 6899, "INSTANT", null, false],
  ["Google One 100 GB", "AI & Software", 399, 780, "INSTANT", null, false],
  ["Gemini AI Pro", "AI & Software", 349, 35100, null, null, true],
  ["ChatGPT Plus", "AI & Software", 999, 1999, "TRENDING", null, false],
  ["Gemini AI Plus 400 GB", "AI & Software", 299, null, null, null, true],
  ["Windows Activation Keys", "AI & Software", 399, 16515, null, null, false],
  ["1Password Family", "AI & Software", 1499, 5199, null, null, false],
  ["QuillBot", "AI & Software", 249, 834, null, null, false],
  ["Microsoft Office Keys - Lifetime", "AI & Software", 749, 27999, null, null, false],
  ["Perplexity Pro", "AI & Software", 599, 1800, null, null, true],
  ["Nitro PDF Pro 10", "AI & Software", 999, null, null, null, false],
  ["Visio 2021 Professional", "AI & Software", 850, 48720, null, null, false],
  ["Kaspersky", "AI & Software", 549, 1499, null, null, false],
  ["iLovePDF", "AI & Software", 999, 4899, null, null, false],
  ["Lovable Pro", "AI & Software", 1999, 21000, null, null, false],
  ["Claude API Credits", "AI & Software", 3999, 10000, null, null, true],
  ["Render Cloud Credits", "AI & Software", 999, 4400, null, null, false],
  ["AWS Cloud Credits $150", "AI & Software", 2999, 15000, null, null, true],
  ["Speechify Premium", "AI & Software", 1999, 13499, null, null, true],
  ["Firecrawl", "AI & Software", 999, 9580, null, null, true],
  ["Linear Business", "AI & Software", 1999, 80640, null, null, false],
  ["Notion Business", "AI & Software", 799, 6050, null, null, false],
  ["Rezi AI", "AI & Software", 1499, 12520, null, null, false],
  ["Linktree Pro", "AI & Software", 2499, 280000, null, null, false],
  ["Exa AI API Credits", "AI & Software", 999, null, null, null, false],
  ["Apify Credits", "AI & Software", 499, null, null, null, false],
  ["CodeRabbit Advanced Plan", "AI & Software", 2299, 85000, null, null, false],
  ["MongoDB Atlas Credits", "AI & Software", 999, 8800, null, null, false],
  ["Retool", "AI & Software", 2499, 10080, null, null, false],
  ["Jam Team", "AI & Software", 999, 14110, null, null, false],
  ["Project 2021 Professional", "AI & Software", 850, 100600, null, null, false],
  ["SuperGrok Heavy", "AI & Software", 10000, 30000, null, null, false],
  ["Bolt AI", "AI & Software", 3499, 20000, null, null, false],
  ["Customer.io", "AI & Software", 2999, 103000, null, null, false],
  ["Resend Pro", "AI & Software", 3499, 20160, null, null, false],
  ["PostHog Scale", "AI & Software", 1999, null, null, null, false],
  ["Readwise", "AI & Software", 2499, 10070, null, null, false],
  ["Asana Advanced", "AI & Software", 1499, 15370, null, null, false],
  ["Sentry Team", "AI & Software", 1299, 13100, null, null, false],
  ["Railway", "AI & Software", 2999, 20000, null, null, false],
  ["Supabase Pro", "AI & Software", 5499, 25200, null, null, true],
  ["n8n Cloud", "AI & Software", 2999, 23999, null, null, false],
  ["Replit Core", "AI & Software", 4499, 21000, null, null, false],
  ["Codex", "AI & Software", 1999, 8400, null, null, false],
  ["Warp Build", "AI & Software", 2999, 18140, null, null, false],
  ["Cursor Pro+", "AI & Software", 3999, 6000, null, null, true],
  ["Pangram", "AI & Software", 2499, 15120, null, null, false],
  ["Granola Business", "AI & Software", 2499, 141120, null, null, false],
  ["Wispr Flow Pro", "AI & Software", 2999, 12499, null, null, false],
  ["Fin AI Agent", "AI & Software", 2499, 85680, null, null, false],
  ["Vapi AI", "AI & Software", 699, 8400, null, null, false],
  ["Grammarly", "AI & Software", 2499, 12000, null, null, false],
  ["ChatPRD", "AI & Software", 1999, 15040, null, null, false],
  ["LinkedIn Premium", "Career", 1499, 5700, null, null, false],
  ["Surfshark VPN", "VPN", 150, 1300, "INSTANT", null, false],
  ["NordVPN", "VPN", 150, 1090, null, null, false],
  ["Duolingo", "Education", 299, 4199, null, null, true],
  ["Infosys Certificates", "Education", 499, null, null, null, false],
  ["Coursera", "Education", 1999, 34817, null, null, true],
  ["Cultfit Elite Gym Pass", "Education", 1850, 7000, null, null, false],
  ["edX", "Education", 799, 16720, null, null, false]
];

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function mapCategory(srcCategory) {
  if (srcCategory === "Streaming") return { group: "entertainment", sub: "streaming", label: "Streaming" };
  if (srcCategory === "Music") return { group: "entertainment", sub: "music", label: "Music" };
  if (srcCategory === "Design") return { group: "editing", sub: "design", label: "Editing & Design" };
  if (srcCategory === "VPN") return { group: "software", sub: "vpn", label: "VPN" };
  if (srcCategory === "Career") return { group: "software", sub: "career", label: "Career" };
  if (srcCategory === "Education") return { group: "software", sub: "education", label: "Education" };
  return { group: "software", sub: "ai", label: "AI & Software" };
}

function applyMarkup(basePrice) {
  return basePrice < 200 ? basePrice + 10 : basePrice + 20;
}

const IMPORTED_PRODUCTS = IMPORTED_RAW.map(
  ([title, srcCat, basePrice, mrp, badge, note, outOfStock]) => {
    const mapped = mapCategory(srcCat);
    const price = applyMarkup(basePrice);
    const isInstant = badge && badge.includes("INSTANT");
    return {
      id: "rk-" + slugify(title),
      title,
      group: mapped.group,
      sub: mapped.sub,
      platformLabel: mapped.label,
      artTag: mapped.label.toUpperCase(),
      artName: title.length > 18 ? title.slice(0, 17) + "…" : title,
      region: "India",
      delivery: "Email Delivery (Within 24 Hours)",
      type: "Subscription / Key",
      price,
      basePrice,
      markup: price - basePrice,
      mrp,
      badge,
      note,
      outOfStock,
      redeem:
        "Username/password credentials or activation details will be sent to your checkout email within 24 hours of payment confirmation (check Spam/Promotions if needed)."
    };
  }
);

const EXTRA_GAMEPIXX =
  typeof GAMEPIXX_PRODUCTS !== "undefined"
    ? GAMEPIXX_PRODUCTS
    : typeof require !== "undefined"
      ? require("./gamepixx-catalog.js").GAMEPIXX_PRODUCTS
      : [];

const PRODUCTS = [...GAMING_PRODUCTS, ...EXTRA_GAMEPIXX, ...IMPORTED_PRODUCTS];

// Exact "Choose a plan" variants for Netflix Premium (imported with +₹10 / +₹20 markup)
const NETFLIX_PLANS = [
  {
    id: "1m-1d",
    label: "1 Month · 1 Device",
    duration: "1 Month",
    devices: "1 Device",
    basePrice: 120,
    price: applyMarkup(120),
    mrp: 649,
    perMonth: null,
    badge: null,
    note: null,
    outOfStock: false
  },
  {
    id: "1m-2d",
    label: "1 Month · 2 Devices",
    duration: "1 Month",
    devices: "2 Devices",
    basePrice: 200,
    price: applyMarkup(200),
    mrp: 649,
    perMonth: null,
    badge: "MOST BOUGHT",
    note: null,
    outOfStock: false
  },
  {
    id: "6m-1d",
    label: "6 Months · 1 Device",
    duration: "6 Months",
    devices: "1 Device",
    basePrice: 699,
    price: applyMarkup(699),
    mrp: 3894,
    perMonth: "₹120/month",
    badge: null,
    note: null,
    outOfStock: false
  },
  {
    id: "6m-2d",
    label: "6 Months · 2 Devices",
    duration: "6 Months",
    devices: "2 Devices",
    basePrice: 999,
    price: applyMarkup(999),
    mrp: 3894,
    perMonth: "₹170/month",
    badge: null,
    note: null,
    outOfStock: false
  },
  {
    id: "1y-2d",
    label: "1 Year · 2 Devices",
    duration: "1 Year",
    devices: "2 Devices",
    basePrice: 1999,
    price: applyMarkup(1999),
    mrp: 7788,
    perMonth: "₹168/month",
    badge: "SOLD OUT",
    note: "+ Free 1 Year Prime Video",
    giftBanner: "Free gift with 1 Year · 2 Devices — Free 1 Year Amazon Prime Video · FREE",
    outOfStock: true
  }
];

const netflixProduct = PRODUCTS.find((p) => p.id === "rk-netflix-premium");
if (netflixProduct) {
  netflixProduct.plans = NETFLIX_PLANS;
  netflixProduct.delivery = "Email Delivery (Within 24 Hours)";
  netflixProduct.redeem =
    "After payment confirmation, your Netflix Premium login email and password are sent to your registered checkout email within 24 hours (check Spam/Promotions if not in Inbox).";
  netflixProduct.details = [
    "4K UHD Resolution — Premium tier (not Basic or Standard)",
    "Monthly, 6 Month & Yearly plans with 1 or 2 devices",
    "Shared account (in our mail) • Includes Household Code access",
    "1 Device = 1 login only | No device switching",
    "Free 1 Year Amazon Prime Video included with 1 Year · 2 Devices"
  ];
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { PRODUCTS };
}
