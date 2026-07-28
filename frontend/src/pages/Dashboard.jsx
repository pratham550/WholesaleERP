import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Package, ShoppingCart, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import useProducts from "../hooks/useProducts";
import { useAuth } from "../context/AuthContext";
import { getCustomers } from "../services/customerService";
import { getOrders } from "../services/orderService";

const INACTIVE_STATUSES = new Set(["cancelled", "returned"]);

export default function Dashboard() {
    const { products, stats } = useProducts();
    const { user } = useAuth();
    const [customers, setCustomers] = useState([]);
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        // Customers list is restricted to admin/manager/sales - warehouse staff simply won't see this figure.
        getCustomers({ page: 1, page_size: 10000 })
            .then((data) => setCustomers(data.items || []))
            .catch(() => setCustomers([]));
        getOrders({ page: 1, page_size: 10000 })
            .then((data) => setOrders(data.items || []))
            .catch(() => setOrders([]));
    }, []);

    const lowStockItems = useMemo(
        () => products.filter((product) => Number(product.current_stock || 0) <= Number(product.minimum_stock || 0)),
        [products]
    );

    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const revenue = orders
        .filter((o) => !INACTIVE_STATUSES.has(o.status))
        .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    const topProducts = useMemo(() => {
        const totals = {};
        orders
            .filter((o) => !INACTIVE_STATUSES.has(o.status))
            .forEach((order) => {
                (order.items || []).forEach((item) => {
                    totals[item.product_id] = (totals[item.product_id] || 0) + item.quantity;
                });
            });
        return Object.entries(totals)
            .map(([productId, qty]) => ({
                name: products.find((p) => p.id === Number(productId))?.name || `Product #${productId}`,
                units: qty,
            }))
            .sort((a, b) => b.units - a.units)
            .slice(0, 5);
    }, [orders, products]);

    return (
        <div className="space-y-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-green-600 to-lime-600 p-8 text-white shadow-xl">
                <div className="absolute -right-4 -top-6 text-9xl opacity-20 select-none">🛒</div>
                <p className="text-sm font-medium uppercase tracking-[0.3em] text-white/80">Pooja Traders · Command Center</p>
                <h1 className="mt-3 text-3xl font-bold">Welcome back, {user?.full_name || user?.username || "there"} 👋</h1>
                <p className="mt-2 max-w-2xl text-white/90">Monitor stock, sales velocity, and replenishment needs from a single dashboard.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                <div className="card-hover rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Products</p>
                            <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{stats.total_products}</p>
                        </div>
                        <div className="rounded-2xl bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300"><Package size={20} /></div>
                    </div>
                </div>
                <div className="card-hover rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Customers</p>
                            <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{customers.length}</p>
                        </div>
                        <div className="rounded-2xl bg-violet-100 p-3 text-violet-700 dark:bg-violet-950 dark:text-violet-300"><Users size={20} /></div>
                    </div>
                </div>
                <div className="card-hover rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Revenue</p>
                            <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">₹ {revenue.toLocaleString()}</p>
                        </div>
                        <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><ArrowUpRight size={20} /></div>
                    </div>
                </div>
                <div className="card-hover rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Pending Orders</p>
                            <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{pendingOrders}</p>
                        </div>
                        <div className="rounded-2xl bg-amber-100 p-3 text-amber-700 dark:bg-amber-950 dark:text-amber-300"><ShoppingCart size={20} /></div>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Replenishment Watchlist</h2>
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-300">{lowStockItems.length} items</span>
                    </div>
                    <div className="space-y-3">
                        {lowStockItems.length === 0 ? (
                            <p className="text-sm text-slate-500 dark:text-slate-400">No items require immediate restocking.</p>
                        ) : lowStockItems.map((item) => (
                            <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-700">
                                <div>
                                    <p className="font-medium text-slate-900 dark:text-slate-100">{item.name}</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">Current stock: {item.current_stock || 0} • Minimum: {item.minimum_stock || 0}</p>
                                </div>
                                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-300">Low stock</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-slate-100">Top Products by Units Sold</h2>
                    {topProducts.length === 0 ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400">No sales recorded yet.</p>
                    ) : (
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={topProducts} layout="vertical" margin={{ left: 24 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                    <XAxis type="number" allowDecimals={false} />
                                    <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
                                    <Tooltip />
                                    <Bar dataKey="units" fill="#10b981" radius={[0, 6, 6, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
