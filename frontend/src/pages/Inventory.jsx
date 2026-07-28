import { PackagePlus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import MetricCard from "../components/MetricCard";
import Pagination from "../components/ui/Pagination";
import AdjustStockModal from "../components/inventory/AdjustStockModal";
import { useToast } from "../context/ToastContext";
import { getProducts } from "../services/productService";
import { getLowStock, getStockMovements, getValuation } from "../services/inventoryService";

const REASON_LABELS = {
    purchase: "Purchase",
    sale: "Sale",
    order_cancelled: "Order Cancelled",
    order_returned: "Order Returned",
    adjustment: "Manual Adjustment",
    damaged: "Damaged",
    expired: "Expired",
    opening_balance: "Opening Balance",
};

export default function Inventory() {
    const toast = useToast();
    const [valuation, setValuation] = useState(null);
    const [lowStock, setLowStock] = useState([]);
    const [products, setProducts] = useState([]);
    const [movements, setMovements] = useState([]);
    const [meta, setMeta] = useState({ total: 0, page: 1, page_size: 20 });
    const [page, setPage] = useState(1);
    const [reasonFilter, setReasonFilter] = useState("");
    const [search, setSearch] = useState("");
    const [showAdjust, setShowAdjust] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadOverview = async () => {
        const [val, low, productData] = await Promise.all([
            getValuation(),
            getLowStock(),
            getProducts({ page: 1, page_size: 10000 }),
        ]);
        setValuation(val);
        setLowStock(low);
        setProducts(productData.items || []);
    };

    const loadMovements = async () => {
        setLoading(true);
        try {
            const data = await getStockMovements({ page, page_size: 20, reason: reasonFilter || undefined });
            setMovements(data.items || []);
            setMeta({ total: data.total || 0, page: data.page || 1, page_size: data.page_size || 20 });
        } catch (err) {
            toast.error("Unable to load stock movements.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOverview();
    }, []);

    useEffect(() => {
        loadMovements();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, reasonFilter]);

    const productName = (id) => products.find((p) => p.id === id)?.name || `Product #${id}`;
    const filteredLowStock = search ? lowStock.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())) : lowStock;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Inventory</h1>
                    <p className="mt-2 text-slate-500 dark:text-slate-400">Review stock levels, valuation, and movement history.</p>
                </div>
                <button
                    onClick={() => setShowAdjust(true)}
                    className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-white transition hover:bg-emerald-700"
                >
                    <PackagePlus size={18} /> Adjust Stock
                </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard title="Total Units" value={(valuation?.total_units ?? 0).toString()} />
                <MetricCard title="Cost Value" value={`₹ ${Number(valuation?.total_cost_value || 0).toLocaleString()}`} color="bg-purple-500" />
                <MetricCard title="Retail Value" value={`₹ ${Number(valuation?.total_retail_value || 0).toLocaleString()}`} color="bg-emerald-500" />
                <MetricCard title="Low Stock Items" value={(valuation?.low_stock_count ?? 0).toString()} color="bg-amber-500" />
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-6 dark:border-slate-700">
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Low Stock Alerts</h2>
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search Inventory..."
                            className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                        />
                    </div>
                </div>
                {filteredLowStock.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400">No low-stock items right now.</div>
                ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredLowStock.map((item) => (
                            <div key={item.id} className="flex items-center justify-between p-4">
                                <div>
                                    <div className="font-semibold text-slate-900 dark:text-slate-100">{item.name}</div>
                                    <div className="text-sm text-slate-500 dark:text-slate-400">{item.category}</div>
                                </div>
                                <span
                                    className={`rounded-full px-3 py-1 text-sm font-medium ${
                                        item.current_stock <= 0
                                            ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                                    }`}
                                >
                                    {item.current_stock} / min {item.minimum_stock} {item.unit}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-6 dark:border-slate-700">
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Stock Movement History</h2>
                    <select
                        value={reasonFilter}
                        onChange={(e) => {
                            setPage(1);
                            setReasonFilter(e.target.value);
                        }}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                        <option value="">All Reasons</option>
                        {Object.entries(REASON_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>
                {loading ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading movements...</div>
                ) : movements.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400">No stock movements recorded yet.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
                            <thead className="bg-slate-50 dark:bg-slate-800">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Date</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Product</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Reason</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Change</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Resulting Stock</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {movements.map((m) => (
                                    <tr key={m.id}>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{new Date(m.created_at).toLocaleString()}</td>
                                        <td className="px-4 py-3 text-slate-800 dark:text-slate-200">{productName(m.product_id)}</td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{REASON_LABELS[m.reason] || m.reason}</td>
                                        <td className={`px-4 py-3 font-medium ${m.change_qty >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                                            {m.change_qty >= 0 ? `+${m.change_qty}` : m.change_qty}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{m.resulting_stock}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {movements.length > 0 && <Pagination page={meta.page} pageSize={meta.page_size} total={meta.total} onPageChange={setPage} />}
            </div>

            <AdjustStockModal
                open={showAdjust}
                onClose={() => setShowAdjust(false)}
                products={products}
                onSuccess={() => {
                    loadOverview();
                    loadMovements();
                }}
            />
        </div>
    );
}
