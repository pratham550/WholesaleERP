// Gives every product a real food photo (via LoremFlickr keyword search) plus a colorful
// emoji + gradient fallback used when the photo can't load or the app is offline.
// Tuned for an Indian grocery / pooja wholesale catalog.

const BUCKETS = [
    { keys: ["incense", "agarbatti", "dhoop", "zed black", "loban"], emoji: "🕯️", gradient: "from-fuchsia-500 to-purple-600", query: "incense" },
    { keys: ["pooja", "puja", "diya", "camphor", "kapur", "kumkum", "roli", "wick", "batti", "havan"], emoji: "🪔", gradient: "from-orange-400 to-rose-500", query: "diya,lamp" },
    { keys: ["oil", "ghee", "tel", "refined", "mustard"], emoji: "🫗", gradient: "from-amber-400 to-yellow-500", query: "cooking,oil" },
    { keys: ["rice", "chawal", "basmati", "poha"], emoji: "🍚", gradient: "from-lime-400 to-green-500", query: "rice" },
    { keys: ["wheat", "atta", "flour", "maida", "grain", "suji", "rava"], emoji: "🌾", gradient: "from-yellow-400 to-amber-500", query: "wheat,grain" },
    { keys: ["sugar", "cheeni", "jaggery", "gud", "gur", "sweet", "mishri"], emoji: "🍬", gradient: "from-pink-400 to-rose-500", query: "sugar" },
    { keys: ["coconut", "nariyal", "copra", "khopra"], emoji: "🥥", gradient: "from-amber-300 to-orange-400", query: "coconut" },
    { keys: ["milk", "dairy", "curd", "dahi", "paneer", "butter", "cheese"], emoji: "🥛", gradient: "from-sky-300 to-blue-400", query: "milk" },
    { keys: ["dal", "pulse", "lentil", "bean", "rajma", "chana", "gram", "moong", "urad", "toor"], emoji: "🫘", gradient: "from-amber-500 to-orange-600", query: "lentils" },
    { keys: ["spice", "masala", "chilli", "mirch", "turmeric", "haldi", "pepper", "jeera", "cumin"], emoji: "🌶️", gradient: "from-orange-500 to-red-500", query: "spices" },
    { keys: ["salt", "namak"], emoji: "🧂", gradient: "from-slate-300 to-slate-400", query: "salt" },
    { keys: ["tea", "chai", "coffee", "juice", "drink", "beverage", "water"], emoji: "☕", gradient: "from-teal-400 to-cyan-500", query: "tea" },
    { keys: ["biscuit", "snack", "namkeen", "chips", "cookie", "bakery", "bread", "rusk"], emoji: "🍪", gradient: "from-yellow-400 to-amber-500", query: "biscuits" },
    { keys: ["vegetable", "veg", "onion", "potato", "tomato", "sabzi", "aloo", "pyaz"], emoji: "🥦", gradient: "from-green-400 to-emerald-500", query: "vegetables" },
    { keys: ["fruit", "apple", "banana", "mango", "orange", "grape"], emoji: "🍎", gradient: "from-red-400 to-rose-500", query: "fruits" },
    { keys: ["soap", "detergent", "clean", "surf", "wash"], emoji: "🧼", gradient: "from-cyan-400 to-sky-500", query: "soap" },
];

const FALLBACKS = [
    { emoji: "🛒", gradient: "from-emerald-400 to-teal-500" },
    { emoji: "📦", gradient: "from-indigo-400 to-violet-500" },
    { emoji: "🧺", gradient: "from-rose-400 to-pink-500" },
    { emoji: "🛍️", gradient: "from-amber-400 to-orange-500" },
    { emoji: "🥫", gradient: "from-lime-400 to-emerald-500" },
];

function hashString(value) {
    let hash = 0;
    for (let i = 0; i < value.length; i += 1) {
        hash = (hash * 31 + value.charCodeAt(i)) | 0;
    }
    return Math.abs(hash);
}

function matchBucket(product) {
    const haystack = `${product?.name || ""} ${product?.category || ""} ${product?.brand || ""}`.toLowerCase();
    return BUCKETS.find((bucket) => bucket.keys.some((key) => haystack.includes(key)));
}

export function getProductVisual(product) {
    const bucket = matchBucket(product);
    if (bucket) return { emoji: bucket.emoji, gradient: bucket.gradient };
    const haystack = `${product?.name || ""} ${product?.category || ""}`.toLowerCase();
    const fallback = FALLBACKS[hashString(haystack || "x") % FALLBACKS.length];
    return { emoji: fallback.emoji, gradient: fallback.gradient };
}

// Best search keyword for a product/category — a curated term when we recognise it,
// else a cleaned-up version of the category/name.
function keywordFor(product) {
    const bucket = matchBucket(product);
    if (bucket) return bucket.query;
    const clean = (s) => (s || "").toLowerCase().replace(/[^a-z\s]/g, "").trim();
    const term = clean(product?.category) || clean(product?.name);
    if (term && term.length >= 3) return term.split(/\s+/)[0];
    return "groceries";
}

// Real photo URL. Stable per keyword (lock) so the same item doesn't reshuffle each render.
export function getFoodImageUrl(product, size = 400) {
    const keyword = keywordFor(product);
    const lock = (hashString(keyword) % 40) + 1;
    return `https://loremflickr.com/${size}/${size}/${encodeURIComponent(keyword)}?lock=${lock}`;
}

export function getCategoryImageUrl(category, size = 300) {
    return getFoodImageUrl({ category, name: category }, size);
}
