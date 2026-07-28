import {
    Candy, Carrot, Citrus, Coffee, Cookie, Croissant, Droplets,
    Flame, Leaf, Milk, Package, ShoppingBasket, Sparkles, Wheat,
} from "lucide-react";

// One clean, uniform line icon per category — a cohesive system instead of
// mismatched photos/emoji. Falls back to a neutral basket icon.
const MAP = [
    { keys: ["incense", "agarbatti", "dhoop", "zed black", "loban", "pooja", "puja", "diya", "camphor", "kapur", "havan", "sd"], Icon: Flame },
    { keys: ["oil", "ghee", "tel", "refined", "mustard"], Icon: Droplets },
    { keys: ["rice", "chawal", "basmati", "poha", "wheat", "atta", "flour", "maida", "grain", "suji", "rava"], Icon: Wheat },
    { keys: ["sugar", "cheeni", "jaggery", "gud", "gur", "sweet", "mishri"], Icon: Candy },
    { keys: ["coconut", "nariyal", "copra"], Icon: Sparkles },
    { keys: ["milk", "dairy", "curd", "dahi", "paneer", "butter", "cheese"], Icon: Milk },
    { keys: ["dal", "pulse", "lentil", "bean", "rajma", "chana", "gram", "moong", "urad", "toor"], Icon: Package },
    { keys: ["spice", "masala", "chilli", "mirch", "turmeric", "haldi", "pepper", "jeera"], Icon: Leaf },
    { keys: ["tea", "chai", "coffee", "juice", "drink", "beverage", "water"], Icon: Coffee },
    { keys: ["biscuit", "snack", "namkeen", "chips", "cookie", "rusk"], Icon: Cookie },
    { keys: ["bread", "bakery", "bun"], Icon: Croissant },
    { keys: ["vegetable", "veg", "onion", "potato", "tomato", "sabzi"], Icon: Carrot },
    { keys: ["fruit", "apple", "banana", "mango", "orange", "grape"], Icon: Citrus },
];

export function getCategoryIcon(product) {
    const haystack = `${product?.name || ""} ${product?.category || ""}`.toLowerCase();
    const hit = MAP.find((m) => m.keys.some((k) => haystack.includes(k)));
    return hit ? hit.Icon : ShoppingBasket;
}
