import { useEffect, useState } from "react";
import { useConfirm } from "../context/ConfirmContext";
import { useToast } from "../context/ToastContext";
import { getOrders, updateOrderStatus } from "../services/orderService";
import { getProducts } from "../services/productService";

const STATUS_COLORS = {
    pending: "bg-slate-100 text-slate-600",
    confirmed: "bg-blue-100 text-blue-700",
    packed: "bg-indigo-100 text-indigo-700",
    shipped: "bg-purple-100 text-purple-700",
    delivered: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-red-100 text-red-700",
    returned: "bg-amber-100 text-amber-700",
};

export default function MyOrders() {
    const toast = useToast();
    const confirm = useConfirm();
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setLoading(true);
        try {
            const [orderData, productData] = await Promise.all([
                getOrders({ page: 1, page_size: 100 }),
                getProducts({ page: 1, page_size: 1000 }),
            ]);
            setOrders(orderData.items || []);
            setProducts(productData.items || []);
        } catch {
            toast.error("Unable to load your orders.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const productName = (id) => products.find((p) => p.id === id)?.name || `Product #${id}`;

    const cancelOrder = async (order) => {
        const ok = await confirm({
            title: "Cancel order",
            message: `Cancel Order #${order.id}? This cannot be undone.`,
            danger: true,
            confirmLabel: "Cancel Order",
        });
        if (!ok) return;
        try {
            await updateOrderStatus(order.id, "cancelled");
            toast.success("Order cancelled.");
            load();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to cancel order.");
        }
    };

    if (loading) {
        return <div className="text-slate-500">Loading your orders...</div>;
    }

    return (
        <div className="space-y-5">
            <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-slate-900">My Orders</h1>
                <span className="h-1 w-10 rounded-full bg-gold-500" />
            </div>
            {orders.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-white p-14 text-center shadow-[0_1px_3px_rgba(15,42,30,0.06)]">
                    <p className="font-semibold text-slate-600">You haven't placed any orders yet.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <div key={order.id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_1px_3px_rgba(15,42,30,0.06)]">
                            <div className="flex items-center justify-between">
                                <div className="font-bold text-slate-900">Order #{order.id}</div>
                                <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${STATUS_COLORS[order.status] || STATUS_COLORS.pending}`}>
                                    {order.status}
                                </span>
                            </div>
                            <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex justify-between">
                                        <span>{productName(item.product_id)} <span className="text-slate-400">×{item.quantity}</span></span>
                                        <span className="font-medium text-slate-700">₹{item.line_total.toLocaleString("en-IN")}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                                <span className="font-extrabold text-brand-700">Total ₹{order.total_amount.toLocaleString("en-IN")}</span>
                                {order.status === "pending" && (
                                    <button
                                        onClick={() => cancelOrder(order)}
                                        className="rounded-lg border border-red-300 px-3.5 py-1.5 text-sm font-semibold text-red-600 transition hover:border-red-400 hover:bg-red-50 active:scale-95"
                                    >
                                        Cancel Order
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
