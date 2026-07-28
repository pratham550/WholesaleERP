import { Download, Search } from "lucide-react";
import { useEffect, useState } from "react";
import MetricCard from "../components/MetricCard";
import Pagination from "../components/ui/Pagination";
import OrderForm from "../components/orders/OrderForm";
import OrderDetail from "../components/orders/OrderDetail";
import StatusBadge from "../components/orders/StatusBadge";
import { useToast } from "../context/ToastContext";
import { exportOrdersExcel, getOrders } from "../services/orderService";
import { getCustomers } from "../services/customerService";
import { getProducts } from "../services/productService";

export default function Orders() {
    const toast = useToast();
    const [orders, setOrders] = useState([]);
    const [meta, setMeta] = useState({ total: 0, page: 1, page_size: 10 });
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [allOrders, setAllOrders] = useState([]);

    const loadOrders = async (overrides = {}) => {
        setLoading(true);
        try {
            const data = await getOrders({ page, page_size: 10, ...overrides });
            setOrders(data.items || []);
            setMeta({ total: data.total || 0, page: data.page || 1, page_size: data.page_size || 10 });
        } catch (err) {
            toast.error("Unable to load orders.");
        } finally {
            setLoading(false);
        }
    };

    const loadOrderStats = async () => {
        const data = await getOrders({ page: 1, page_size: 10000 });
        setAllOrders(data.items || []);
    };

    const loadLookups = async () => {
        // Customers list is restricted to admin/manager/sales - warehouse staff can still
        // create/view orders, just without a customer picker, so these must fail independently.
        getCustomers({ page: 1, page_size: 10000 })
            .then((data) => setCustomers(data.items || []))
            .catch(() => setCustomers([]));
        getProducts({ page: 1, page_size: 10000 })
            .then((data) => setProducts(data.items || []))
            .catch(() => setProducts([]));
    };

    useEffect(() => {
        loadOrders();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page]);

    useEffect(() => {
        loadLookups();
        loadOrderStats();
    }, []);

    const customerName = (id) => customers.find((c) => c.id === id)?.name || "Walk-in";
    const filteredOrders = search
        ? orders.filter(
              (o) =>
                  String(o.id).includes(search) ||
                  customerName(o.customer_id).toLowerCase().includes(search.toLowerCase())
          )
        : orders;

    const countByGroup = (statuses) => allOrders.filter((o) => statuses.includes(o.status)).length;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Orders</h1>
                    <p className="mt-2 text-slate-500 dark:text-slate-400">Track pending, packed, and delivered orders from one screen.</p>
                </div>
                <button
                    onClick={exportOrdersExcel}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                    <Download size={18} /> Excel
                </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard title="Pending" value={countByGroup(["pending"]).toString()} />
                <MetricCard title="In Progress" value={countByGroup(["confirmed", "packed", "shipped"]).toString()} color="bg-blue-500" />
                <MetricCard title="Delivered" value={countByGroup(["delivered"]).toString()} color="bg-emerald-500" />
                <MetricCard title="Cancelled / Returned" value={countByGroup(["cancelled", "returned"]).toString()} color="bg-red-500" />
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
                <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-6 dark:border-slate-700">
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Recent Orders</h2>
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search Orders..."
                                className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                            />
                        </div>
                    </div>
                    {loading ? (
                        <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading orders...</div>
                    ) : filteredOrders.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 dark:text-slate-400">No orders found.</div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredOrders.map((order) => (
                                <button
                                    key={order.id}
                                    onClick={() => setSelectedOrder(order)}
                                    className="flex w-full items-center justify-between p-4 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
                                >
                                    <div>
                                        <div className="font-semibold text-slate-900 dark:text-slate-100">Order #{order.id} &middot; {customerName(order.customer_id)}</div>
                                        <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">₹ {Number(order.total_amount || 0).toLocaleString()}</div>
                                    </div>
                                    <StatusBadge status={order.status} />
                                </button>
                            ))}
                        </div>
                    )}
                    {filteredOrders.length > 0 && (
                        <Pagination page={meta.page} pageSize={meta.page_size} total={meta.total} onPageChange={setPage} />
                    )}
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Create Order</h2>
                    <div className="mt-4">
                        <OrderForm
                            customers={customers}
                            products={products}
                            onCreated={() => {
                                loadOrders();
                                loadLookups();
                                loadOrderStats();
                            }}
                        />
                    </div>
                </div>
            </div>

            <OrderDetail
                open={!!selectedOrder}
                order={selectedOrder}
                customers={customers}
                products={products}
                onClose={() => setSelectedOrder(null)}
                onChanged={() => {
                    loadOrders();
                    loadLookups();
                    loadOrderStats();
                    setSelectedOrder(null);
                }}
            />
        </div>
    );
}
