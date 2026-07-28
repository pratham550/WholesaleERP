import { ArrowRight, Clock, Droplets, Flame, Leaf, Minus, Plus, Search, ShieldCheck, ShoppingBasket, ShoppingCart, Sparkles, Trash2, Truck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useToast } from "../context/ToastContext";
import { createOrder } from "../services/orderService";
import { getProducts, resolveImageUrl } from "../services/productService";
import { getCategoryIcon } from "../lib/categoryMeta";

// Uniform 1:1 product thumbnail on a subtle gray backdrop. Real uploaded photos are shown
// with object-contain (never stretched); otherwise a clean on-brand category line icon.
// Out-of-stock items are desaturated (grayscale).
function ProductThumb({ product, outOfStock = false, className = "", imgClassName = "", iconClass = "h-16 w-16" }) {
    const Icon = getCategoryIcon(product);
    const gray = outOfStock ? "grayscale" : "";
    return (
        <div className={`relative flex items-center justify-center overflow-hidden bg-[#f8f9fa] ${className}`}>
            <Icon className={`absolute ${iconClass} text-brand-600/25 ${gray}`} strokeWidth={1.5} />
            {product.image_url && (
                <img
                    src={resolveImageUrl(product.image_url)}
                    alt={product.name || ""}
                    loading="lazy"
                    className={`relative h-full w-full object-contain p-4 ${gray} ${imgClassName}`}
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                />
            )}
        </div>
    );
}

const PROMOS = [
    { title: "Pure cooking oils & ghee", sub: "Everyday kitchen staples", match: ["oil", "ghee"] },
    { title: "Grains, rice & flour", sub: "Wholesale bulk packs", match: ["rice", "grain", "wheat", "atta"] },
    { title: "Pooja & incense essentials", sub: "For every occasion", match: ["pooja", "incense", "diya"] },
    { title: "Sugar, jaggery & sweeteners", sub: "Sweeten your day", match: ["sugar", "jaggery"] },
];

const TRUST = [
    { icon: Truck, title: "Fast dispatch", sub: "Same-day on bulk orders" },
    { icon: Leaf, title: "Farm fresh", sub: "Quality checked daily" },
    { icon: ShieldCheck, title: "Wholesale prices", sub: "Best rates, guaranteed" },
    { icon: Clock, title: "Easy reorder", sub: "Track under My Orders" },
];

function discountPct(product) {
    const mrp = Number(product.mrp || 0);
    const sell = Number(product.selling_price || 0);
    if (mrp > sell && sell > 0) return Math.round(((mrp - sell) / mrp) * 100);
    return 0;
}

export default function Shop() {
    const toast = useToast();
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [cart, setCart] = useState({});
    const [placing, setPlacing] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadProducts = () => {
        setLoading(true);
        getProducts({ page: 1, page_size: 500, status: "active" })
            .then((data) => setProducts(data.items || []))
            .finally(() => setLoading(false));
    };

    useEffect(() => { loadProducts(); }, []);

    const categories = useMemo(
        () => [...new Set(products.map((p) => p.category).filter(Boolean))].sort(),
        [products]
    );

    const filtered = products.filter(
        (p) => p.name.toLowerCase().includes(search.toLowerCase()) && (!category || p.category === category)
    );

    const selectCategory = (cat) => {
        setCategory(cat);
        document.getElementById("product-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const applyPromo = (promo) => {
        const hit = categories.find((c) => promo.match.some((m) => c.toLowerCase().includes(m)));
        selectCategory(hit || "");
        if (!hit) setSearch(promo.match[0]);
    };

    const updateQty = (productId, delta, maxStock) => {
        setCart((prev) => {
            const next = { ...prev };
            const current = next[productId] || 0;
            const updated = Math.max(0, Math.min(maxStock, current + delta));
            if (updated === 0) delete next[productId];
            else next[productId] = updated;
            return next;
        });
    };

    const cartItems = useMemo(
        () => Object.entries(cart)
            .map(([id, qty]) => ({ product: products.find((p) => p.id === Number(id)), qty }))
            .filter((i) => i.product),
        [cart, products]
    );
    const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
    const cartTotal = cartItems.reduce((sum, i) => sum + i.product.selling_price * i.qty, 0);
    const cartSavings = cartItems.reduce((sum, i) => sum + Math.max(0, Number(i.product.mrp || 0) - i.product.selling_price) * i.qty, 0);

    const placeOrder = async () => {
        if (cartItems.length === 0) return;
        setPlacing(true);
        try {
            await createOrder({ items: cartItems.map((i) => ({ product_id: i.product.id, quantity: i.qty })) });
            toast.success("Order placed! Track it under My Orders.");
            setCart({});
            loadProducts();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to place order.");
        } finally {
            setPlacing(false);
        }
    };

    return (
        <div className="space-y-12 pb-28">
            {/* Hero — brand gradient, 2-column on desktop */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600 px-6 py-12 shadow-lg sm:px-12">
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 right-24 h-56 w-56 rounded-full bg-brand-400/20 blur-3xl" />
                <div className="relative grid items-center gap-8 lg:grid-cols-2">
                    {/* Left: copy + search + tags */}
                    <div className="max-w-xl">
                        <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-400">Pooja Traders</p>
                        <h1 className="mt-3 text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                            Fresh groceries &<br />pooja essentials
                        </h1>
                        <p className="mt-3 text-base text-brand-100">Wholesale prices on the products you use every day, delivered fast.</p>
                        <div className="mt-5 flex flex-wrap gap-2">
                            {["Same-day dispatch", "Wholesale prices", "Fresh daily"].map((chip) => (
                                <span key={chip} className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{chip}</span>
                            ))}
                        </div>
                        <div className="relative mt-6 max-w-md">
                            <Search size={18} className="absolute left-4 top-3.5 text-brand-600" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search for rice, oil, incense…"
                                className="w-full rounded-xl border-0 bg-white py-3 pl-11 pr-4 text-slate-800 shadow-xl outline-none ring-gold-400 placeholder:text-slate-400 focus:ring-2"
                            />
                        </div>
                    </div>

                    {/* Right: hero graphic slot. Drop a transparent PNG at /hero-graphic.png to use it;
                        otherwise this elegant on-brand medallion shows as the placeholder. */}
                    <div className="relative hidden h-64 items-center justify-center lg:flex">
                        <img
                            src="/hero-graphic.png"
                            alt=""
                            className="relative z-10 max-h-64 w-auto object-contain drop-shadow-2xl"
                            onError={(e) => { e.currentTarget.style.display = "none"; }}
                        />
                        {/* decorative fallback (sits behind; visible when no PNG is present) */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="relative flex h-52 w-52 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
                                <div className="absolute inset-4 rounded-full border border-dashed border-gold-400/40" />
                                <ShoppingBasket size={80} strokeWidth={1.25} className="text-white/90" />
                                <span className="animate-floaty absolute -left-3 top-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-xl"><Leaf size={26} /></span>
                                <span className="animate-floaty-slow absolute -right-4 top-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-500 text-brand-900 shadow-xl"><Flame size={26} /></span>
                                <span className="animate-floaty absolute -bottom-2 right-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-xl"><Droplets size={26} /></span>
                                <span className="animate-floaty-slow absolute -bottom-3 left-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-xl"><Sparkles size={22} /></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Trust strip — uniform white cards, monochrome brand icons */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {TRUST.map((t) => {
                    const Icon = t.icon;
                    return (
                        <div key={t.title} className="card-hover flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-[0_1px_3px_rgba(15,42,30,0.06)]">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                                <Icon size={20} strokeWidth={2} />
                            </span>
                            <div className="min-w-0">
                                <div className="font-bold text-slate-900">{t.title}</div>
                                <div className="truncate text-xs font-medium text-slate-500">{t.sub}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Promo cards — standardized, cohesive, hover accent */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {PROMOS.map((promo) => {
                    const Icon = getCategoryIcon({ category: promo.match[0], name: promo.match[0] });
                    return (
                        <button
                            key={promo.title}
                            onClick={() => applyPromo(promo)}
                            className="card-hover group flex h-full flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,42,30,0.06)] hover:border-brand-200"
                        >
                            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white shadow-sm">
                                <Icon size={24} strokeWidth={2} />
                            </span>
                            <div>
                                <div className="font-bold leading-snug text-slate-900">{promo.title}</div>
                                <div className="mt-1 text-sm text-slate-500">{promo.sub}</div>
                                <div className="mt-3 flex items-center gap-1 text-sm font-bold text-brand-700">
                                    Shop now <ArrowRight size={15} className="transition group-hover:translate-x-1" />
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Shop by category — uniform pill buttons */}
            {categories.length > 0 && (
                <div>
                    <div className="mb-1 flex items-center gap-3">
                        <h2 className="text-2xl font-extrabold text-slate-900">Shop by category</h2>
                        <span className="h-1 w-10 rounded-full bg-gold-500" />
                    </div>
                    <p className="mb-5 text-slate-500">Pick a category to browse your favourites</p>
                    <div className="flex flex-wrap gap-2.5">
                        {[{ label: "All items", value: "" }, ...categories.map((c) => ({ label: c, value: c }))].map((chip) => {
                            const active = category === chip.value;
                            const Icon = getCategoryIcon({ category: chip.value, name: chip.value });
                            return (
                                <button
                                    key={chip.value || "all"}
                                    onClick={() => selectCategory(chip.value)}
                                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold capitalize transition ${
                                        active
                                            ? "border-brand-700 bg-brand-700 text-white shadow-sm"
                                            : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700"
                                    }`}
                                >
                                    <Icon size={16} strokeWidth={2} /> {chip.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Product grid */}
            <div id="product-grid" className="scroll-mt-4">
                <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-extrabold capitalize text-slate-900">{category || "All products"}</h2>
                        {!loading && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm font-semibold text-slate-500">{filtered.length}</span>}
                    </div>
                    {category && <button onClick={() => setCategory("")} className="text-sm font-semibold text-brand-700 hover:text-brand-800">Clear filter ✕</button>}
                </div>

                {loading ? (
                    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                                <div className="skeleton h-44 w-full" />
                                <div className="space-y-2.5 p-4">
                                    <div className="skeleton h-3 w-1/3 rounded" />
                                    <div className="skeleton h-4 w-3/4 rounded" />
                                    <div className="skeleton h-6 w-1/2 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="rounded-2xl border border-slate-100 bg-white p-14 text-center shadow-sm">
                        <ShoppingCart size={40} className="mx-auto text-slate-300" />
                        <p className="mt-3 font-semibold text-slate-600">No products found. Try another search.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                        {filtered.map((product, index) => {
                            const qty = cart[product.id] || 0;
                            const outOfStock = product.current_stock <= 0;
                            const lowStock = !outOfStock && product.current_stock <= (product.minimum_stock || 0);
                            const off = discountPct(product);
                            return (
                                <div
                                    key={product.id}
                                    style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
                                    className="animate-fade-up card-hover group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_1px_3px_rgba(15,42,30,0.06)]"
                                >
                                    <div className="relative aspect-square w-full">
                                        <ProductThumb product={product} outOfStock={outOfStock} className="h-full w-full" imgClassName="transition duration-500 group-hover:scale-105" iconClass="h-16 w-16" />
                                        {off > 0 && !outOfStock && (
                                            <span className="absolute left-3 top-3 rounded-md bg-red-500 px-2 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-md">
                                                {off}% OFF
                                            </span>
                                        )}
                                        {qty > 0 && (
                                            <span className="animate-pop absolute right-3 top-3 flex h-7 min-w-7 items-center justify-center rounded-full bg-brand-700 px-2 text-sm font-bold text-white shadow-md">{qty}</span>
                                        )}
                                        {lowStock && (
                                            <span className="absolute bottom-3 left-3 rounded-md bg-gold-500 px-2 py-0.5 text-[11px] font-bold text-brand-900 shadow">Only {product.current_stock} left</span>
                                        )}
                                        {outOfStock && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[3px]">
                                                <span className="rounded-full bg-slate-900/80 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg ring-1 ring-white/20">Temporarily Out of Stock</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col p-4">
                                        <div className="text-[11px] font-bold uppercase tracking-wide text-brand-600">{product.category || "General"}</div>
                                        <div className="mt-1 line-clamp-2 font-bold text-slate-900">{product.name}</div>
                                        <div className="mt-auto flex items-end justify-between pt-3">
                                            <div className="leading-tight">
                                                <span className="text-lg font-extrabold text-slate-900">₹{Number(product.selling_price || 0).toLocaleString("en-IN")}</span>
                                                {off > 0 && <span className="ml-1.5 text-xs font-medium text-slate-400 line-through">₹{Number(product.mrp).toLocaleString("en-IN")}</span>}
                                            </div>
                                            {outOfStock ? (
                                                <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-500">Sold out</span>
                                            ) : qty === 0 ? (
                                                <button onClick={() => updateQty(product.id, 1, product.current_stock)} className="flex items-center gap-1 rounded-full bg-brand-700 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-800 hover:shadow-md active:scale-95">
                                                    <Plus size={14} strokeWidth={2.5} /> Add
                                                </button>
                                            ) : (
                                                <div className="flex items-center gap-2 rounded-full bg-brand-50 p-1">
                                                    <button onClick={() => updateQty(product.id, -1, product.current_stock)} className="rounded-full bg-white p-1 text-brand-700 shadow-sm transition hover:bg-brand-100 active:scale-90"><Minus size={14} strokeWidth={2.5} /></button>
                                                    <span className="min-w-4 text-center text-sm font-bold text-brand-800">{qty}</span>
                                                    <button onClick={() => updateQty(product.id, 1, product.current_stock)} disabled={qty >= product.current_stock} className="rounded-full bg-white p-1 text-brand-700 shadow-sm transition hover:bg-brand-100 active:scale-90 disabled:opacity-40"><Plus size={14} strokeWidth={2.5} /></button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Floating cart */}
            {cartItems.length > 0 && (
                <div className="animate-slide-in-right fixed bottom-5 right-5 z-50 w-[22rem] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl">
                    <div className="flex items-center justify-between bg-brand-700 px-5 py-3.5 text-white">
                        <div className="flex items-center gap-2 font-bold">
                            <ShoppingCart size={18} /> Your Basket
                            <span className="rounded-full bg-gold-500 px-2 py-0.5 text-xs font-bold text-brand-900">{cartCount}</span>
                        </div>
                        <button onClick={() => setCart({})} title="Clear basket" className="rounded-full p-1 text-white/80 transition hover:bg-white/20 hover:text-white"><Trash2 size={16} /></button>
                    </div>
                    <div className="max-h-52 space-y-2 overflow-y-auto px-5 py-3 text-sm">
                        {cartItems.map((i) => (
                            <div key={i.product.id} className="flex items-center justify-between gap-2">
                                <span className="flex min-w-0 items-center gap-1 text-slate-600">
                                    <span className="truncate font-medium">{i.product.name}</span>
                                    <span className="shrink-0 text-slate-400">×{i.qty}</span>
                                </span>
                                <span className="shrink-0 font-semibold text-slate-800">₹{(i.product.selling_price * i.qty).toLocaleString("en-IN")}</span>
                            </div>
                        ))}
                    </div>
                    <div className="border-t border-slate-100 px-5 py-3">
                        {cartSavings > 0 && (
                            <div className="mb-1 flex items-center justify-between text-sm font-semibold text-brand-600">
                                <span>You save</span>
                                <span>₹{cartSavings.toLocaleString("en-IN")}</span>
                            </div>
                        )}
                        <div className="flex items-center justify-between font-bold text-slate-900">
                            <span>Total</span>
                            <span className="text-lg">₹{cartTotal.toLocaleString("en-IN")}</span>
                        </div>
                        <button onClick={placeOrder} disabled={placing} className="mt-3 w-full rounded-xl bg-brand-700 py-3 text-sm font-bold text-white shadow-md transition-all duration-200 hover:bg-gold-500 hover:text-brand-900 hover:shadow-lg active:scale-[0.98] disabled:opacity-60">
                            {placing ? "Placing order…" : `Place Order · ₹${cartTotal.toLocaleString("en-IN")}`}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
