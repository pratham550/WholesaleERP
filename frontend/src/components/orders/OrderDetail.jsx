import { MessageCircle } from "lucide-react";
import { useState } from "react";
import Modal from "../ui/Modal";
import StatusBadge from "./StatusBadge";
import { ORDER_TRANSITIONS } from "../../lib/orderStatus";
import { buildWhatsAppLink } from "../../lib/whatsapp";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../context/ConfirmContext";
import { deleteOrder, updateOrderStatus } from "../../services/orderService";

export default function OrderDetail({ open, onClose, order, customers, products, onChanged }) {
    const toast = useToast();
    const confirm = useConfirm();
    const [nextStatus, setNextStatus] = useState("");
    const [updating, setUpdating] = useState(false);

    if (!order) return null;

    const customer = customers.find((c) => c.id === order.customer_id);
    const productName = (id) => products.find((p) => p.id === id)?.name || `Product #${id}`;
    const allowedNext = ORDER_TRANSITIONS[order.status] || [];

    const whatsappMessage = `Hi ${customer?.name || "there"}, your Order #${order.id} (₹${order.total_amount.toLocaleString()}) is now "${order.status}". Thank you for shopping with us!`;
    const whatsappLink = customer?.phone ? buildWhatsAppLink(customer.phone, whatsappMessage) : null;

    const handleStatusChange = async () => {
        if (!nextStatus) return;
        setUpdating(true);
        try {
            await updateOrderStatus(order.id, nextStatus);
            toast.success(`Order marked as ${nextStatus}.`);
            setNextStatus("");
            onChanged();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to update order status.");
        } finally {
            setUpdating(false);
        }
    };

    const handleDelete = async () => {
        const ok = await confirm({
            title: "Delete order",
            message: `Delete Order #${order.id}? Any deducted stock will be restored. This cannot be undone.`,
            danger: true,
            confirmLabel: "Delete",
        });
        if (!ok) return;
        try {
            await deleteOrder(order.id);
            toast.success("Order deleted.");
            onChanged();
            onClose();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to delete order.");
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={`Order #${order.id}`} size="lg">
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <div className="text-sm text-slate-500 dark:text-slate-400">Customer</div>
                        <div className="font-medium text-slate-900 dark:text-slate-100">{customer?.name || "Walk-in / no customer"}</div>
                    </div>
                    <StatusBadge status={order.status} />
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Product</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Qty</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Unit Price</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Line Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {order.items.map((item) => (
                                <tr key={item.id}>
                                    <td className="px-3 py-2 text-slate-800 dark:text-slate-200">{productName(item.product_id)}</td>
                                    <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{item.quantity}</td>
                                    <td className="px-3 py-2 text-slate-600 dark:text-slate-300">₹ {item.unit_price.toLocaleString()}</td>
                                    <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-200">₹ {item.line_total.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">{order.notes}</span>
                    <span className="text-lg font-semibold text-slate-900 dark:text-slate-100">Total ₹ {order.total_amount.toLocaleString()}</span>
                </div>

                {allowedNext.length > 0 && (
                    <div className="flex items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
                        <select
                            value={nextStatus}
                            onChange={(e) => setNextStatus(e.target.value)}
                            className="flex-1 rounded-lg border border-slate-200 p-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                        >
                            <option value="">Change status to...</option>
                            {allowedNext.map((s) => (
                                <option key={s} value={s}>
                                    {s}
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={handleStatusChange}
                            disabled={!nextStatus || updating}
                            className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                            {updating ? "Updating..." : "Update"}
                        </button>
                    </div>
                )}

                <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-700">
                    {whatsappLink ? (
                        <a
                            href={whatsappLink}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
                        >
                            <MessageCircle size={16} /> Notify via WhatsApp
                        </a>
                    ) : (
                        <span className="text-xs text-slate-400 dark:text-slate-500">No phone number on file for WhatsApp</span>
                    )}
                    <button onClick={handleDelete} className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 dark:bg-red-950 dark:text-red-300">
                        Delete Order
                    </button>
                </div>
            </div>
        </Modal>
    );
}
